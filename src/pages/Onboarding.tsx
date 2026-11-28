import { useState } from 'react';
import { useUserStore } from '../store/useUserStore';
import { Dumbbell } from 'lucide-react';

export default function Onboarding() {
  const [name, setName] = useState('');
  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');
  const setUser = useUserStore((state) => state.setUser);

  const handleStart = () => {
    if (name.trim().length > 0 && weight && height) {
      setUser(name.trim(), parseFloat(weight), parseFloat(height));
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col justify-center p-6 relative overflow-hidden">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-5 pointer-events-none">
        <Dumbbell size={400} />
      </div>

      <div className="relative z-10">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-3 h-3 bg-primary animate-pulse" />
          <span className="text-primary font-bold tracking-widest text-sm uppercase">Inicialização</span>
        </div>
        
        <h1 className="text-5xl font-heading text-text-main leading-none mb-6">
          BEM-VINDO À<br />
          <span className="text-primary">CARGA BRUTA</span>
        </h1>
        
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-text-muted tracking-widest mb-2">NOME DE OPERADOR</label>
            <input 
              type="text" 
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Seu nome"
              className="w-full bg-surface border-2 border-surface/50 p-4 text-text-main font-heading text-2xl outline-none focus:border-primary transition-colors"
            />
          </div>

          <div className="flex gap-3">
            <div className="flex-1">
              <label className="block text-xs font-bold text-text-muted tracking-widest mb-2">PESO (KG)</label>
              <input 
                type="number" 
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                placeholder="Ex: 80"
                className="w-full bg-surface border-2 border-surface/50 p-4 text-text-main font-heading text-2xl outline-none focus:border-primary transition-colors"
              />
            </div>
            <div className="flex-1">
              <label className="block text-xs font-bold text-text-muted tracking-widest mb-2">ALTURA (CM)</label>
              <input 
                type="number" 
                value={height}
                onChange={(e) => setHeight(e.target.value)}
                placeholder="Ex: 175"
                className="w-full bg-surface border-2 border-surface/50 p-4 text-text-main font-heading text-2xl outline-none focus:border-primary transition-colors"
              />
            </div>
          </div>

          <button 
            onClick={handleStart}
            disabled={name.trim().length === 0 || !weight || !height}
            className="w-full bg-primary text-background font-heading text-2xl py-4 uppercase tracking-wider active:scale-[0.98] transition-transform disabled:opacity-50 disabled:active:scale-100 mt-4"
          >
            INICIAR PROTOCOLO
          </button>
        </div>
      </div>
    </div>
  );
}
