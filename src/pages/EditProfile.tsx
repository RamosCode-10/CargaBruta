import { useState, type ChangeEvent } from 'react';
import { ArrowLeft, Save, Droplets } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useUserStore, WATER_ML_PER_KG } from '../store/useUserStore';
import Avatar from '../components/Avatar';
import { fileToAvatar } from '../lib/image';

const inputClass =
  'w-full bg-surface border-2 border-surface/50 p-4 text-text-main font-heading text-2xl outline-none focus:border-primary transition-colors';
const labelClass = 'block text-xs font-bold text-text-muted tracking-widest mb-2';

export default function EditProfile() {
  const navigate = useNavigate();
  const user = useUserStore();

  const [name, setName] = useState(user.name);
  const [weight, setWeight] = useState(String(user.weight));
  const [height, setHeight] = useState(String(user.height));
  const [waterGoal, setWaterGoal] = useState(String(user.waterGoal));

  const weightNum = parseFloat(weight);
  const heightNum = parseFloat(height);
  const goalNum = parseInt(waterGoal);

  const suggestedGoal = weightNum > 0 ? Math.round(weightNum * WATER_ML_PER_KG) : 0;
  const isValid = name.trim().length > 0 && weightNum > 0 && heightNum > 0 && goalNum > 0;

  const handleSave = () => {
    if (!isValid) return;
    user.updateUser({ name: name.trim(), weight: weightNum, height: heightNum, waterGoal: goalNum });
    navigate('/profile');
  };

  const handlePhoto = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // permite escolher a mesma foto de novo
    if (!file) return;
    try {
      user.setPhoto(await fileToAvatar(file));
    } catch {
      alert('Não consegui ler essa imagem. Tente outra foto.');
    }
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      <header className="sticky top-0 z-10 bg-background/95 backdrop-blur-md p-4 border-b border-surface flex items-center gap-4">
        <button onClick={() => navigate('/profile')} className="p-2 bg-surface border border-surface/50 text-text-muted active:scale-95">
          <ArrowLeft size={24} />
        </button>
        <h1 className="text-2xl font-heading text-primary uppercase tracking-wider">Editar Perfil</h1>
      </header>

      <main className="p-4 space-y-4">
        <div className="flex items-center gap-4">
          <Avatar name={name} photo={user.photo} className="w-24 h-24 bg-surface" textClassName="text-6xl" />
          <div className="flex-1 space-y-2">
            <label className="block w-full bg-primary/10 border border-primary/40 text-primary text-sm font-bold py-2 text-center cursor-pointer active:scale-[0.98] transition-transform">
              <input type="file" accept="image/*" onChange={handlePhoto} className="hidden" />
              {user.photo ? 'TROCAR FOTO' : 'ESCOLHER FOTO'}
            </label>
            {user.photo && (
              <button onClick={() => user.setPhoto('')} className="w-full bg-surface border border-surface/50 text-text-muted text-sm font-bold py-2 active:scale-[0.98] transition-transform">
                REMOVER FOTO
              </button>
            )}
          </div>
        </div>

        <div>
          <label className={labelClass}>NOME DE OPERADOR</label>
          <input type="text" value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
        </div>

        <div className="flex gap-3">
          <div className="flex-1">
            <label className={labelClass}>PESO (KG)</label>
            <input type="number" value={weight} onChange={(e) => setWeight(e.target.value)} className={inputClass} />
          </div>
          <div className="flex-1">
            <label className={labelClass}>ALTURA (CM)</label>
            <input type="number" value={height} onChange={(e) => setHeight(e.target.value)} className={inputClass} />
          </div>
        </div>

        <div>
          <label className={labelClass}>META DE ÁGUA (ML/DIA)</label>
          <input type="number" value={waterGoal} onChange={(e) => setWaterGoal(e.target.value)} className={inputClass} />
          {suggestedGoal > 0 && String(suggestedGoal) !== waterGoal && (
            <button
              onClick={() => setWaterGoal(String(suggestedGoal))}
              className="mt-2 w-full bg-blue-500/10 border border-blue-500/30 text-blue-400 text-sm font-bold py-2 flex items-center justify-center gap-2 active:scale-[0.98] transition-transform"
            >
              <Droplets size={16} /> USAR SUGESTÃO: {suggestedGoal} ML ({WATER_ML_PER_KG} ML/KG)
            </button>
          )}
        </div>

        <button
          onClick={handleSave}
          disabled={!isValid}
          className="w-full bg-primary text-background font-heading text-2xl py-4 flex items-center justify-center gap-2 uppercase tracking-wider active:scale-[0.98] transition-transform disabled:opacity-50 disabled:active:scale-100 mt-4"
        >
          <Save size={22} /> SALVAR
        </button>
      </main>
    </div>
  );
}
