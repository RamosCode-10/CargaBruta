import { useLocation, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { CheckCircle2, Trophy, Clock, Flame, ArrowRight, Home } from 'lucide-react';
import { useHistoryStore, type SetLog } from '../store/useHistoryStore';

export default function WorkoutSummary() {
  const location = useLocation();
  const navigate = useNavigate();
  const { sessions } = useHistoryStore();
  
  const session = location.state?.session;
  const [newPRs, setNewPRs] = useState<{ name: string; weight: number }[]>([]);

  useEffect(() => {
    if (!session) return;

    // Pega o histórico ANTES desse treino (ignora o último que acabou de ser salvo)
    const oldSessions = sessions.slice(0, -1);
    
    const oldPRs: Record<string, number> = {};
    oldSessions.forEach(s => {
      s.details?.forEach(d => {
        if (!oldPRs[d.exerciseName] || d.weight > oldPRs[d.exerciseName]) {
          oldPRs[d.exerciseName] = d.weight;
        }
      });
    });

    const currentSessionMax: Record<string, number> = {};
    session.details?.forEach((d: SetLog) => {
      if (!currentSessionMax[d.exerciseName] || d.weight > currentSessionMax[d.exerciseName]) {
        currentSessionMax[d.exerciseName] = d.weight;
      }
    });

    const brokenPRs: { name: string; weight: number }[] = [];
    Object.entries(currentSessionMax).forEach(([name, weight]) => {
      if (weight > 0 && (!oldPRs[name] || weight > oldPRs[name])) {
        brokenPRs.push({ name, weight });
      }
    });

    setNewPRs(brokenPRs);
  }, [session, sessions]);

  if (!session) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 text-center">
        <h1 className="text-3xl font-heading text-primary mb-4">NENHUM TREINO RECENTE</h1>
        <button onClick={() => navigate('/')} className="bg-primary text-background font-heading text-xl py-3 px-6 uppercase">VOLTAR PARA HOME</button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col p-6 pb-24 relative overflow-y-auto">
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-5 pointer-events-none">
        <Trophy size={400} className="text-primary" />
      </div>

      <div className="flex-1 flex flex-col justify-center relative z-10 w-full max-w-md mx-auto space-y-8 mt-8">
        
        <div className="text-center space-y-4">
          <div className="w-20 h-20 bg-green-500/10 border-2 border-green-500 rounded-full flex items-center justify-center mx-auto mb-2 shadow-[0_0_30px_rgba(0,230,118,0.2)]">
            <CheckCircle2 className="text-green-500" size={40} />
          </div>
          <h1 className="text-4xl font-heading text-text-main uppercase tracking-wider">
            MISSÃO<br/><span className="text-green-500">CUMPRIDA</span>
          </h1>
          <p className="text-text-muted text-sm">Você finalizou o treino <strong className="text-primary">{session.routineName}</strong>.</p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="bg-surface border border-surface/50 p-4 text-center">
            <Clock className="text-text-muted mx-auto mb-2" size={24} />
            <span className="block font-heading text-3xl text-text-main">{session.durationMinutes}</span>
            <span className="text-[10px] text-text-muted font-bold tracking-widest">MINUTOS</span>
          </div>
          <div className="bg-surface border border-surface/50 p-4 text-center">
            <Flame className="text-primary mx-auto mb-2" size={24} />
            <span className="block font-heading text-3xl text-primary">{session.totalVolume}</span>
            <span className="text-[10px] text-text-muted font-bold tracking-widest">VOLUME (KG)</span>
          </div>
        </div>

        {newPRs.length > 0 && (
          <div className="bg-surface border border-primary/50 p-4 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-1 h-full bg-primary" />
            <h2 className="font-heading text-xl text-primary flex items-center gap-2 mb-3">
              <Trophy size={20} /> NOVOS RECORDES!
            </h2>
            <div className="space-y-2">
              {newPRs.map((pr, i) => (
                <div key={i} className="flex justify-between items-center bg-background p-2 border border-surface/50">
                  <span className="text-sm font-bold text-text-main uppercase">{pr.name}</span>
                  <div className="text-right">
                    <span className="font-heading text-xl text-primary">{pr.weight}</span>
                    <span className="text-[10px] text-text-muted ml-1">KG</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>

      <div className="space-y-3 mt-8 relative z-10 w-full max-w-md mx-auto">
        <button onClick={() => navigate('/progress')} className="w-full bg-primary text-background font-heading text-xl py-4 flex items-center justify-center gap-2 active:scale-[0.98] transition-transform uppercase tracking-wider">
          VER MINHA EVOLUÇÃO <ArrowRight size={20} />
        </button>
        <button onClick={() => navigate('/')} className="w-full bg-surface text-text-main border border-surface/50 font-heading text-xl py-4 flex items-center justify-center gap-2 active:scale-[0.98] transition-transform uppercase tracking-wider">
          <Home size={20} /> VOLTAR AO INÍCIO
        </button>
      </div>
    </div>
  );
}
