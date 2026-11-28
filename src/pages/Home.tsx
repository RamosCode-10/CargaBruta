import { Droplets, Play, Dumbbell, Zap, Plus, Flame } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useUserStore } from '../store/useUserStore';
import { useWaterStore } from '../store/useWaterStore';
import { useRoutineStore } from '../store/useRoutineStore';
import { useHistoryStore } from '../store/useHistoryStore';

export default function Home() {
  const navigate = useNavigate();
  const userName = useUserStore((state) => state.name);
  const waterGoal = useUserStore((state) => state.waterGoal);
  const dailyHistory = useWaterStore((state) => state.dailyHistory);
  const now = new Date();
now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
const todayKey = now.toISOString().split('T')[0];
  const todayAmount = dailyHistory[todayKey] || 0;

  const { routines, activeRoutineId } = useRoutineStore();
  const activeRoutine = routines.find(r => r.id === activeRoutineId);
  
  const { sessions } = useHistoryStore();

  // Lógica da Ofensiva (Streak)
  const getStreak = () => {
    if (sessions.length === 0) return 0;
    const uniqueDates = Array.from(new Set(sessions.map(s => s.date.split('T')[0]))).sort().reverse();
    let streak = 0;
    const today = new Date();
    today.setHours(0,0,0,0);
    for (let i = 0; i < uniqueDates.length; i++) {
        const sessionDate = new Date(uniqueDates[i] + 'T00:00:00');
        const diffDays = Math.floor((today.getTime() - sessionDate.getTime()) / (1000 * 3600 * 24));
        if (diffDays === streak) streak++;
        else if (diffDays > streak) break;
    }
    return streak;
  };
  const streak = getStreak();

  // NOVA FUNÇÃO: Cálculo Dinâmico de Tempo
  const calculateEstimatedMinutes = () => {
    if (!activeRoutine) return 0;
    
    const EXECUTION_TIME_PER_SET_SECONDS = 45; // Tempo médio para fazer uma série
    
    let totalSets = 0;
    let totalRestSeconds = 0;
    
    activeRoutine.exercises.forEach(ex => {
      totalSets += ex.sets;
      totalRestSeconds += ex.sets * (ex.restTime || 60); // Usa o descanso configurado ou 60s como padrão
    });
    
    const totalExecutionSeconds = totalSets * EXECUTION_TIME_PER_SET_SECONDS;
    const totalSeconds = totalExecutionSeconds + totalRestSeconds;
    
    return Math.ceil(totalSeconds / 60); // Arredonda para cima
  };

  const estimatedMinutes = calculateEstimatedMinutes();

  return (
    <div className="p-4 space-y-6 pb-24">
      <header className="flex justify-between items-center pt-4 border-b border-surface pb-4">
        <div>
          <div className="flex items-center gap-1 text-primary">
            <Zap size={16} className="fill-primary" />
            <span className="text-xs font-bold tracking-widest uppercase">Sistema Online</span>
          </div>
          <h1 className="text-3xl font-heading text-text-main mt-1 leading-none">
            OPERADOR: {userName.toUpperCase()}
          </h1>
        </div>
        <div className="w-12 h-12 bg-surface border-2 border-primary rounded-none flex items-center justify-center">
          <span className="font-heading text-2xl text-primary">{userName[0]}</span>
        </div>
      </header>

      {/* Card de Ofensiva */}
      <div className="bg-surface border border-surface/50 p-4 relative overflow-hidden flex items-center justify-between">
        <div>
            <h2 className="font-heading text-xl text-text-muted">OFENSIVA ATUAL</h2>
            <p className="text-3xl font-heading text-text-main leading-none mt-1">
              {streak} <span className="text-text-muted text-lg">DIAS</span>
            </p>
        </div>
        <Flame className={streak > 0 ? "text-primary animate-pulse" : "text-surface"} size={40} />
      </div>

      {/* Treino de Hoje */}
      <div className="mt-2">
        <h2 className="font-heading text-2xl text-text-main mb-3 flex items-center gap-2">
          <Dumbbell className="text-primary" /> TREINO DESIGNADO
        </h2>
        
        {!activeRoutine ? (
          <div className="bg-surface border border-dashed border-surface/80 p-8 flex flex-col items-center justify-center text-center">
            <Dumbbell size={48} className="text-surface/80 mb-4" />
            <h3 className="font-heading text-2xl text-text-main mb-2">NENHUM TREINO</h3>
            <p className="text-sm text-text-muted mb-6">Você ainda não selecionou uma ficha ativa.</p>
            <button onClick={() => navigate('/create-workout')} className="bg-primary text-background font-heading text-xl py-3 px-6 flex items-center justify-center gap-2 active:scale-[0.98] transition-transform uppercase tracking-wider">
              <Plus size={20} /> ESCOLHER OU CRIAR
            </button>
          </div>
        ) : (
          <div className="bg-surface relative border border-surface/50">
            <div className="absolute top-0 -left-2 h-full w-4 flex flex-col justify-between py-2 overflow-hidden">
              {[...Array(12)].map((_, i) => <div key={i} className="w-4 h-4 bg-background rounded-full -ml-2" />)}
            </div>
            <div className="absolute top-0 -right-2 h-full w-4 flex flex-col justify-between py-2 overflow-hidden">
              {[...Array(12)].map((_, i) => <div key={i} className="w-4 h-4 bg-background rounded-full -mr-2" />)}
            </div>

            <div className="p-5 ml-2 mr-2">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <span className="text-[10px] font-bold text-background bg-primary px-2 py-0.5 tracking-wider">PROTOCOLO ATIVO</span>
                  <h3 className="font-heading text-4xl text-primary mt-2 leading-none uppercase">{activeRoutine.name}</h3>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="bg-background p-3 border border-surface/50 text-center">
                  <span className="block text-xs text-text-muted mb-1">EXERCÍCIOS</span>
                  <span className="font-heading text-2xl text-text-main">{activeRoutine.exercises.length}</span>
                </div>
                <div className="bg-background p-3 border border-surface/50 text-center">
                  <span className="block text-xs text-text-muted mb-1">TEMPO EST.</span>
                  {/* Exibindo o tempo dinâmico */}
                  <span className="font-heading text-2xl text-text-main">{estimatedMinutes} MIN</span>
                </div>
              </div>
              <button onClick={() => navigate('/workout')} className="w-full bg-primary text-background font-heading text-2xl py-3 flex items-center justify-center gap-2 active:scale-[0.98] transition-transform uppercase tracking-wider">
                <Play size={24} className="fill-background" /> ENGATAR TREINO
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Água */}
      <div onClick={() => navigate('/hydration')} className="bg-surface border border-surface/50 p-4 flex items-center gap-4 active:scale-[0.99] transition-transform cursor-pointer">
        <div className="bg-blue-500/10 p-3 border border-blue-500/20">
          <Droplets className="text-blue-400" size={24} />
        </div>
        <div className="flex-1">
          <div className="flex justify-between items-end mb-1">
            <span className="text-xs text-text-muted font-bold tracking-wider">HIDRATAÇÃO</span>
            <span className="font-heading text-lg text-blue-400">{todayAmount} / {(waterGoal / 1000).toFixed(1)}L</span>
          </div>
          <div className="h-3 w-full bg-background border border-surface/50 p-0.5">
             <div className="h-full bg-blue-500 transition-all" style={{ width: `${Math.min((todayAmount / waterGoal) * 100, 100)}%` }} />
          </div>
        </div>
      </div>
    </div>
  );
}
