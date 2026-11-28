import { useState } from 'react';
import { ArrowLeft, Heart, Copy, CheckCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { Clipboard } from '@capacitor/clipboard';

export default function Donation() {
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);

  // SUBSTITUA PELA SUA CHAVE PIX (Email, CPF, Telefone ou Chave Aleatória)
  const pixKey = "68.198.508/0001-80"; 
  
  // Código "Copia e Cola" do Pix (Geralmente gerado pelo banco, mas para teste usamos a chave)
  const pixCopyPaste = pixKey;

  const handleCopy = async () => {
    try {
      await Clipboard.write({ string: pixKey });
      setCopied(true);
      setTimeout(() => setCopied(false), 3000); // Volta ao normal depois de 3 segundos
    } catch (err) {
      console.error('Erro ao copiar', err);
    }
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      <header className="sticky top-0 z-10 bg-background/95 backdrop-blur-md p-4 border-b border-surface flex items-center gap-4">
        <button onClick={() => navigate('/profile')} className="p-2 bg-surface border border-surface/50 text-text-muted active:scale-95">
          <ArrowLeft size={24} />
        </button>
        <h1 className="text-2xl font-heading text-primary uppercase tracking-wider">Apoiar Projeto</h1>
      </header>

      <main className="p-4 space-y-6">
        <div className="text-center space-y-2">
          <div className="w-16 h-16 bg-primary/10 border border-primary/30 flex items-center justify-center rounded-full mx-auto mb-4">
            <Heart className="text-primary fill-primary" size={32} />
          </div>
          <h2 className="font-heading text-3xl text-text-main">VALEU, OPERADOR!</h2>
          <p className="text-sm text-text-muted leading-relaxed px-4">
            O CargaBruta é gratuito e sem anúncios. Se ele te ajuda a puxar mais ferro, considere pagar um café (ou um pré-treino) pro desenvolvedor!
          </p>
        </div>

        <div className="bg-surface border border-surface/50 p-6 flex flex-col items-center">
          <h3 className="font-heading text-xl text-text-main mb-4">ESCANEIE O QR CODE</h3>
          
          {/* QR Code */}
          <div className="bg-white p-4 mb-6 rounded-lg">
            <QRCodeSVG value={pixCopyPaste} size={200} />
          </div>

          <h3 className="font-heading text-xl text-text-main mb-2">OU COPIE A CHAVE PIX</h3>
          <p className="text-xs text-text-muted mb-4 text-center break-all">{pixKey}</p>

          <button 
            onClick={handleCopy}
            className={`w-full font-heading text-xl py-4 flex items-center justify-center gap-2 transition-all uppercase tracking-wider ${
              copied 
                ? 'bg-green-500 text-background' 
                : 'bg-primary text-background active:scale-[0.98]'
            }`}
          >
            {copied ? (
              <><CheckCircle2 size={24} /> CHAVE COPIADA!</>
            ) : (
              <><Copy size={24} /> COPIAR CHAVE PIX</>
            )}
          </button>
        </div>

        <p className="text-center text-xs text-text-muted opacity-50">
          Qualquer valor é de grande ajuda. Muito obrigado pelo apoio!
        </p>
      </main>
    </div>
  );
}
