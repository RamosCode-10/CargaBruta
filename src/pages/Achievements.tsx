import { ArrowLeft, Award, Lock, CheckCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useHistoryStore } from '../store/useHistoryStore';

export default function Achievements() {
  const navigate = useNavigate();
  const { sessions } = useHistoryStore();

  // Calcula os dados atuais para ver se a conquista foi batida
  const totalWorkouts = sessions.length;
  const totalVolume = sessions.reduce((acc, curr) => acc + curr.totalVolume, 0);
  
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
  const currentStreak = getStreak();

  // Lista de Conquistas
  const achievements = [
    { 
      id: 1, 
      title: 'Primeiro Sangue', 
      desc: 'Conclua seu primeiro treino.', 
      unlocked: totalWorkouts >= 1 
    },
    { 
      id: 2, 
      title: 'Máquina de Guerra', 
      desc: 'Conclua 10 treinos.', 
      unlocked: totalWorkouts >= 10 
    },
    { 
      id: 3, 
      title: 'Cavalo de Aço', 
      desc: 'Levante um total de 10.000 kg.', 
      unlocked: totalVolume >= 10000 
    },
    { 
      id: 4, 
      title: 'Inabalável', 
      desc: 'Mantenha uma ofensiva de 3 dias.', 
      unlocked: currentStreak >= 3 
    },
    { 
      id: 5, 
      title: '???', 
      desc: 'Continue treinando para descobrir.', 
      unlocked: false 
    },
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
