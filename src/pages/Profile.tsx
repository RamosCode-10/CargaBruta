import { Settings, Heart, Shield, ChevronRight, Award, Flame, Mail, Bell } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useUserStore } from '../store/useUserStore';
import { useHistoryStore } from '../store/useHistoryStore';
import { useWaterStore } from '../store/useWaterStore';
import { getStreak } from '../lib/date';
import { getPlayerStatus } from '../lib/achievements';
import Avatar from '../components/Avatar';

export default function Profile() {
  const navigate = useNavigate();
  const { name, waterGoal, photo, workoutReminder } = useUserStore();
  const dailyHistory = useWaterStore((state) => state.dailyHistory);
  const { sessions, getAllPRs } = useHistoryStore();
  
  const totalWorkouts = sessions.length;
  const totalVolume = sessions.reduce((acc, curr) => acc + curr.totalVolume, 0);
  
  const prs = getAllPRs();
  const totalPRs = Object.keys(prs).length;

  const streak = getStreak(sessions);
  const status = getPlayerStatus(sessions, dailyHistory, waterGoal);

  return (
    <div className="p-4 space-y-6 pb-24">
      <header className="flex justify-between items-center pt-4">
        <h1 className="text-4xl font-heading text-primary uppercase tracking-wider">Perfil</h1>
        <button onClick={() => navigate('/edit-profile')} className="p-2 bg-surface border border-surface/50 text-text-muted active:scale-95"><Settings size={20} /></button>
      </header>

      <div className="bg-surface border border-surface/50 p-5 relative">
        <div className="flex items-center gap-4">
          <Avatar name={name} photo={photo} className="w-16 h-16 bg-background" textClassName="text-4xl" />
          <div>
            <h2 className="text-2xl font-heading text-text-main leading-none">{name}</h2>
            <p className="text-text-muted text-sm mt-1">Operador</p>
            <div className="flex items-center gap-2 mt-2">
              <span className="bg-background border border-surface/50 text-xs font-bold px-2 py-0.5 text-text-main">Nv. {status.level}</span>
              <span className={`text-xs font-bold px-2 py-0.5 flex items-center gap-1 border ${streak > 0 ? 'bg-primary/10 border-primary/30 text-primary' : 'bg-surface border-surface/50 text-text-muted'}`}>
                <Flame size={12} className={streak > 0 ? "fill-primary" : ""} /> {streak} DIAS
              </span>
            </div>
          </div>
        </div>

        <div className="mt-5">
          <div className="flex justify-between items-end mb-1">
            <span className="font-heading text-lg text-primary uppercase tracking-wider">{status.rank}</span>
            <span className="text-[10px] text-text-muted font-bold tracking-wider">{status.xpIntoLevel} / {status.xpForNext} XP</span>
          </div>
          <div className="h-3 w-full bg-background border border-surface/50 p-0.5">
            <div className="h-full bg-primary transition-all" style={{ width: `${status.progress}%` }} />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-px bg-surface/50 mt-5 border border-surface/50">
          <div className="bg-background p-2 text-center">
            <span className="block font-heading text-xl text-text-main">{totalWorkouts}</span>
            <span className="text-[10px] text-text-muted font-bold tracking-wider">TREINOS</span>
          </div>
          <div className="bg-background p-2 text-center">
            <span className="block font-heading text-xl text-text-main">{totalVolume}</span>
            <span className="text-[10px] text-text-muted font-bold tracking-wider">VOLUME KG</span>
          </div>
          <div className="bg-background p-2 text-center">
                        <span className="block font-heading text-xl text-text-main">{totalPRs}</span>
            <span className="text-[10px] text-text-muted font-bold tracking-wider">RECORDES</span>
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <h3 className="text-xs font-bold text-text-muted tracking-widest ml-1 mb-2">CONTA</h3>
        
        <button onClick={() => navigate('/privacy')} className="w-full bg-surface border border-surface/50 p-4 flex items-center justify-between text-text-main active:bg-surface/80">
          <div className="flex items-center gap-3"><Shield size={18} className="text-text-muted" /><span className="font-medium text-sm">Privacidade e Dados</span></div>
          <ChevronRight size={18} className="text-text-muted" />
        </button>

        <button onClick={() => navigate('/achievements')} className="w-full bg-surface border border-surface/50 p-4 flex items-center justify-between text-text-main active:bg-surface/80">
          <div className="flex items-center gap-3"><Award size={18} className="text-text-muted" /><span className="font-medium text-sm">Minhas Conquistas</span></div>
          <ChevronRight size={18} className="text-text-muted" />
        </button>

        <button onClick={() => navigate('/workout-reminder')} className="w-full bg-surface border border-surface/50 p-4 flex items-center justify-between text-text-main active:bg-surface/80">
          <div className="flex items-center gap-3"><Bell size={18} className="text-text-muted" /><span className="font-medium text-sm">Lembrete de Treino</span></div>
          <div className="flex items-center gap-2">
            {workoutReminder.enabled && <span className="text-[10px] font-bold tracking-wider text-primary">ATIVO</span>}
            <ChevronRight size={18} className="text-text-muted" />
          </div>
        </button>

        <button onClick={() => navigate('/contact')} className="w-full bg-surface border border-surface/50 p-4 flex items-center justify-between text-text-main active:bg-surface/80">
          <div className="flex items-center gap-3"><Mail size={18} className="text-text-muted" /><span className="font-medium text-sm">Contato e Feedback</span></div>
          <ChevronRight size={18} className="text-text-muted" />
        </button>
      </div>

      <div className="mt-8">
        <h3 className="text-xs font-bold text-text-muted tracking-widest ml-1 mb-2">APOIE O PROJETO</h3>
        <div className="bg-surface border border-primary/30 p-5 relative overflow-hidden">
          <Heart className="absolute -right-4 -bottom-4 text-primary/5" size={100} />
          <h4 className="font-heading text-2xl text-text-main">APOIE O PROJETO</h4>
          <p className="text-sm text-text-muted mt-2 mb-4 leading-relaxed">O CargaBruta é gratuito, sem anúncios e feito por uma pessoa só. Se ele te ajuda no treino, você pode apoiar com qualquer valor. É opcional e não muda nada no app.</p>
          
          <button onClick={() => navigate('/donation')} className="w-full bg-primary text-background font-heading text-lg py-3 flex items-center justify-center gap-2 active:scale-[0.98] transition-transform uppercase tracking-wider">
            <Heart size={20} className="fill-background" /> APOIAR O PROJETO
          </button>
        </div>
      </div>
    </div>
  );
}
