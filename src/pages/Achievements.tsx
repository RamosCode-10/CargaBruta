import { ArrowLeft, Award, Lock, CheckCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useHistoryStore } from '../store/useHistoryStore';
import { ACHIEVEMENTS } from '../lib/achievements';

export default function Achievements() {
  const navigate = useNavigate();
  const { sessions } = useHistoryStore();

  const achievements = [
    ...ACHIEVEMENTS.map((a) => ({ id: a.id, title: a.title, desc: a.goal, unlocked: a.isUnlocked(sessions) })),
    { id: 99, title: '???', desc: 'Continue treinando para descobrir.', unlocked: false },
  ];

  return (
    <div className="min-h-screen bg-background pb-24">
      <header className="sticky top-0 z-10 bg-background/95 backdrop-blur-md p-4 border-b border-surface flex items-center gap-4">
        <button onClick={() => navigate('/profile')} className="p-2 bg-surface border border-surface/50 text-text-muted active:scale-95">
          <ArrowLeft size={24} />
        </button>
        <h1 className="text-2xl font-heading text-primary uppercase tracking-wider">Conquistas</h1>
      </header>

      <main className="p-4 space-y-4">
        <div className="flex items-center gap-2 mb-2">
          <Award className="text-primary" size={20} />
          <h2 className="font-heading text-xl text-text-main">SUAS MEDALHAS</h2>
        </div>

        <div className="space-y-3">
          {achievements.map((item) => (
            <div 
              key={item.id} 
              className={`bg-surface border p-4 flex items-center gap-4 transition-colors ${
                item.unlocked ? 'border-primary/50' : 'border-surface/50'
              }`}
            >
              {/* Ícone da Conquista */}
              <div className={`w-12 h-12 flex items-center justify-center border ${
                item.unlocked 
                  ? 'bg-primary/10 border-primary text-primary' 
                  : 'bg-background border-surface/50 text-text-muted'
              }`}>
                {item.unlocked ? <CheckCircle2 size={24} /> : <Lock size={24} />}
              </div>

              {/* Texto da Conquista */}
              <div className="flex-1">
                <h3 className={`font-heading text-xl leading-none ${
                  item.unlocked ? 'text-text-main' : 'text-text-muted'
                }`}>
                  {item.unlocked ? item.title : 'BLOQUEADA'}
                </h3>
                <p className="text-xs text-text-muted mt-1">
                  {item.unlocked ? item.desc : 'Continue treinando para descobrir.'}
                </p>
              </div>

              {/* Status */}
              <span className={`text-[10px] font-bold px-2 py-1 tracking-wider ${
                item.unlocked ? 'bg-primary/20 text-primary' : 'bg-surface/50 text-text-muted'
              }`}>
                {item.unlocked ? 'CONCLUÍDA' : 'NÃO REALIZADA'}
              </span>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
