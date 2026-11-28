import { useState, useMemo } from 'react';
import { TrendingUp, Trophy, Dumbbell, ChevronRight, LineChart as LineChartIcon } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useHistoryStore } from '../store/useHistoryStore';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';

const RECENT_SESSIONS = 5; // quantos treinos aparecem em "Últimos treinos"

export default function Progress() {
  const navigate = useNavigate();
  const { sessions, getAllPRs } = useHistoryStore();
  const [selectedExercise, setSelectedExercise] = useState<string>('');

  const totalWorkouts = sessions.length;
  const totalVolume = sessions.reduce((acc, curr) => acc + curr.totalVolume, 0);
  const totalSets = sessions.reduce((acc, curr) => acc + curr.totalSets, 0);

  // Dados do Gráfico Geral
  const generalChartData = sessions.slice(-5).map((s, index) => ({
    name: `T${index + 1}`,
    volume: s.totalVolume
  }));

  // Lista de todos os exercícios únicos que o usuário já fez
  const uniqueExercises = useMemo(() => {
    const exercises = new Set<string>();
    sessions.forEach(session => {
      session.details?.forEach(set => {
        exercises.add(set.exerciseName);
      });
    });
    return Array.from(exercises).sort();
  }, [sessions]);

  // Se não tiver um selecionado, pega o primeiro da lista
  const activeExercise = selectedExercise || uniqueExercises[0] || '';

  // Dados do Gráfico Específico (Maior carga por data)
  const exerciseChartData = useMemo(() => {
    if (!activeExercise) return [];

    const dataByDate: Record<string, number> = {};

    // Varre todas as sessões
    sessions.forEach(session => {
      const dateStr = new Date(session.date).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
      
      session.details?.forEach(set => {
        if (set.exerciseName === activeExercise) {
          // Se já tem uma carga nesse dia, pega a maior
          if (!dataByDate[dateStr] || set.weight > dataByDate[dateStr]) {
            dataByDate[dateStr] = set.weight;
          }
        }
      });
    });

    // Transforma em array para o gráfico e ordena pela data (assumindo ordem de inserção)
    return Object.entries(dataByDate).map(([date, weight]) => ({
      date,
      weight
    }));
  }, [sessions, activeExercise]);

  // Puxa os PRs
  const prs = getAllPRs();
  const prList = Object.entries(prs)
    .map(([name, weight]) => ({ name, weight }))
    .sort((a, b) => b.weight - a.weight);

  return (
    <div className="p-4 space-y-6 pb-24">
      <header className="pt-4">
        <h1 className="text-4xl font-heading text-primary uppercase tracking-wider">Evolução</h1>
        <p className="text-text-muted text-sm mt-1">Seu progresso bruto, sem enrolação.</p>
      </header>

      <div className="grid grid-cols-3 gap-px bg-surface/50 border border-surface/50">
        <div className="bg-surface p-3 text-center">
          <span className="block font-heading text-2xl text-text-main">{totalWorkouts}</span>
          <span className="text-[10px] text-text-muted font-bold tracking-wider">TREINOS</span>
        </div>
        <div className="bg-surface p-3 text-center border-x border-surface/50">
          <span className="block font-heading text-2xl text-primary">{totalVolume}</span>
          <span className="text-[10px] text-text-muted font-bold tracking-wider">VOLUME KG</span>
        </div>
        <div className="bg-surface p-3 text-center">
          <span className="block font-heading text-2xl text-text-main">{totalSets}</span>
          <span className="text-[10px] text-text-muted font-bold tracking-wider">SÉRIES</span>
        </div>
      </div>

      {/* Gráfico de Volume Geral */}
      <div className="bg-surface border border-surface/50 p-4">
        <div className="flex items-center gap-2 mb-6">
          <TrendingUp className="text-primary" size={20} />
          <h2 className="font-heading text-xl text-text-main">VOLUME DE TREINO</h2>
        </div>
        
        {totalWorkouts === 0 ? (
          <div className="h-40 w-full flex items-center justify-center border border-dashed border-surface/50 bg-background/50">
            <p className="text-text-muted text-sm">Nenhum treino registrado.</p>
          </div>
        ) : (
          <div className="h-40 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={generalChartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorVolume" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#FF4D00" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#FF4D00" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" stroke="#8E8E93" fontSize={10} tickLine={false} axisLine={false} dy={10} />
                <YAxis stroke="#8E8E93" fontSize={10} tickLine={false} axisLine={false} tickFormatter={(value) => `${value / 1000}k`} />
                <Tooltip contentStyle={{ backgroundColor: '#1A1A1E', borderColor: '#FF4D00', borderRadius: '0px', color: '#F4F4F6' }} itemStyle={{ color: '#FF4D00', fontWeight: 'bold' }} />
                <Area type="monotone" dataKey="volume" stroke="#FF4D00" strokeWidth={3} fillOpacity={1} fill="url(#colorVolume)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* NOVO: Gráfico por Exercício */}
      {uniqueExercises.length > 0 && (
        <div className="bg-surface border border-surface/50 p-4">
          <div className="flex items-center gap-2 mb-4">
            <LineChartIcon className="text-primary" size={20} />
            <h2 className="font-heading text-xl text-text-main">EVOLUÇÃO DE CARGA</h2>
          </div>

          {/* Seletor de Exercício (Scroll Horizontal) */}
          <div className="flex gap-2 overflow-x-auto pb-4 scrollbar-hide">
            {uniqueExercises.map(ex => (
              <button
                key={ex}
                onClick={() => setSelectedExercise(ex)}
                className={`whitespace-nowrap px-3 py-1.5 text-xs font-bold uppercase tracking-wider border transition-colors ${
                  activeExercise === ex 
                    ? 'bg-primary text-background border-primary' 
                    : 'bg-background text-text-muted border-surface/50'
                }`}
              >
                {ex}
              </button>
            ))}
          </div>

          {/* Gráfico do Exercício Selecionado */}
          <div className="h-48 w-full mt-2">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={exerciseChartData} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
                <XAxis dataKey="date" stroke="#8E8E93" fontSize={10} tickLine={false} axisLine={false} dy={10} />
                <YAxis stroke="#8E8E93" fontSize={10} tickLine={false} axisLine={false} domain={['auto', 'auto']} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1A1A1E', borderColor: '#FF4D00', borderRadius: '0px', color: '#F4F4F6' }} 
                  itemStyle={{ color: '#FF4D00', fontWeight: 'bold' }}
                  formatter={(value) => [`${value} KG`, 'Carga Máxima']}
                />
                <Line type="monotone" dataKey="weight" stroke="#FF4D00" strokeWidth={3} dot={{ fill: '#FF4D00', strokeWidth: 2 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Recordes Pessoais */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <Trophy className="text-primary" size={20} />
          <h2 className="font-heading text-xl text-text-main">RECORDES PESSOAIS (PRs)</h2>
        </div>
        
        {prList.length === 0 ? (
          <div className="bg-surface border border-dashed border-surface/80 p-6 text-center">
            <Dumbbell size={32} className="text-surface/80 mx-auto mb-2" />
            <p className="text-text-muted text-sm">Complete treinos com peso para registrar seus PRs.</p>
          </div>
        ) : (
          <div className="space-y-2">
            {prList.map((pr, index) => (
              <div key={index} className="bg-surface border border-surface/50 p-3 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-background flex items-center justify-center border border-surface/50">
                    <Trophy size={14} className="text-primary" />
                  </div>
                  <div>
                    <span className="block text-sm font-bold text-text-main uppercase">{pr.name}</span>
                    <span className="text-[10px] text-text-muted">Recorde Pessoal</span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="font-heading text-2xl text-primary">{pr.weight}</span>
                  <span className="text-[10px] text-text-muted block">KG</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Últimos Treinos */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <Dumbbell className="text-primary" size={20} />
          <h2 className="font-heading text-xl text-text-main">ÚLTIMOS TREINOS</h2>
        </div>
        
        {sessions.length === 0 ? (
          <div className="bg-surface border border-dashed border-surface/80 p-6 text-center">
            <Dumbbell size={32} className="text-surface/80 mx-auto mb-2" />
            <p className="text-text-muted text-sm">Complete treinos para registrar seu histórico.</p>
          </div>
        ) : (
          <div className="space-y-2">
            {sessions.slice().reverse().slice(0, RECENT_SESSIONS).map((session) => (
              <div key={session.id} onClick={() => navigate(`/session/${session.id}`)} className="bg-surface border border-surface/50 p-3 flex items-center justify-between cursor-pointer active:scale-[0.99] transition-transform">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-background flex items-center justify-center border border-surface/50"><Dumbbell size={14} className="text-text-muted" /></div>
                  <div>
                    <span className="block text-sm font-bold text-text-main uppercase">{session.routineName}</span>
                    <span className="text-[10px] text-text-muted">{new Date(session.date).toLocaleDateString('pt-BR')}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="text-right">
                    <span className="font-heading text-2xl text-primary">{session.totalVolume}</span>
                    <span className="text-[10px] text-text-muted block">KG</span>
                  </div>
                  <ChevronRight size={18} className="text-text-muted" />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
