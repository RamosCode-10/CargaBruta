import { useLocation, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { CheckCircle2, Trophy, Clock, Flame, ArrowRight, Home, Zap, Award, Share2 } from 'lucide-react';
import { useHistoryStore, type SetLog } from '../store/useHistoryStore';
import { useUserStore } from '../store/useUserStore';
import { useWaterStore } from '../store/useWaterStore';
import { getPlayerStatus } from '../lib/achievements';
import { MIN_SETS_FOR_XP } from '../lib/xp';
import { shareWorkoutCard } from '../lib/shareWorkout';

export default function WorkoutSummary() {
  const location = useLocation();
  const navigate = useNavigate();
  const { sessions } = useHistoryStore();
  const waterGoal = useUserStore((state) => state.waterGoal);
  const userName = useUserStore((state) => state.name);
  const dailyHistory = useWaterStore((state) => state.dailyHistory);
  
  const session = location.state?.session;
  const [newPRs, setNewPRs] = useState<{ name: string; weight: number }[]>([]);
  const [sharing, setSharing] = useState(false);
  const [shareMsg, setShareMsg] = useState('');

  // XP ganho = XP depois do treino - XP antes (o último item de sessions é o treino que acabou de ser salvo)
  const xpBefore = getPlayerStatus(sessions.slice(0, -1), dailyHistory, waterGoal);
  const xpAfter = getPlayerStatus(sessions, dailyHistory, waterGoal);
  const xpGained = xpAfter.xp - xpBefore.xp;
  const leveledUp = xpAfter.level > xpBefore.level;
  const rankedUp = xpAfter.rank !== xpBefore.rank;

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

  const handleShare = async () => {
    setSharing(true);
    setShareMsg('');
    const result = await shareWorkoutCard({
      name: userName,
      routineName: session.routineName,
      durationMinutes: session.durationMinutes,
      totalVolume: session.totalVolume,
      totalSets: session.totalSets,
      xpGained,
      level: xpAfter.level,
      rank: xpAfter.rank,
      progress: xpAfter.progress,
      xpIntoLevel: xpAfter.xpIntoLevel,
      xpForNext: xpAfter.xpForNext,
      prs: newPRs,
      date: new Date(session.date),
    });
    setSharing(false);
    if (result === 'error') setShareMsg('Não foi possível gerar a imagem.');
  };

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

        <div className="bg-surface border border-primary/30 p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="font-heading text-3xl text-primary flex items-center gap-2">
              <Zap size={24} className="fill-primary" /> +{xpGained} XP
            </span>
            <span className="text-[10px] font-bold text-text-muted tracking-widest">NV. {xpAfter.level} · {xpAfter.rank.toUpperCase()}</span>
          </div>
          <div className="h-3 w-full bg-background border border-surface/50 p-0.5">
            <div className="h-full bg-primary transition-all" style={{ width: `${xpAfter.progress}%` }} />
          </div>
          <span className="block text-[10px] text-text-muted font-bold tracking-wider mt-1 text-right">{xpAfter.xpIntoLevel} / {xpAfter.xpForNext} XP</span>
          {xpGained === 0 && session.totalSets < MIN_SETS_FOR_XP && (
            <p className="text-xs text-text-muted mt-2">Treino com menos de {MIN_SETS_FOR_XP} séries não rende XP.</p>
          )}
          {leveledUp && (
            <div className="mt-3 bg-primary/10 border border-primary/40 p-3 flex items-center gap-3">
              <Award className="text-primary shrink-0" size={28} />
              <div>
                <span className="block font-heading text-xl text-primary leading-none">SUBIU DE NÍVEL! NV. {xpAfter.level}</span>
                {rankedUp && <span className="block text-xs text-text-muted mt-1">Nova patente: <strong className="text-text-main">{xpAfter.rank}</strong></span>}
              </div>
            </div>
          )}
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
        <button onClick={handleShare} disabled={sharing} className="w-full bg-surface text-primary border border-primary font-heading text-xl py-4 flex items-center justify-center gap-2 active:scale-[0.98] transition-transform uppercase tracking-wider disabled:opacity-60">
          <Share2 size={20} /> {sharing ? 'GERANDO...' : 'COMPARTILHAR TREINO'}
        </button>
        {shareMsg && <p className="text-sm text-red-500 text-center">{shareMsg}</p>}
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
