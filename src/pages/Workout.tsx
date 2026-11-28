import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, Timer, X, CheckCircle2 } from 'lucide-react';
import { useWorkoutStore } from '../store/useWorkoutStore';
import { useRoutineStore } from '../store/useRoutineStore';
import { useHistoryStore, type SetLog } from '../store/useHistoryStore';
import { checkAchievements } from '../lib/achievements';
import { formatTime } from '../lib/format';
import { unlockAudio, restFinishedFeedback } from '../lib/feedback';
import { BACK_EVENT } from '../BackButtonHandler';
import { App as CapApp } from '@capacitor/app';
import { scheduleRestNotification, cancelRestNotification } from '../lib/notifications';

export default function Workout() {
  const navigate = useNavigate();
  const { completedSets, setCompleted, removeCompleted, resetWorkout } = useWorkoutStore();
  const { routines, activeRoutineId } = useRoutineStore();
  const { addSession, getLastSetWeights } = useHistoryStore();

  const activeRoutine = routines.find(r => r.id === activeRoutineId);

  const [inputs, setInputs] = useState<Record<string, { reps: string; weight: string }>>({});
  const [elapsedTime, setElapsedTime] = useState(0);
  const [restTimeLeft, setRestTimeLeft] = useState<number | null>(null);
  
  const [loadedRoutineId, setLoadedRoutineId] = useState<string | null>(null);

  // Botão voltar do Android = mesmo comportamento do X
  const exitRef = useRef<() => void>(() => navigate('/'));
  useEffect(() => {
    const onBack = () => exitRef.current();
    window.addEventListener(BACK_EVENT, onBack);
    return () => window.removeEventListener(BACK_EVENT, onBack);
  }, []);

  // Descanso: guarda o horário final e avisa por notificação quando a tela apaga
  const restEndRef = useRef<number | null>(null);

  const startRest = (seconds: number) => {
    restEndRef.current = Date.now() + seconds * 1000;
    setRestTimeLeft(seconds);
  };

  const stopRest = () => {
    restEndRef.current = null;
    setRestTimeLeft(null);
    void cancelRestNotification();
  };

  useEffect(() => {
    const onHidden = () => {
      const end = restEndRef.current;
      if (end === null) return;
      const left = Math.ceil((end - Date.now()) / 1000);
      if (left > 0) void scheduleRestNotification(left);
    };
    const onVisible = () => {
      void cancelRestNotification();
      const end = restEndRef.current;
      if (end === null) return;
      const left = Math.ceil((end - Date.now()) / 1000);
      if (left > 0) {
        setRestTimeLeft(left);
      } else {
        // acabou enquanto a tela estava apagada: a notificação já avisou
        restEndRef.current = null;
        setRestTimeLeft(null);
      }
    };
    const onVisibility = () => (document.hidden ? onHidden() : onVisible());

    document.addEventListener('visibilitychange', onVisibility);
    const sub = CapApp.addListener('appStateChange', ({ isActive }) => (isActive ? onVisible() : onHidden()));

    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      void sub.then((h) => h.remove());
      void cancelRestNotification();
    };
  }, []);

  // Timer Geral
  useEffect(() => {
    const interval = setInterval(() => {
      setElapsedTime(prev => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Timer de Descanso
  useEffect(() => {
    if (restTimeLeft === null) return;
    if (restTimeLeft <= 0) {
      restEndRef.current = null;
      setRestTimeLeft(null);
      restFinishedFeedback();
      return;
    }
    const interval = setInterval(() => {
      setRestTimeLeft(prev => (prev !== null && prev > 0 ? prev - 1 : null));
    }, 1000);
    return () => clearInterval(interval);
  }, [restTimeLeft]);

  // Inicializa os inputs com a memória de carga
  useEffect(() => {
    if (!activeRoutine) return;
    if (loadedRoutineId === activeRoutine.id) return;

    const initialInputs: Record<string, { reps: string; weight: string }> = {};
    
    activeRoutine.exercises.forEach(ex => {
      const lastWeights = getLastSetWeights(ex.id);
      // Série n recebe a carga da série n do último treino (se não houver, a da última série dele)
      const pick = (n: number): number => {
        const w = lastWeights[n - 1] ?? lastWeights[lastWeights.length - 1] ?? 0;
        return w > 0 ? w : Math.max(0, ...lastWeights);
      };
      
      for (let i = 1; i <= ex.sets; i++) {
        const key = `${ex.id}-${i}`;
        const saved = completedSets[key];
        const suggested = pick(i);
        initialInputs[key] = {
          reps: saved ? saved.reps.toString() : ex.reps.toString(),
          weight: saved ? saved.weight.toString() : (suggested > 0 ? suggested.toString() : ''),
        };
      }
    });
    setInputs(initialInputs);
    setLoadedRoutineId(activeRoutine.id);
  }, [activeRoutine, getLastSetWeights, completedSets, loadedRoutineId]);

  if (!activeRoutine) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 text-center">
        <h1 className="text-3xl font-heading text-primary mb-4">NENHUM TREINO ATIVO</h1>
        <button onClick={() => navigate('/')} className="bg-primary text-background font-heading text-xl py-3 px-6 uppercase">VOLTAR PARA HOME</button>
      </div>
    );
  }

  const handleInputChange = (exId: string, setId: number, field: 'reps' | 'weight', value: string) => {
    const key = `${exId}-${setId}`;
    setInputs(prev => ({ ...prev, [key]: { ...prev[key], [field]: value } }));
  };

  const handleToggleSet = (exId: string, setId: number) => {
    const key = `${exId}-${setId}`;
    
    if (completedSets[key]) {
      removeCompleted(exId, setId);
    } else {
      unlockAudio(); // libera o som do fim do descanso (precisa de um toque)
      const reps = parseInt(inputs[key]?.reps || '0');
      const weight = parseFloat(inputs[key]?.weight || '0');
      setCompleted(exId, setId, reps, weight);
      
      const exercise = activeRoutine.exercises.find(e => e.id === exId);
      if (exercise && exercise.restTime) {
        startRest(exercise.restTime);
      } else {
        startRest(60);
      }
    }
  };

  const handleExit = () => {
    if (Object.keys(completedSets).length > 0 && !window.confirm('Descartar este treino? As séries marcadas serão apagadas.')) return;
    resetWorkout();
    navigate('/create-workout');
  };
  exitRef.current = handleExit;

  const handleFinishWorkout = () => {
    let totalVolume = 0;
    let totalSets = 0;
    const details: SetLog[] = [];
    
    activeRoutine.exercises.forEach(ex => {
      for (let i = 1; i <= ex.sets; i++) {
        const key = `${ex.id}-${i}`;
        const set = completedSets[key];
        
        if (set) {
          totalVolume += set.reps * set.weight;
          totalSets += 1;
          details.push({
            exerciseId: ex.id,
            exerciseName: ex.name,
            reps: set.reps,
            weight: set.weight
          });
        }
      }
    });

    if (totalSets === 0) {
      alert("Você precisa concluir pelo menos uma série antes de finalizar!");
      return;
    }

    const minutes = elapsedTime > 30 ? Math.ceil(elapsedTime / 60) : Math.floor(elapsedTime / 60);

    const newSession = {
      routineName: activeRoutine.name,
      date: new Date().toISOString(),
      totalVolume: Math.round(totalVolume),
      totalSets,
      durationMinutes: minutes,
      details: details
    };

    // 1. Pega o histórico ANTES de salvar o novo treino
    const historyBefore = useHistoryStore.getState().sessions;
    
    // 2. Salva a sessão no histórico
    addSession(newSession);
    
    // 3. Pega o histórico DEPOIS de salvar
    const historyAfter = useHistoryStore.getState().sessions;

    // 4. Checa as conquistas (se houver, dispara a notificação)
    checkAchievements(historyBefore, historyAfter);

    resetWorkout();
    
    // Navega para o resumo
    navigate('/workout-summary', { state: { session: newSession } });
  };

  return (
    <div className="min-h-screen bg-background pb-28">
      <header className="sticky top-0 z-10 bg-background/95 backdrop-blur-md p-4 border-b border-surface">
        <div className="flex items-center justify-between">
          <button onClick={handleExit} className="p-2 bg-surface rounded-full text-text-muted active:scale-95 transition-transform">
            <X size={24} />
          </button>
          <div className="text-center">
            <h1 className="font-heading text-3xl text-primary leading-none tracking-wider uppercase">{activeRoutine.name}</h1>
            <div className="flex items-center justify-center gap-2 text-sm text-text-muted mt-1 font-mono">
              <Timer size={14} /><span>{formatTime(elapsedTime)}</span>
            </div>
          </div>
          <div className="w-10" />
        </div>
      </header>

      <main className="p-4 space-y-5 mt-2">
        {activeRoutine.exercises.map((exercise, index) => (
          <div key={exercise.id} className="bg-surface rounded-2xl p-4 border border-surface/50">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-3">
                <div className="w-7 h-7 rounded-full bg-background flex items-center justify-center text-xs font-bold text-text-muted border border-surface">{index + 1}</div>
                <div>
                  <h2 className="font-heading text-2xl text-text-main leading-none uppercase">{exercise.name}</h2>
                  <p className="text-xs text-text-muted mt-1 font-medium">Meta: {exercise.sets} séries x {exercise.reps} reps</p>
                  {exercise.note && (
                    <p className="text-xs text-text-main/80 mt-2 border-l-2 border-primary pl-2 whitespace-pre-wrap">{exercise.note}</p>
                  )}
                </div>
              </div>
            </div>

            <div className="space-y-3">
              {[...Array(exercise.sets)].map((_, i) => {
                const setNumber = i + 1;
                const key = `${exercise.id}-${setNumber}`;
                const isCompleted = !!completedSets[key];
                
                return (
                  <div key={setNumber} className="flex items-center gap-3">
                    <div className="w-5 text-center text-xs font-bold text-text-muted">{setNumber}</div>
                    <div className={`flex-1 rounded-xl p-2 flex items-center justify-between border transition-colors ${isCompleted ? 'bg-success/5 border-success/30' : 'bg-background border-surface/50'}`}>
                      <div className="flex flex-col items-center flex-1 border-r border-surface/50">
                        <span className="text-[9px] text-text-muted font-bold tracking-widest">REPS</span>
                        <input type="number" value={inputs[key]?.reps || ''} onChange={(e) => handleInputChange(exercise.id, setNumber, 'reps', e.target.value)} className="w-full bg-transparent text-center font-heading text-2xl text-text-main outline-none" />
                      </div>
                      <div className="flex flex-col items-center flex-1">
                        <span className="text-[9px] text-text-muted font-bold tracking-widest">KG</span>
                        <input type="number" placeholder="--" value={inputs[key]?.weight || ''} onChange={(e) => handleInputChange(exercise.id, setNumber, 'weight', e.target.value)} className="w-full bg-transparent text-center font-heading text-2xl text-primary placeholder:text-surface outline-none" />
                      </div>
                    </div>
                    <button onClick={() => handleToggleSet(exercise.id, setNumber)} className={`w-12 h-12 rounded-xl border flex items-center justify-center transition-all active:scale-90 ${isCompleted ? 'bg-success text-background border-success shadow-[0_0_10px_rgba(0,230,118,0.3)]' : 'bg-surface border-surface/50 text-text-muted hover:border-primary/50'}`}>
                      <Check size={22} strokeWidth={isCompleted ? 3 : 2} />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </main>

      {/* Timer de Descanso Flutuante */}
      {restTimeLeft !== null && (
        <div className="fixed bottom-24 left-4 right-4 bg-surface border-2 border-primary p-4 flex items-center justify-between z-30 shadow-[0_0_20px_rgba(255,77,0,0.2)]">
          <div>
            <span className="block text-[10px] font-bold text-primary tracking-widest mb-1">TEMPO DE DESCANSO</span>
            <span className="font-heading text-4xl text-text-main leading-none">{formatTime(restTimeLeft)}</span>
          </div>
          <button onClick={stopRest} className="w-12 h-12 bg-background border border-surface/50 flex items-center justify-center text-text-muted active:scale-95 transition-transform">
            <X size={24} />
          </button>
        </div>
      )}

      {/* Rodapé Fixo */}
      <footer className="fixed bottom-0 left-0 right-0 p-4 bg-background border-t border-surface z-20 pb-safe">
        <button 
          onClick={handleFinishWorkout}
          className="w-full bg-primary text-background font-heading text-2xl tracking-wider py-4 flex items-center justify-center gap-2 active:scale-[0.98] transition-transform"
        >
          <CheckCircle2 size={22} className="text-background" />
          FINALIZAR TREINO
        </button>
      </footer>
    </div>
  );
}
