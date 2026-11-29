import { useState } from 'react';
import { ArrowLeft, Bell } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useUserStore } from '../store/useUserStore';
import { ensureNotifyPermission } from '../lib/waterReminder';
import { WEEK_DAYS, describeDays, parseTime } from '../lib/workoutReminder';

export default function WorkoutReminderPage() {
  const navigate = useNavigate();
  const workoutReminder = useUserStore((state) => state.workoutReminder);
  const setWorkoutReminder = useUserStore((state) => state.setWorkoutReminder);
  const [msg, setMsg] = useState('');

  const validTime = parseTime(workoutReminder.time) !== null;
  const hasDays = workoutReminder.days.length > 0;

  const toggle = async () => {
    if (workoutReminder.enabled) {
      setWorkoutReminder({ enabled: false });
      setMsg('');
      return;
    }
    const ok = await ensureNotifyPermission();
    if (!ok) {
      setMsg('Sem permissão de notificação. Ative as notificações do CargaBruta nas configurações do Android.');
      return;
    }
    setMsg('');
    setWorkoutReminder({ enabled: true });
  };

  const toggleDay = (weekday: number) => {
    const days = workoutReminder.days.includes(weekday)
      ? workoutReminder.days.filter((d) => d !== weekday)
      : [...workoutReminder.days, weekday];
    setWorkoutReminder({ days });
  };

  return (
    <div className="p-4 space-y-6 pb-24">
      <header className="flex items-center gap-4 pt-4">
        <button
          onClick={() => navigate('/profile')}
          className="p-2 bg-surface border border-surface/50 text-text-muted active:scale-95"
        >
          <ArrowLeft size={24} />
        </button>
        <div>
          <h1 className="text-4xl font-heading text-primary uppercase tracking-wider">Lembrete</h1>
          <p className="text-text-muted text-sm mt-1">Hora de treinar, sem desculpa.</p>
        </div>
      </header>

      <div className="bg-surface border border-surface/50 p-4 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Bell size={20} className="text-primary shrink-0" />
            <div className="min-w-0">
              <h2 className="font-heading text-xl text-text-main leading-none">LEMBRETE DE TREINO</h2>
              <p className="text-text-muted text-xs mt-1">Aviso nos dias e no horário que você escolher.</p>
            </div>
          </div>
          <button
            onClick={toggle}
            role="switch"
            aria-checked={workoutReminder.enabled}
            aria-label="Ativar lembrete de treino"
            className={`relative w-12 h-7 shrink-0 border transition-colors ${
              workoutReminder.enabled ? 'bg-primary/30 border-primary' : 'bg-background border-surface/50'
            }`}
          >
            <span
              className={`absolute top-0.5 w-5 h-5 transition-all ${
                workoutReminder.enabled ? 'left-6 bg-primary' : 'left-0.5 bg-text-muted'
              }`}
            />
          </button>
        </div>

        {msg && <p className="text-primary text-xs">{msg}</p>}

        {workoutReminder.enabled && (
          <>
            <label className="flex flex-col gap-1">
              <span className="text-text-muted text-[10px] font-bold tracking-widest">HORÁRIO</span>
              <input
                type="time"
                value={workoutReminder.time}
                onChange={(e) => setWorkoutReminder({ time: e.target.value })}
                style={{ colorScheme: 'dark' }}
                className="bg-background border border-surface/50 py-2 text-center font-heading text-xl text-primary outline-none"
              />
            </label>

            <div className="flex flex-col gap-1">
              <span className="text-text-muted text-[10px] font-bold tracking-widest">DIAS</span>
              <div className="grid grid-cols-7 gap-1">
                {WEEK_DAYS.map((d) => (
                  <button
                    key={d.weekday}
                    onClick={() => toggleDay(d.weekday)}
                    className={`py-2 font-heading text-sm border transition-colors ${
                      workoutReminder.days.includes(d.weekday)
                        ? 'bg-primary/20 border-primary text-primary'
                        : 'bg-background border-surface/50 text-text-muted'
                    }`}
                  >
                    {d.short}
                  </button>
                ))}
              </div>
            </div>

            {validTime && hasDays ? (
              <div className="bg-background border border-surface/50 p-3">
                <p className="text-text-main text-sm">
                  <span className="font-heading text-2xl text-primary">{workoutReminder.time}</span> nos dias
                </p>
                <p className="text-text-muted text-xs mt-1">{describeDays(workoutReminder.days)}</p>
              </div>
            ) : (
              <p className="text-primary text-xs">
                {!validTime ? 'Escolha um horário.' : 'Escolha pelo menos um dia.'}
              </p>
            )}

            <p className="text-text-muted text-xs leading-relaxed">
              O aviso toca nesses dias mesmo se você já tiver treinado. Se ele não aparecer, tire o CargaBruta da
              economia de bateria nas configurações do Android.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
