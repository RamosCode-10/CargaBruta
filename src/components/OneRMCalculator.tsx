import { useState } from 'react';
import { Calculator } from 'lucide-react';

export default function OneRMCalculator() {
  const [weight, setWeight] = useState<string>('');
  const [reps, setReps] = useState<string>('');
  const [oneRM, setOneRM] = useState<number | null>(null);

  const calculate1RM = () => {
    const w = parseFloat(weight.replace(',', '.'));
    const r = parseInt(reps);
    if (w > 0 && r > 0) {
      // Fórmula de Epley: Peso * (1 + (Reps / 30))
      setOneRM(Math.round(w * (1 + r / 30)));
    } else {
      setOneRM(null);
    }
  };

  return (
    <div className="bg-surface border border-surface/50 p-5 relative overflow-hidden">
      <div className="absolute -right-4 -top-4 opacity-5">
        <Calculator size={100} />
      </div>

      <div className="flex items-center gap-2 mb-2">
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
            inputMode="decimal"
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
            inputMode="numeric"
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
  );
}
