import { useEffect, useState } from 'react';
import { ArrowLeft, Mail, Copy, CheckCircle2, Send } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Clipboard } from '@capacitor/clipboard';
import { App as CapApp } from '@capacitor/app';

// E-mail de contato e feedback
const CONTACT_EMAIL = 'ContatoCargaBruta@gmail.com';
const SUBJECT = 'CargaBruta - feedback';

export default function Contact() {
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);
  const [version, setVersion] = useState('');

  useEffect(() => {
    CapApp.getInfo()
      .then((info) => setVersion(info.version))
      .catch(() => {});
  }, []);

  const body = `Versão do app: ${version || '?'}\n\nEscreva sua mensagem aqui:\n`;
  const mailto = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(SUBJECT)}&body=${encodeURIComponent(body)}`;

  const copy = async () => {
    try {
      await Clipboard.write({ string: CONTACT_EMAIL });
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    } catch {
      // sem permissão de área de transferência: ignora
    }
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      <header className="sticky top-0 z-10 bg-background/95 backdrop-blur-md p-4 border-b border-surface flex items-center gap-4">
        <button onClick={() => navigate('/profile')} className="p-2 bg-surface border border-surface/50 text-text-muted active:scale-95">
          <ArrowLeft size={24} />
        </button>
        <h1 className="text-2xl font-heading text-primary uppercase tracking-wider">Contato</h1>
      </header>

      <main className="p-4 space-y-4">
        <div className="bg-surface border border-primary/30 p-5">
          <div className="flex items-center gap-2 mb-2">
            <Mail className="text-primary" size={20} />
            <h2 className="font-heading text-xl text-text-main">FALE COM O COMANDO</h2>
          </div>
          <p className="text-sm text-text-muted leading-relaxed">
            Achou um bug? Tem uma sugestão? Quer mandar um elogio (ou uma reclamação)? Manda um e-mail. O app é novo e cada feedback deixa ele mais bruto.
          </p>
        </div>

        <a
          href={mailto}
          className="w-full bg-primary text-background font-heading text-lg py-3 flex items-center justify-center gap-2 active:scale-[0.98] transition-transform uppercase tracking-wider"
        >
          <Send size={20} /> ENVIAR E-MAIL
        </a>

        <button
          onClick={copy}
          className={`w-full border p-4 flex items-center justify-between active:scale-[0.98] transition-transform ${
            copied ? 'bg-surface border-green-500 text-green-500' : 'bg-surface border-surface/50 text-text-main'
          }`}
        >
          <span className="font-medium text-sm break-all text-left">{copied ? 'E-MAIL COPIADO!' : CONTACT_EMAIL}</span>
          {copied ? <CheckCircle2 size={18} /> : <Copy size={18} className="text-text-muted" />}
        </button>

        <div className="bg-surface border border-surface/50 p-4">
          <h3 className="text-xs font-bold text-text-muted tracking-widest mb-2">AO REPORTAR UM BUG, CONTE</h3>
          <ul className="text-sm text-text-muted space-y-1 list-disc pl-5">
            <li>O que você estava fazendo</li>
            <li>O que aconteceu (e o que deveria acontecer)</li>
            <li>Modelo do celular e versão do Android</li>
            <li>Um print da tela, se possível</li>
          </ul>
        </div>

        <p className="text-[11px] text-text-muted text-center leading-relaxed">
          O app não envia nada sozinho. Sua mensagem só sai se você mandar o e-mail.
        </p>
      </main>
    </div>
  );
}
