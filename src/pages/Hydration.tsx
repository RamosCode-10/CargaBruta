import { useState } from 'react';
import { Droplets, Plus, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useUserStore } from '../store/useUserStore';
import { useWaterStore } from '../store/useWaterStore';
import { getTodayKey, getWeekKeys } from '../lib/date';

const WEEK_LABELS = ['S', 'T', 'Q', 'Q', 'S', 'S', 'D'];

export default function Hydration() {
  const navigate = useNavigate();
  const waterGoal = useUserStore((state) => state.waterGoal);
  const { dailyHistory, addWater } = useWaterStore();
  const [customAmount, setCustomAmount] = useState('');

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
