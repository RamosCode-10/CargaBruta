const tlv = (id: string, value: string): string => id + String(value.length).padStart(2, '0') + value;

/** CRC16-CCITT (poly 0x1021, init 0xFFFF) em 4 dígitos hex maiúsculos. */
export const crc16 = (text: string): string => {
  let crc = 0xffff;
  for (let i = 0; i < text.length; i++) {
    crc ^= text.charCodeAt(i) << 8;
    for (let b = 0; b < 8; b++) {
      crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
};

/** Só ASCII, maiúsculo, sem acento nem símbolos (exigência do BR Code). */
const clean = (text: string, max: number): string =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^A-Za-z0-9 ]/g, '')
    .toUpperCase()
    .slice(0, max)
    .trim();

/** CPF/CNPJ com pontuação vira só dígitos. E-mail, telefone (+55...) e chave aleatória ficam como estão. */
const normalizeKey = (key: string): string => {
  const trimmed = key.trim();
  const digits = trimmed.replace(/\D/g, '');
  if (/^[\d.\-\/\s]+$/.test(trimmed) && (digits.length === 11 || digits.length === 14)) return digits;
  return trimmed;
};

interface PixOptions {
  key: string;
  name: string; // nome do recebedor (até 25 caracteres)
  city: string; // cidade do recebedor (até 15 caracteres)
  amount?: number | null; // sem valor = a pessoa escolhe no app do banco
  txid?: string;
}

/** Gera o Pix "copia e cola" (BR Code estático), que também vira QR Code. */
export const buildPixPayload = ({ key, name, city, amount, txid = '***' }: PixOptions): string => {
  const account = tlv('00', 'br.gov.bcb.pix') + tlv('01', normalizeKey(key));
  const body =
    tlv('00', '01') +
    tlv('01', '11') +
    tlv('26', account) +
    tlv('52', '0000') +
    tlv('53', '986') +
    (amount && amount > 0 ? tlv('54', amount.toFixed(2)) : '') +
    tlv('58', 'BR') +
    tlv('59', clean(name, 25)) +
    tlv('60', clean(city, 15)) +
    tlv('62', tlv('05', txid)) +
    '6304';
  return body + crc16(body);
};
