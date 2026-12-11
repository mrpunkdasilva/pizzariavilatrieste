'use client';

import { useEffect, useState } from 'react';
import { Check, Copy, QrCode } from 'lucide-react';
import { buildPixPayload, generatePixQrDataUrl, normalizePixKey } from '@/lib/pix';
import { SITE_CONFIG, formatBRL } from '@/lib/seed-data';

interface Props {
  pixKey: string;
  merchantName: string;
  amount: number;
  orderCode: string;
}

export function PixQrCard({ pixKey, merchantName, amount, orderCode }: Props) {
  const [qrUrl, setQrUrl] = useState('');
  const [copied, setCopied] = useState(false);

  const normalizedKey = normalizePixKey(pixKey);
  const isPlaceholderKey =
    normalizedKey === '+5511900000000' || normalizedKey === '11900000000';

  const payload = buildPixPayload({
    pixKey,
    merchantName,
    merchantCity: SITE_CONFIG.city,
    amount,
    txid: orderCode,
  });

  useEffect(() => {
    let active = true;
    generatePixQrDataUrl(payload)
      .then((url) => {
        if (active) setQrUrl(url);
      })
      .catch(() => {
        if (active) setQrUrl('');
      });
    return () => {
      active = false;
    };
  }, [payload]);

  return (
    <div
      style={{
        border: '1px solid var(--border)',
        borderRadius: '12px',
        padding: '1rem',
        background: 'var(--bg)',
        display: 'grid',
        gap: '0.75rem',
        textAlign: 'center',
      }}
    >
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '0.45rem',
          fontWeight: 700,
          color: 'var(--ink)',
        }}
      >
        <QrCode size={18} aria-hidden="true" />
        <span>Pague via Pix · {formatBRL(amount)}</span>
      </div>

      {qrUrl && (
        <img
          src={qrUrl}
          alt={`QR Code Pix para pagamento do pedido ${orderCode}`}
          width={220}
          height={220}
          style={{
            margin: '0 auto',
            borderRadius: '10px',
            border: '1px solid var(--border)',
            background: '#ffffff',
            padding: '0.35rem',
          }}
        />
      )}

      <p className="item-desc" style={{ fontSize: '0.8rem' }}>
        Recebedor: <strong>{merchantName}</strong> · Chave: <code>{normalizedKey}</code>
      </p>

      {isPlaceholderKey && (
        <p className="kds-note" style={{ fontSize: '0.78rem', textAlign: 'left' }}>
          Chave de exemplo configurada. Para o app do banco aceitar o QR Code, cadastre uma chave
          Pix real em <strong>/admin → Configurações</strong>.
        </p>
      )}

      <button
        type="button"
        className="btn btn-outline"
        style={{ width: '100%' }}
        onClick={async () => {
          await navigator.clipboard.writeText(payload);
          setCopied(true);
          window.setTimeout(() => setCopied(false), 2000);
        }}
      >
        {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
        {copied ? 'Código Pix copiado!' : 'Copiar Pix Copia e Cola'}
      </button>
    </div>
  );
}
