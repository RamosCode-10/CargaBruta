import { useRef, useState, type ChangeEvent } from 'react';
import { ArrowLeft, Shield, Trash2, Download, Upload } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useUserStore } from '../store/useUserStore';
import { useWaterStore } from '../store/useWaterStore';
import { useRoutineStore } from '../store/useRoutineStore';
import { useWorkoutStore } from '../store/useWorkoutStore';
import { useHistoryStore } from '../store/useHistoryStore';
import { exportBackup, parseBackup, applyBackup } from '../lib/backup';

export default function Privacy() {
  const navigate = useNavigate();
  const clearUser = useUserStore((state) => state.clearUser);
  const fileRef = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState('');

  const handleExport = async () => {
    try {
      const result = await exportBackup();
      if (result === 'shared') setMsg('Backup pronto. Escolha onde salvar (Arquivos, Drive, WhatsApp...).');
      else if (result === 'copied') setMsg('Backup copiado. Cole em uma nota ou mensagem e guarde.');
      else setMsg('');
    } catch {
      setMsg('Não foi possível gerar o backup.');
    }
  };

  const handleFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const result = parseBackup(await file.text());
    if (!result.ok) {
      setMsg(result.error);
      return;
    }
    if (!window.confirm(`Importar backup com ${result.workouts} treinos? Isso SUBSTITUI todos os dados atuais do app.`)) return;
    applyBackup(result.data);
  };

  const handleResetAll = () => {
    if (!window.confirm('Apagar TODOS os dados? Isso não tem volta. Se quiser guardar, exporte um backup antes.')) return;
    clearUser();
    useWaterStore.setState({ dailyHistory: {} });
    useRoutineStore.setState({ routines: [], activeRoutineId: null });
    useWorkoutStore.setState({ completedSets: {} });
    useHistoryStore.setState({ sessions: [] });
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      <header className="sticky top-0 z-10 bg-background/95 backdrop-blur-md p-4 border-b border-surface flex items-center gap-4">
        <button onClick={() => navigate('/profile')} className="p-2 bg-surface border border-surface/50 text-text-muted active:scale-95">
          <ArrowLeft size={24} />
        </button>
        <h1 className="text-2xl font-heading text-primary uppercase tracking-wider">Privacidade</h1>
      </header>

      <main className="p-4 space-y-6">
        <div className="bg-surface border border-surface/50 p-6 flex flex-col items-center text-center">
          <div className="w-16 h-16 bg-primary/10 border border-primary/30 flex items-center justify-center rounded-full mb-4">
            <Shield className="text-primary" size={32} />
          </div>
          <h2 className="font-heading text-2xl text-text-main mb-2">SEUS DADOS SÃO SEUS</h2>
          <p className="text-sm text-text-muted leading-relaxed">
            O CargaBruta é um aplicativo 100% offline. Nós não coletamos, não rastreamos e não enviamos seus dados para nenhum servidor. Tudo o que você registra fica salvo exclusivamente na memória do seu celular.
          </p>
        </div>

        <div className="bg-surface border border-surface/50 p-5">
          <h3 className="font-heading text-xl text-text-main mb-2">BACKUP DOS DADOS</h3>
          <p className="text-sm text-text-muted mb-4">
            Salve seu histórico, recordes, fichas, hidratação e perfil em um arquivo. Use para trocar de celular ou se precisar reinstalar o app.
          </p>
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={handleExport}
              className="bg-primary text-background font-heading text-lg py-3 flex items-center justify-center gap-2 active:scale-[0.98] transition-transform uppercase tracking-wider"
            >
              <Download size={20} />
              EXPORTAR
            </button>
            <button
              onClick={() => fileRef.current?.click()}
              className="bg-background border border-surface/50 text-text-main font-heading text-lg py-3 flex items-center justify-center gap-2 active:scale-[0.98] transition-transform uppercase tracking-wider"
            >
              <Upload size={20} />
              IMPORTAR
            </button>
          </div>
          <input ref={fileRef} type="file" className="hidden" onChange={handleFile} />
          {msg && <p className="text-sm text-primary mt-3">{msg}</p>}
        </div>

        <div className="bg-surface border border-red-500/30 p-5 relative overflow-hidden">
          <h3 className="font-heading text-xl text-red-500 mb-2">ZONA DE PERIGO</h3>
          <p className="text-sm text-text-muted mb-4">
            Ao apagar os dados, você perderá permanentemente todo o seu histórico de treinos, fichas criadas, hidratação e perfil. O aplicativo voltará ao estado inicial.
          </p>
          <button 
            onClick={handleResetAll}
            className="w-full bg-red-500/10 border border-red-500 text-red-500 font-heading text-lg py-3 flex items-center justify-center gap-2 active:scale-[0.98] transition-transform uppercase tracking-wider"
          >
            <Trash2 size={20} />
            APAGAR TODOS OS DADOS
          </button>
        </div>
      </main>
    </div>
  );
}
