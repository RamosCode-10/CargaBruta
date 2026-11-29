import { useMemo, useState } from 'react';
import { ArrowLeft, Heart, Copy, CheckCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { Clipboard } from '@capacitor/clipboard';
import { buildPixPayload } from '../lib/pix';

// Dados do recebedor (o nome e a cidade aparecem no app do banco ao pagar)
const PIX_KEY = '68.198.508/0001-80';
const PIX_NAME = 'CARGA BRUTA';
const PIX_CITY = 'BRASIL';

// null = valor livre (a pessoa digita no banco)
const AMOUNTS: (number | null)[] = [null, 5, 10, 20];

export default function Donation() {
  const navigate = useNavigate();
  const [amount, setAmount] = useState<number | null>(null);
  const [copied, setCopied] = useState<'code' | 'key' | null>(null);

  const payload = useMemo(
    () => buildPixPayload({ key: PIX_KEY, name: PIX_NAME, city: PIX_CITY, amount }),
    [amount]
  );

  const copy = async (text: string, which: 'code' | 'key') => {
    try {
      await Clipboard.write({ string: text });
      setCopied(which);
      setTimeout(() => setCopied(null), 3000);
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
            O CargaBruta é gratuito, sem anúncios e feito por uma pessoa só. Se ele te ajuda no treino, você pode apoiar o projeto com qualquer valor. É totalmente opcional e não muda nada no app.
          </p>
        </div>

        <div className="bg-surface border border-surface/50 p-6 flex flex-col items-center">
          <h3 className="font-heading text-xl text-text-main mb-3">ESCOLHA O VALOR</h3>
          <div className="grid grid-cols-4 gap-2 w-full mb-5">
            {AMOUNTS.map((value) => (
              <button
                key={value ?? 'livre'}
                onClick={() => setAmount(value)}
                className={`py-2 font-heading text-lg border transition-colors ${
                  amount === value ? 'bg-primary text-background border-primary' : 'bg-background text-text-main border-surface/50'
                }`}
              >
                {value === null ? 'LIVRE' : `R$ ${value}`}
              </button>
            ))}
          </div>

          <div className="bg-white p-4 mb-5 rounded-lg">
            <QRCodeSVG value={payload} size={200} level="M" />
          </div>

          <button
            onClick={() => copy(payload, 'code')}
            className={`w-full font-heading text-xl py-4 flex items-center justify-center gap-2 transition-all uppercase tracking-wider ${
              copied === 'code' ? 'bg-green-500 text-background' : 'bg-primary text-background active:scale-[0.98]'
            }`}
          >
            {copied === 'code' ? (
              <><CheckCircle2 size={24} /> CÓDIGO COPIADO!</>
            ) : (
              <><Copy size={24} /> COPIAR PIX COPIA E COLA</>
            )}
          </button>

          <p className="text-xs text-text-muted mt-5 mb-2 text-center">Ou pague pela chave (CNPJ):</p>
          <button
            onClick={() => copy(PIX_KEY, 'key')}
            className="text-sm text-text-main font-bold border border-surface/50 bg-background px-4 py-2 active:scale-[0.98] transition-transform"
          >
            {copied === 'key' ? 'CHAVE COPIADA!' : PIX_KEY}
          </button>
        </div>

        <p className="text-center text-xs text-text-muted opacity-50">
          Qualquer valor é de grande ajuda. Muito obrigado pelo apoio!
        </p>
      </main>
    </div>
  );
}
