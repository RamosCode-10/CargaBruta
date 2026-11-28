import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Plus, Trash2, CheckCircle2, Dumbbell, ChevronRight } from 'lucide-react';
import { useRoutineStore } from '../store/useRoutineStore';

export default function CreateWorkout() {
  const navigate = useNavigate();
  const { routines, addRoutine, addExercise, removeExercise, setActiveRoutine, deleteRoutine, activeRoutineId } = useRoutineStore();

  const [routineName, setRoutineName] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [currentRoutineId, setCurrentRoutineId] = useState<string | null>(null);

  const [exName, setExName] = useState('');
  const [exSets, setExSets] = useState('3');
  const [exReps, setExReps] = useState('12');
  const [exRest, setExRest] = useState('60');

  const handleCreateRoutine = () => {
    if (routineName.trim()) {
      const newId = addRoutine(routineName.trim());
      setCurrentRoutineId(newId);
      setIsCreating(false);
      setRoutineName('');
    }
  };

  const handleAddExercise = () => {
    if (exName.trim() && currentRoutineId) {
      addExercise(currentRoutineId, {
        name: exName.trim(),
        sets: parseInt(exSets),
        reps: parseInt(exReps),
        restTime: parseInt(exRest)
      });
      setExName('');
    }
  };

  const selectedRoutine = routines.find(r => r.id === currentRoutineId);

  // --- TELA DE GERENCIAR TREINOS (Lista) ---
  if (!selectedRoutine && !isCreating) {
    return (
      <div className="min-h-screen bg-background pb-24">
        <header className="sticky top-0 z-10 bg-background/95 backdrop-blur-md p-4 border-b border-surface flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={() => navigate('/')} className="p-2 bg-surface border border-surface/50 text-text-muted active:scale-95">
              <ArrowLeft size={24} />
            </button>
            <h1 className="text-2xl font-heading text-primary uppercase tracking-wider">SUAS FICHAS</h1>
          </div>
          <button onClick={() => setIsCreating(true)} className="p-2 bg-primary text-background active:scale-95">
            <Plus size={24} />
          </button>
        </header>

        <main className="p-4 space-y-4">
          {routines.length === 0 ? (
            <div className="text-center p-8 border border-dashed border-surface/50 mt-4">
              <Dumbbell size={48} className="text-surface/80 mx-auto mb-4" />
              <p className="text-text-muted mb-4">Você ainda não tem nenhuma ficha.</p>
              <button onClick={() => setIsCreating(true)} className="bg-primary text-background font-heading text-lg py-2 px-6 uppercase">
                CRIAR PRIMEIRA FICHA
              </button>
            </div>
          ) : (
            <>
              {routines.map(routine => (
                <div key={routine.id} className="bg-surface border border-surface/50 p-4 flex items-center justify-between active:bg-surface/80 cursor-pointer" onClick={() => setCurrentRoutineId(routine.id)}>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-background flex items-center justify-center border border-surface/50">
                      <Dumbbell size={20} className={routine.id === activeRoutineId ? "text-primary" : "text-text-muted"} />
                    </div>
                    <div>
                      <h3 className="font-heading text-xl text-text-main leading-none">{routine.name}</h3>
                      <span className="text-xs text-text-muted">{routine.exercises.length} exercícios</span>
                    </div>
                  </div>
                  <ChevronRight size={20} className="text-text-muted" />
                </div>
              ))}
              
              {/* Botão Extra para criar nova ficha */}
              <button 
                onClick={() => setIsCreating(true)}
                className="w-full p-4 border border-dashed border-primary/50 text-primary font-heading text-lg uppercase tracking-wider flex items-center justify-center gap-2 active:bg-primary/10 transition-colors mt-4"
              >
                <Plus size={20} /> NOVA FICHA
              </button>
            </>
          )}
        </main>
      </div>
    );
  }

  // --- TELA DE NOVO TREINO ---
  if (isCreating) {
    return (
      <div className="min-h-screen bg-background pb-24">
        <header className="sticky top-0 z-10 bg-background/95 backdrop-blur-md p-4 border-b border-surface flex items-center gap-4">
          <button onClick={() => setIsCreating(false)} className="p-2 bg-surface border border-surface/50 text-text-muted active:scale-95">
            <ArrowLeft size={24} />
          </button>
          <h1 className="text-2xl font-heading text-primary uppercase tracking-wider">NOVA FICHA</h1>
        </header>
        <main className="p-4">
          <div className="bg-surface border border-surface/50 p-6">
            <h2 className="font-heading text-2xl text-text-main mb-4">NOME DO TREINO</h2>
            <input 
              type="text" 
              placeholder="Ex: Treino A, Peito e Tríceps..."
              value={routineName}
              onChange={(e) => setRoutineName(e.target.value)}
              className="w-full bg-background border border-surface/50 p-4 text-text-main font-heading text-xl outline-none focus:border-primary mb-4"
            />
            <button 
              onClick={handleCreateRoutine}
              className="w-full bg-primary text-background font-heading text-xl py-3 uppercase tracking-wider active:scale-[0.98] transition-transform"
            >
              CONTINUAR
            </button>
          </div>
        </main>
      </div>
    );
  }

  // --- TELA DE EDITAR EXERCÍCIOS ---
  return (
    <div className="min-h-screen bg-background pb-24">
      <header className="sticky top-0 z-10 bg-background/95 backdrop-blur-md p-4 border-b border-surface flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button onClick={() => setCurrentRoutineId(null)} className="p-2 bg-surface border border-surface/50 text-text-muted active:scale-95">
            <ArrowLeft size={24} />
          </button>
          <h1 className="text-2xl font-heading text-primary uppercase tracking-wider truncate max-w-[200px]">
            {selectedRoutine?.name}
          </h1>
        </div>
        <button onClick={() => {
            if(selectedRoutine) {
              deleteRoutine(selectedRoutine.id);
              setCurrentRoutineId(null);
            }
          }} 
          className="p-2 text-red-500/70 active:scale-95"
        >
          <Trash2 size={24} />
        </button>
      </header>

      <main className="p-4 space-y-6">
        <div className="bg-surface border border-surface/50 p-4">
          <h2 className="font-heading text-xl text-text-main mb-3">ADICIONAR EXERCÍCIO</h2>
          
          <input 
            type="text" 
            placeholder="Nome do exercício"
            value={exName}
            onChange={(e) => setExName(e.target.value)}
            className="w-full bg-background border border-surface/50 p-3 text-text-main font-heading text-lg outline-none focus:border-primary mb-3"
          />
          
          <div className="flex gap-3 mb-4">
            <div className="flex-1">
              <label className="block text-[10px] font-bold text-text-muted tracking-widest mb-1">SÉRIES</label>
              <input type="number" value={exSets} onChange={(e) => setExSets(e.target.value)} className="w-full bg-background border border-surface/50 p-2 text-text-main font-heading text-xl text-center outline-none focus:border-primary" />
            </div>
            <div className="flex-1">
              <label className="block text-[10px] font-bold text-text-muted tracking-widest mb-1">REPS</label>
              <input type="number" value={exReps} onChange={(e) => setExReps(e.target.value)} className="w-full bg-background border border-surface/50 p-2 text-text-main font-heading text-xl text-center outline-none focus:border-primary" />
            </div>
            <div className="flex-1">
              <label className="block text-[10px] font-bold text-text-muted tracking-widest mb-1">DESCANSO(S)</label>
              <input type="number" value={exRest} onChange={(e) => setExRest(e.target.value)} className="w-full bg-background border border-surface/50 p-2 text-text-main font-heading text-xl text-center outline-none focus:border-primary" />
            </div>
          </div>

          <button onClick={handleAddExercise} className="w-full bg-primary text-background font-heading text-lg py-3 flex items-center justify-center gap-2 uppercase tracking-wider active:scale-[0.98] transition-transform">
            <Plus size={20} /> ADICIONAR
          </button>
        </div>

        <div>
          <h3 className="font-heading text-xl text-text-main mb-3">EXERCÍCIOS DA FICHA</h3>
          {selectedRoutine?.exercises.length === 0 ? (
            <div className="bg-surface border border-dashed border-surface/50 p-6 text-center text-text-muted">Nenhum exercício adicionado.</div>
          ) : (
            <div className="space-y-2">
              {selectedRoutine?.exercises.map((ex) => (
                <div key={ex.id} className="bg-surface border border-surface/50 p-3 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-background flex items-center justify-center border border-surface/50"><Dumbbell size={14} className="text-primary" /></div>
                    <div>
                      <span className="block font-bold text-text-main">{ex.name}</span>
                      <span className="text-xs text-text-muted">{ex.sets} séries x {ex.reps} reps • {ex.restTime}s descanso</span>
                    </div>
                  </div>
                  <button onClick={() => selectedRoutine && removeExercise(selectedRoutine.id, ex.id)} className="p-2 text-red-500/70 active:scale-95"><Trash2 size={18} /></button>
                </div>
              ))}
            </div>
          )}
        </div>

        <button onClick={() => {
            if (selectedRoutine) {
              setActiveRoutine(selectedRoutine.id);
              navigate('/');
            }
          }}
          className="w-full bg-green-500 text-background font-heading text-xl py-4 flex items-center justify-center gap-2 uppercase tracking-wider active:scale-[0.98] transition-transform mt-6"
        >
          <CheckCircle2 size={24} /> DEFINIR COMO ATIVO
        </button>
      </main>
    </div>
  );
}
