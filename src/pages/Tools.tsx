import { useState, useEffect } from 'react';
import { Calculator, Timer, Play, Square, RotateCcw } from 'lucide-react';

export default function Tools() {
  // --- Lógica da Calculadora de 1RM ---
  const [weight, setWeight] = useState<string>('');
  const [reps, setReps] = useState<string>('');
  const [oneRM, setOneRM] = useState<number | null>(null);

  const calculate1RM = () => {
    const w = parseFloat(weight);
    const r = parseInt(reps);
    if (w > 0 && r > 0) {
      // Fórmula de Epley: Peso * (1 + (Reps / 30))
      const result = w * (1 + (r / 30));
      setOneRM(Math.round(result));
    }
  };

  // --- Lógica do Timer de Descanso ---
  const [timeLeft, setTimeLeft] = useState<number>(60); // 60 segundos padrão
  const [isRunning, setIsRunning] = useState<boolean>(false);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | null = null;
    if (isRunning && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && isRunning) {
      setIsRunning(false);
      // Aqui poderíamos adicionar um som de alarme no futuro
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRunning, timeLeft]);

  const toggleTimer = () => setIsRunning(!isRunning);
  const resetTimer = () => {
    setIsRunning(false);
    setTimeLeft(60);
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="p-4 space-y-6 pb-24">
      <header className="pt-4">
        <h1 className="text-4xl font-heading text-primary uppercase tracking-wider">Ferramentas</h1>
        <p className="text-text-muted text-sm mt-1">Cálculos e cronômetros para o seu treino.</p>
      </header>

      {/* CARD: Calculadora de 1RM */}
      <div className="bg-surface border border-surface/50 p-5 relative overflow-hidden">
        <div className="absolute -right-4 -top-4 opacity-5">
          <Calculator size={100} />
        </div>
        
        <div className="flex items-center gap-2 mb-4">
          <Calculator className="text-primary" size={24} />
          <h2 className="font-heading text-2xl text-text-main">CALCULADORA 1RM</h2>
        </div>
        
        <p className="text-sm text-text-muted mb-4">
          Descubra sua carga máxima para 1 repetição.
        </p>

        <div className="flex gap-3 mb-4">
          <div className="flex-1">
            <label className="block text-[10px] font-bold text-text-muted tracking-widest mb-1">PESO (KG)</label>
            <input 
              type="number" 
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              placeholder="Ex: 80"
              className="w-full bg-background border border-surface/50 p-3 text-text-main font-heading text-2xl outline-none focus:border-primary transition-colors"
            />
          </div>
          <div className="flex-1">
            <label className="block text-[10px] font-bold text-text-muted tracking-widest mb-1">REPS</label>
            <input 
              type="number" 
              value={reps}
              onChange={(e) => setReps(e.target.value)}
              placeholder="Ex: 8"
              className="w-full bg-background border border-surface/50 p-3 text-text-main font-heading text-2xl outline-none focus:border-primary transition-colors"
            />
          </div>
        </div>

        <button 
          onClick={calculate1RM}
          className="w-full bg-primary text-background font-heading text-xl py-3 uppercase tracking-wider active:scale-[0.98] transition-transform"
        >
          CALCULAR
        </button>

        {oneRM !== null && (
          <div className="mt-4 bg-background border border-primary/30 p-4 text-center">
            <span className="block text-xs text-text-muted font-bold tracking-widest mb-1">SUA CARGA MÁXIMA ESTIMADA</span>
            <div className="flex items-center justify-center gap-2">
              <span className="font-heading text-5xl text-primary">{oneRM}</span>
              <span className="font-heading text-xl text-text-muted mt-2">KG</span>
            </div>
          </div>
        )}
      </div>

      {/* CARD: Timer de Descanso */}
      <div className="bg-surface border border-surface/50 p-5 relative overflow-hidden">
        <div className="flex items-center gap-2 mb-4">
          <Timer className="text-primary" size={24} />
          <h2 className="font-heading text-2xl text-text-main">DESCANSO</h2>
        </div>

        <div className="bg-background border border-surface/50 py-8 flex flex-col items-center justify-center mb-4 relative">
           <span className={`font-heading text-7xl tracking-wider ${timeLeft <= 10 && isRunning ? 'text-red-500 animate-pulse' : 'text-text-main'}`}>
            {formatTime(timeLeft)}
          </span>
          <span className="text-xs text-text-muted tracking-widest mt-2 font-bold uppercase">
            {isRunning ? 'Contando...' : 'Pausado'}
          </span>
        </div>

        <div className="flex gap-3">
          <button 
            onClick={toggleTimer}
            className={`flex-1 font-heading text-xl py-3 flex items-center justify-center gap-2 uppercase tracking-wider transition-all active:scale-[0.98] ${
              isRunning 
                ? 'bg-surface text-text-main border border-surface/50' 
                : 'bg-primary text-background'
            }`}
          >
            {isRunning ? <><Square size={20} fill="currentColor" /> PARAR</> : <><Play size={20} fill="currentColor" /> INICIAR</>}
          </button>
          
          <button 
            onClick={resetTimer}
            className="w-14 bg-background border border-surface/50 flex items-center justify-center text-text-muted active:scale-[0.98] transition-transform"
          >
            <RotateCcw size={20} />
          </button>
        </div>
      </div>

    </div>
  );
}
