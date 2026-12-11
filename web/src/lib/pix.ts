import QRCode from 'qrcode';

export interface PixPayloadInput {
  pixKey: string;
  merchantName: string;
  merchantCity: string;
  amount: number;
  txid?: string;
}

function isValidCpf(digits: string): boolean {
  if (digits.length !== 11 || /^(\d)\1{10}$/.test(digits)) return false;
  let sum = 0;
  for (let i = 0; i < 9; i += 1) sum += Number(digits[i]) * (10 - i);
  let check1 = (sum * 10) % 11;
  if (check1 === 10) check1 = 0;
  if (check1 !== Number(digits[9])) return false;

  sum = 0;
  for (let i = 0; i < 10; i += 1) sum += Number(digits[i]) * (11 - i);
  let check2 = (sum * 10) % 11;
  if (check2 === 10) check2 = 0;
  return check2 === Number(digits[10]);
}

/**
 * Normalizes a Pix key to BACEN BR Code format (e.g., +55 for phone, raw digits for CPF/CNPJ).
 */
export function normalizePixKey(rawKey: string): string {
  const trimmed = rawKey.trim();
  if (!trimmed) return '';
  if (trimmed.includes('@')) return trimmed.toLowerCase();
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(trimmed)) {
    return trimmed.toLowerCase();
  }
  if (trimmed.startsWith('+')) {
    return `+${trimmed.replace(/\D/g, '')}`;
  }

  const digits = trimmed.replace(/\D/g, '');
  if (digits.length === 14) return digits; // CNPJ
  if (digits.length === 11) {
    if (!trimmed.includes('(') && isValidCpf(digits)) {
      return digits; // CPF
    }
    return `+55${digits}`; // Brazilian mobile phone
  }
  if (digits.length === 10) return `+55${digits}`; // Brazilian landline
  return trimmed;
}

function normalizeAscii(value: string, maxLength: number): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9 .,-]/g, '')
    .trim()
    .toUpperCase()
    .slice(0, maxLength);
}

function formatEmvField(id: string, value: string): string {
  const len = value.length.toString().padStart(2, '0');
  return `${id}${len}${value}`;
}

function computeCrc16Ccitt(payload: string): string {
  let crc = 0xffff;
  for (let i = 0; i < payload.length; i += 1) {
    crc ^= payload.charCodeAt(i) << 8;
    for (let bit = 0; bit < 8; bit += 1) {
      if ((crc & 0x8000) !== 0) {
        crc = ((crc << 1) ^ 0x1021) & 0xffff;
      } else {
        crc = (crc << 1) & 0xffff;
      }
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

/**
 * Builds a BACEN-compliant static BR Code (EMVCo) Pix payload with exact amount and TXID.
 */
export function buildPixPayload({
  pixKey,
  merchantName,
  merchantCity,
  amount,
  txid = 'VT0000',
}: PixPayloadInput): string {
  const cleanKey = normalizePixKey(pixKey);
  const cleanName = normalizeAscii(merchantName || 'PIZZARIA VILA TRIESTE', 25) || 'LOJA';
  const cleanCity = normalizeAscii(merchantCity || 'JARINU', 15) || 'BRASIL';
  const cleanTxid =
    txid
      .replace(/[^a-zA-Z0-9]/g, '')
      .toUpperCase()
      .slice(0, 25) || '***';

  const merchantAccount =
    formatEmvField('00', 'br.gov.bcb.pix') + formatEmvField('01', cleanKey);

  const additionalData = formatEmvField('05', cleanTxid);

  const body = [
    formatEmvField('00', '01'),
    formatEmvField('26', merchantAccount),
    formatEmvField('52', '0000'),
    formatEmvField('53', '986'),
    amount > 0 ? formatEmvField('54', amount.toFixed(2)) : '',
    formatEmvField('58', 'BR'),
    formatEmvField('59', cleanName),
    formatEmvField('60', cleanCity),
    formatEmvField('62', additionalData),
    '6304',
  ].join('');

  return `${body}${computeCrc16Ccitt(body)}`;
}

export async function generatePixQrDataUrl(payload: string): Promise<string> {
  return QRCode.toDataURL(payload, {
    width: 240,
    margin: 2,
    errorCorrectionLevel: 'M',
    color: {
      dark: '#1c1917',
      light: '#ffffff',
    },
  });
}
