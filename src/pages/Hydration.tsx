import { useState } from 'react';
import { Droplets, Plus, ArrowLeft, CheckCircle2, Bell } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useUserStore } from '../store/useUserStore';
import { useWaterStore } from '../store/useWaterStore';
import { getTodayKey, getWeekKeys } from '../lib/date';
import {
  INTERVAL_OPTIONS,
  ensureNotifyPermission,
  formatSlot,
  getWaterPerReminder,
  getWaterSlots,
} from '../lib/waterReminder';

const WEEK_LABELS = ['S', 'T', 'Q', 'Q', 'S', 'S', 'D'];

export default function Hydration() {
  const navigate = useNavigate();
  const waterGoal = useUserStore((state) => state.waterGoal);
  const { dailyHistory, addWater } = useWaterStore();
  const [customAmount, setCustomAmount] = useState('');

  const waterReminder = useUserStore((state) => state.waterReminder);
  const setWaterReminder = useUserStore((state) => state.setWaterReminder);
  const [reminderMsg, setReminderMsg] = useState('');
  const slots = getWaterSlots(waterReminder);
  const perReminder = getWaterPerReminder(waterGoal, slots.length);

  const toggleReminder = async () => {
    if (waterReminder.enabled) {
      setWaterReminder({ enabled: false });
      setReminderMsg('');
      return;
    }
    const ok = await ensureNotifyPermission();
    if (!ok) {
      setReminderMsg('Sem permissão de notificação. Ative as notificações do CargaBruta nas configurações do Android.');
      return;
    }
    setReminderMsg('');
    setWaterReminder({ enabled: true });
  };

  const todayKey = getTodayKey();
  const todayAmount = dailyHistory[todayKey] || 0;
  const progress = waterGoal > 0 ? Math.min((todayAmount / waterGoal) * 100, 100) : 0;

  const handleAdd = (amount: number) => {
    addWater(amount);
  };

  const handleCustomAdd = () => {
    const amount = parseInt(customAmount, 10);
    if (!Number.isFinite(amount) || amount <= 0 || amount > 5000) return;
    handleAdd(amount);
    setCustomAmount('');
  };

  // Missão semanal (segunda a domingo)
  const week = getWeekKeys().map((key, i) => ({
    label: WEEK_LABELS[i],
    amount: dailyHistory[key] || 0,
    isToday: key === todayKey,
  }));

  return (
    <div className="p-4 space-y-6 pb-24">
      
      {/* Header */}
      <header className="flex items-center gap-4 pt-4">
        <button 
          onClick={() => navigate('/')} 
          className="p-2 bg-surface border border-surface/50 text-text-muted active:scale-95"
        >
          <ArrowLeft size={24} />
        </button>
        <div>
          <h1 className="text-4xl font-heading text-blue-400 uppercase tracking-wider">Hidratação</h1>
          <p className="text-text-muted text-sm mt-1">Mantenha a máquina funcionando.</p>
        </div>
      </header>

      {/* Card Principal (Hoje) */}
      <div className="bg-surface border border-surface/50 p-6 flex flex-col items-center relative overflow-hidden">
        <Droplets className="absolute -right-4 -bottom-4 text-blue-500/5 pointer-events-none" size={150} />
        
        <span className="text-text-muted font-bold tracking-widest text-xs mb-2">CONSUMO HOJE</span>
        
        <div className="flex items-end gap-1 mb-4">
          <span className="font-heading text-7xl text-blue-400 leading-none">{todayAmount}</span>
          <span className="font-heading text-xl text-text-muted mb-1">/ {waterGoal} ml</span>
        </div>

        {/* Barra de progresso */}
        <div className="w-full h-4 bg-background border border-surface/50 p-0.5 mb-6">
          <div 
            className="h-full bg-blue-500 transition-all duration-500" 
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Botões Rápidos */}
        <div className="relative z-10 w-full grid grid-cols-2 gap-3 mb-3">
          <button onClick={() => handleAdd(200)} className="bg-background border border-surface/50 py-3 font-heading text-lg text-text-main active:bg-surface transition-colors flex items-center justify-center gap-2">
            <Plus size={16} /> 200 ml
          </button>
          <button onClick={() => handleAdd(300)} className="bg-background border border-surface/50 py-3 font-heading text-lg text-text-main active:bg-surface transition-colors flex items-center justify-center gap-2">
            <Plus size={16} /> 300 ml
          </button>
          <button onClick={() => handleAdd(500)} className="bg-background border border-surface/50 py-3 font-heading text-lg text-text-main active:bg-surface transition-colors flex items-center justify-center gap-2">
            <Plus size={16} /> 500 ml
          </button>
          
          {/* Input Customizado */}
          <div className="flex bg-background border border-surface/50">
            <input 
              type="number" 
              placeholder="Outro"
              inputMode="numeric"
              onKeyDown={(e) => { if (e.key === 'Enter') handleCustomAdd(); }}
              value={customAmount}
              onChange={(e) => setCustomAmount(e.target.value)}
              className="w-full bg-transparent text-center font-heading text-lg text-blue-400 outline-none min-w-0"
            />
            <button 
              onClick={handleCustomAdd} 
              className="bg-blue-500/20 px-3 text-blue-400 active:bg-blue-500/40"
            >
              <Plus size={20} />
            </button>
          </div>
        </div>
      </div>

      {/* Lembretes de água */}
      <div className="bg-surface border border-surface/50 p-4 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Bell size={20} className="text-blue-400 shrink-0" />
            <div className="min-w-0">
              <h2 className="font-heading text-xl text-text-main leading-none">LEMBRETES DE ÁGUA</h2>
              <p className="text-text-muted text-xs mt-1">Avisos ao longo do dia pra bater a meta.</p>
            </div>
          </div>
          <button
            onClick={toggleReminder}
            role="switch"
            aria-checked={waterReminder.enabled}
            aria-label="Ativar lembretes de água"
            className={`relative w-12 h-7 shrink-0 border transition-colors ${
              waterReminder.enabled ? 'bg-blue-500/30 border-blue-500' : 'bg-background border-surface/50'
            }`}
          >
            <span
              className={`absolute top-0.5 w-5 h-5 transition-all ${
                waterReminder.enabled ? 'left-6 bg-blue-400' : 'left-0.5 bg-text-muted'
              }`}
            />
          </button>
        </div>

        {reminderMsg && <p className="text-primary text-xs">{reminderMsg}</p>}

        {waterReminder.enabled && (
          <>
            <div className="grid grid-cols-2 gap-3">
              <label className="flex flex-col gap-1">
                <span className="text-text-muted text-[10px] font-bold tracking-widest">ACORDAR</span>
                <input
                  type="time"
                  value={waterReminder.start}
                  onChange={(e) => setWaterReminder({ start: e.target.value })}
                  style={{ colorScheme: 'dark' }}
                  className="bg-background border border-surface/50 py-2 text-center font-heading text-xl text-blue-400 outline-none"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-text-muted text-[10px] font-bold tracking-widest">DORMIR</span>
                <input
                  type="time"
                  value={waterReminder.end}
                  onChange={(e) => setWaterReminder({ end: e.target.value })}
                  style={{ colorScheme: 'dark' }}
                  className="bg-background border border-surface/50 py-2 text-center font-heading text-xl text-blue-400 outline-none"
                />
              </label>
            </div>

            <div className="flex flex-col gap-1">
              <span className="text-text-muted text-[10px] font-bold tracking-widest">INTERVALO</span>
              <div className="grid grid-cols-3 gap-2">
                {INTERVAL_OPTIONS.map((h) => (
                  <button
                    key={h}
                    onClick={() => setWaterReminder({ intervalHours: h })}
                    className={`py-2 font-heading text-lg border transition-colors ${
                      waterReminder.intervalHours === h
                        ? 'bg-blue-500/20 border-blue-500 text-blue-400'
                        : 'bg-background border-surface/50 text-text-muted'
                    }`}
                  >
                    {h}h
                  </button>
                ))}
              </div>
            </div>

            {slots.length > 0 ? (
              <div className="bg-background border border-surface/50 p-3">
                <p className="text-text-main text-sm">
                  <span className="font-heading text-2xl text-blue-400">{perReminder} ml</span> a cada lembrete
                </p>
                <p className="text-text-muted text-xs mt-1">
                  {slots.length} lembretes por dia, total de {slots.length * perReminder} ml pra meta de {waterGoal} ml.
                </p>
                <p className="text-text-muted text-xs mt-2">{slots.map(formatSlot).join(' · ')}</p>
              </div>
            ) : (
              <p className="text-primary text-xs">O horário de dormir precisa ser depois do de acordar.</p>
            )}
          </>
        )}
      </div>

      {/* Missão Semanal */}
      <div>
        <h2 className="font-heading text-2xl text-text-main mb-3">MISSÃO SEMANAL</h2>
        <div className="bg-surface border border-surface/50 p-4">
          <div className="flex justify-between gap-1">
            {week.map((day, i) => {
              const hitGoal = waterGoal > 0 && day.amount >= waterGoal;
              return (
                <div key={i} className="flex flex-col items-center gap-2 flex-1">
                  <span className={`text-[10px] font-bold ${day.isToday ? 'text-blue-400' : 'text-text-muted'}`}>
                    {day.label}
                  </span>
                  
                  {/* Quadrado do dia */}
                  <div className={`w-full aspect-square flex items-center justify-center border transition-colors ${
                    hitGoal 
                      ? 'bg-blue-500/20 border-blue-500/50 text-blue-400' 
                      : day.isToday 
                        ? 'bg-background border-blue-500/30' 
                        : 'bg-background border-surface/50 text-surface/50'
                  }`}>
                    {hitGoal ? (
                      <CheckCircle2 size={18} />
                    ) : (
                      <div className={`w-1.5 h-1.5 rounded-full ${day.amount > 0 ? 'bg-blue-500/50' : 'bg-transparent'}`} />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

    </div>
  );
}
