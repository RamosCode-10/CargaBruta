import { type ReactNode } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Clock, Flame, Dumbbell, Trophy, Trash2 } from 'lucide-react';
import { useHistoryStore, type SetLog } from '../store/useHistoryStore';

interface ExerciseBlock {
  name: string;
  sets: SetLog[];
}

// Agrupa as séries por exercício, mantendo a ordem em que foram feitas
const groupByExercise = (details: SetLog[] | undefined): ExerciseBlock[] => {
  const map = new Map<string, SetLog[]>();
  (details ?? []).forEach((d) => {
    const list = map.get(d.exerciseName);
    if (list) list.push(d);
    else map.set(d.exerciseName, [d]);
  });
  return Array.from(map, ([name, sets]) => ({ name, sets }));
};

const volumeOf = (sets: SetLog[]): number => sets.reduce((acc, s) => acc + s.reps * s.weight, 0);
const maxWeightOf = (sets: SetLog[]): number => sets.reduce((m, s) => Math.max(m, s.weight), 0);
const fmt = (n: number): string => String(Math.round(n * 10) / 10);

/** Diferença em relação ao treino anterior (verde sobe, vermelho cai; neutral = sem cor de bom/ruim). */
function Delta({ value, unit = '', neutral = false }: { value: number; unit?: string; neutral?: boolean }) {
  const v = Math.round(value * 10) / 10;
  if (v === 0) return <span className="text-xs font-bold text-text-muted">= igual</span>;
  const color = neutral ? 'text-text-muted' : v > 0 ? 'text-green-500' : 'text-red-500';
  return (
    <span className={`text-xs font-bold ${color}`}>
      {v > 0 ? '▲' : '▼'} {fmt(Math.abs(v))}
      {unit}
    </span>
  );
}

function Stat({ icon, label, value, delta }: { icon: ReactNode; label: string; value: string | number; delta?: ReactNode }) {
  return (
    <div className="bg-surface border border-surface/50 p-4 text-center">
      <div className="text-text-muted mx-auto mb-2 flex justify-center">{icon}</div>
      <span className="block font-heading text-3xl text-text-main leading-none">{value}</span>
      <span className="text-[10px] text-text-muted font-bold tracking-widest">{label}</span>
      {delta && <div className="mt-1">{delta}</div>}
    </div>
  );
}

export default function SessionDetail() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { sessions, deleteSession } = useHistoryStore();

  const index = sessions.findIndex((s) => s.id === id);
  const session = index >= 0 ? sessions[index] : undefined;

  if (!session) {
    return (
      <div className="p-6 pt-12 text-center space-y-4">
        <h1 className="text-3xl font-heading text-primary">TREINO NÃO ENCONTRADO</h1>
        <button onClick={() => navigate('/progress')} className="bg-primary text-background font-heading text-xl py-3 px-6 uppercase">
          VOLTAR
        </button>
      </div>
    );
  }

  // Treino anterior do MESMO tipo (mesmo nome de ficha)
  let previous = undefined as (typeof sessions)[number] | undefined;
  for (let i = index - 1; i >= 0; i--) {
    if (sessions[i].routineName === session.routineName) {
      previous = sessions[i];
      break;
    }
  }

  const blocks = groupByExercise(session.details);
  const prevBlocks = groupByExercise(previous?.details);
  const missing = prevBlocks.filter((p) => !blocks.some((b) => b.name === p.name));

  // Maior carga que o exercício teve em qualquer treino ANTES deste
  const earlierBest = (name: string): number =>
    sessions.slice(0, index).reduce((m, s) => Math.max(m, maxWeightOf((s.details ?? []).filter((d) => d.exerciseName === name))), 0);

  const date = new Date(session.date);
  const dateLabel = `${date.toLocaleDateString('pt-BR')} às ${date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`;
  const prevDateLabel = previous ? new Date(previous.date).toLocaleDateString('pt-BR') : '';

  const handleDelete = () => {
    if (!window.confirm('Apagar este treino do histórico? Seus recordes, XP e volume serão recalculados sem ele. Não tem volta.')) return;
    deleteSession(session.id);
    navigate('/progress', { replace: true });
  };

  return (
    <div className="p-4 space-y-6 pb-24">
      <header className="flex items-center gap-4 pt-4">
        <button onClick={() => navigate('/progress')} className="p-2 bg-surface border border-surface/50 text-text-muted active:scale-95">
          <ArrowLeft size={24} />
        </button>
        <div className="min-w-0">
          <h1 className="text-3xl font-heading text-primary uppercase tracking-wider leading-none truncate">{session.routineName}</h1>
          <p className="text-text-muted text-xs mt-1">{dateLabel}</p>
        </div>
      </header>

      <p className="text-xs text-text-muted bg-surface border border-surface/50 p-3">
        {previous ? (
          <>
            Comparando com o treino <strong className="text-text-main">{session.routineName}</strong> de {prevDateLabel}.
          </>
        ) : (
          <>Primeiro treino <strong className="text-text-main">{session.routineName}</strong> registrado. Ainda não há o que comparar.</>
        )}
      </p>

      <div className="grid grid-cols-2 gap-3">
        <Stat
          icon={<Clock size={22} />}
          label="MINUTOS"
          value={session.durationMinutes}
          delta={previous && <Delta value={session.durationMinutes - previous.durationMinutes} neutral />}
        />
        <Stat
          icon={<Flame size={22} className="text-primary" />}
          label="VOLUME (KG)"
          value={session.totalVolume}
          delta={previous && <Delta value={session.totalVolume - previous.totalVolume} unit=" kg" />}
        />
        <Stat
          icon={<Dumbbell size={22} />}
          label="SÉRIES"
          value={session.totalSets}
          delta={previous && <Delta value={session.totalSets - previous.totalSets} />}
        />
        <Stat
          icon={<Trophy size={22} />}
          label="EXERCÍCIOS"
          value={blocks.length}
          delta={previous && <Delta value={blocks.length - prevBlocks.length} />}
        />
      </div>

      <div className="space-y-4">
        <h2 className="font-heading text-2xl text-text-main">DETALHES</h2>

        {blocks.length === 0 && (
          <div className="bg-surface border border-dashed border-surface/80 p-6 text-center">
            <p className="text-text-muted text-sm">Esse treino não tem as séries registradas.</p>
          </div>
        )}

        {blocks.map((b) => {
          const prev = prevBlocks.find((p) => p.name === b.name);
          const maxW = maxWeightOf(b.sets);
          const before = earlierBest(b.name);
          const isRecord = before > 0 && maxW > before;

          return (
            <div key={b.name} className="bg-surface border border-surface/50 p-4 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="font-heading text-xl text-text-main uppercase leading-none">{b.name}</h3>
                  {isRecord && (
                    <span className="inline-flex items-center gap-1 mt-1 text-[10px] font-bold text-background bg-primary px-2 py-0.5 tracking-wider">
                      <Trophy size={10} /> RECORDE
                    </span>
                  )}
                  {previous && !prev && (
                    <span className="inline-block mt-1 text-[10px] font-bold text-text-muted border border-surface/80 px-2 py-0.5 tracking-wider">
                      NÃO FEITO NO ANTERIOR
                    </span>
                  )}
                </div>
                <div className="text-right shrink-0">
                  <span className="font-heading text-2xl text-primary">{fmt(maxW)}</span>
                  <span className="text-[10px] text-text-muted ml-1">KG MÁX</span>
                  {prev && (
                    <div>
                      <Delta value={maxW - maxWeightOf(prev.sets)} unit=" kg" />
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                {b.sets.map((st, i) => {
                  const ps = prev?.sets[i];
                  return (
                    <div key={i} className="flex items-center justify-between bg-background border border-surface/50 px-3 py-2">
                      <span className="text-[10px] font-bold text-text-muted tracking-widest">SÉRIE {i + 1}</span>
                      <div className="text-right">
                        <span className="font-heading text-xl text-text-main">
                          {st.reps} × {fmt(st.weight)} kg
                        </span>
                        {ps && (
                          <span className="block text-[10px] text-text-muted">
                            anterior: {ps.reps} × {fmt(ps.weight)} kg
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex items-center justify-between border-t border-surface/50 pt-2">
                <span className="text-[10px] font-bold text-text-muted tracking-widest">VOLUME DO EXERCÍCIO</span>
                <div className="text-right">
                  <span className="font-heading text-lg text-text-main mr-2">{fmt(volumeOf(b.sets))} kg</span>
                  {prev && <Delta value={volumeOf(b.sets) - volumeOf(prev.sets)} unit=" kg" />}
                </div>
              </div>
            </div>
          );
        })}

        {missing.length > 0 && (
          <p className="text-xs text-text-muted bg-surface border border-surface/50 p-3">
            No treino anterior você também fez: <strong className="text-text-main">{missing.map((m) => m.name).join(', ')}</strong>.
          </p>
        )}
      </div>

      <button
        onClick={handleDelete}
        className="w-full border border-red-500/40 text-red-500/80 font-heading text-lg py-3 uppercase tracking-wider flex items-center justify-center gap-2 active:bg-red-500/10 transition-colors"
      >
        <Trash2 size={18} /> APAGAR ESTE TREINO
      </button>
    </div>
  );
}
