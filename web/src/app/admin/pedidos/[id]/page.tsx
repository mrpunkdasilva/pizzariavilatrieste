'use client';

import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, CheckCircle2, MapPin, Printer, User, Wallet } from 'lucide-react';
import { ORDER_STATUS_LABELS, SITE_CONFIG, formatBRL } from '@/lib/seed-data';
import type { OrderRecord, OrderStatus, StoreSettings } from '@/lib/types';
import { PixQrCard } from '@/components/PixQrCard';

const ADMIN_PIN_STORAGE = 'vilatrieste_admin_pin';

function printReceipt(order: OrderRecord) {
  const win = window.open('', '_blank', 'width=380,height=640');
  if (!win) return;
  const itemsHtml = order.items
    .map((entry) => {
      const name = entry.secondFlavorName
        ? `1/2 ${entry.name} + 1/2 ${entry.secondFlavorName}`
        : entry.name;
      const details = [
        entry.sizeLabel,
        entry.crustLabel,
        entry.extras.length > 0 ? `Extras: ${entry.extras.map((e) => e.label).join(', ')}` : '',
        entry.notes ? `Obs: ${entry.notes}` : '',
      ]
        .filter(Boolean)
        .join(' | ');
      return `<div style="margin-bottom:8px;padding-bottom:6px;border-bottom:1px dashed #999;">
        <div><strong>${entry.qty}x ${name}</strong> — ${formatBRL(entry.unitPrice * entry.qty)}</div>
        ${details ? `<div style="font-size:12px;">${details}</div>` : ''}
      </div>`;
    })
    .join('');

  win.document.write(`<!doctype html><html lang="pt-BR"><head><meta charset="UTF-8" />
    <title>Comanda ${order.code}</title>
    <style>body{font-family:monospace;width:300px;margin:12px auto;color:#111;font-size:13px;}h1{font-size:16px;margin:0 0 4px;text-align:center;}.meta{font-size:12px;margin-bottom:10px;border-bottom:1px solid #111;padding-bottom:8px;}.tot{border-top:1px solid #111;padding-top:8px;margin-top:8px;}</style>
    </head><body><h1>${SITE_CONFIG.brandName}</h1>
    <div class="meta"><div><strong>COMANDA ${order.code}</strong></div>
    <div>Data: ${new Date(order.createdAt).toLocaleString('pt-BR')}</div>
    <div>Cliente: ${order.customerName}</div>
    ${order.customerPhone ? `<div>Tel: ${order.customerPhone}</div>` : ''}
    <div>Modalidade: ${order.fulfillment} (${order.neighborhoodName})</div>
    <div>Endereço: ${order.address}</div></div>
    ${itemsHtml}
    ${order.notes ? `<div style="margin:8px 0;"><strong>OBS:</strong> ${order.notes}</div>` : ''}
    <div class="tot"><div>Subtotal: ${formatBRL(order.subtotal)}</div>
    <div>Taxa: ${formatBRL(order.deliveryFee)}</div>
    <div style="font-size:15px;"><strong>TOTAL: ${formatBRL(order.total)}</strong></div>
    <div>Pagamento: ${order.paymentMethod}${order.changeFor ? ` (Troco p/ ${order.changeFor})` : ''}</div></div>
    <script>window.print();</script></body></html>`);
  win.document.close();
}

export default function OrderDetailsPage() {
  const params = useParams<{ id: string }>();
  const orderId = params?.id ?? '';

  const [pin, setPin] = useState('');
  const [isAuthed, setIsAuthed] = useState(false);
  const [order, setOrder] = useState<OrderRecord | null>(null);
  const [settings, setSettings] = useState<StoreSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  const loadOrder = useCallback(
    async (adminPin: string) => {
      setLoading(true);
      try {
        const [orderRes, settingsRes] = await Promise.all([
          fetch(`/api/orders/${encodeURIComponent(orderId)}`, {
            headers: { 'x-admin-pin': adminPin },
          }),
          fetch('/api/settings'),
        ]);

        if (orderRes.status === 401) {
          setIsAuthed(false);
          setError('PIN administrativo necessário para visualizar este pedido.');
          return;
        }
        if (!orderRes.ok) {
          setIsAuthed(true);
          setError('Pedido não encontrado.');
          return;
        }

        const orderData = (await orderRes.json()) as { order: OrderRecord };
        const settingsData = (await settingsRes.json()) as { settings: StoreSettings };
        setOrder(orderData.order);
        setSettings(settingsData.settings ?? null);
        setIsAuthed(true);
        setError('');
      } catch {
        setError('Erro ao carregar detalhes do pedido.');
      } finally {
        setLoading(false);
      }
    },
    [orderId],
  );

  useEffect(() => {
    const saved =
      window.localStorage.getItem(ADMIN_PIN_STORAGE) ||
      window.sessionStorage.getItem(ADMIN_PIN_STORAGE);
    if (saved) {
      setPin(saved);
      void loadOrder(saved);
    } else {
      setLoading(false);
    }
  }, [loadOrder]);

  const handleStatusChange = async (nextStatus: OrderStatus) => {
    if (!order) return;
    const res = await fetch(`/api/orders/${order.id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-pin': pin,
      },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      const data = (await res.json()) as { order: OrderRecord };
      setOrder(data.order);
      setFeedback(`Status atualizado para ${ORDER_STATUS_LABELS[nextStatus]}.`);
      window.setTimeout(() => setFeedback(''), 3000);
    }
  };

  if (!isAuthed && !loading) {
    return (
      <div
        style={{
          minHeight: '100dvh',
          display: 'grid',
          placeItems: 'center',
          padding: '1rem',
          background: 'var(--bg)',
        }}
      >
        <div className="hero-card" style={{ width: '100%', maxWidth: '420px' }}>
          <h1 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>Detalhes do Pedido</h1>
          <p className="item-desc" style={{ marginBottom: '1rem' }}>
            {error || 'Informe o PIN administrativo para acessar este pedido.'}
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              window.sessionStorage.setItem(ADMIN_PIN_STORAGE, pin);
              void loadOrder(pin);
            }}
            style={{ display: 'grid', gap: '0.85rem' }}
          >
            <div className="field-group">
              <label htmlFor="detail-pin">PIN Administrativo</label>
              <input
                id="detail-pin"
                type="password"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-primary">
              Visualizar pedido
            </button>
            <Link href="/admin" className="btn btn-outline">
              Voltar ao Painel
            </Link>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100dvh', background: 'var(--bg)' }}>
      <header className="site-header">
        <div className="container header-inner">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <Link href="/admin" className="btn btn-outline" style={{ padding: '0.45rem 0.9rem' }}>
              <ArrowLeft size={16} aria-hidden="true" />
              Voltar ao Painel
            </Link>
            <div>
              <strong style={{ display: 'block', fontSize: '0.96rem' }}>
                {order ? `Pedido ${order.code}` : 'Detalhes do Pedido'}
              </strong>
              <small style={{ color: 'var(--ink-muted)' }}>{SITE_CONFIG.brandName}</small>
            </div>
          </div>

          {order && (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => printReceipt(order)}
            >
              <Printer size={16} aria-hidden="true" />
              Imprimir Comanda
            </button>
          )}
        </div>
      </header>

      <main id="main-content" className="section" style={{ paddingBlock: '2rem' }}>
        <div className="container" style={{ display: 'grid', gap: '1.25rem' }}>
          {loading ? (
            <p className="item-desc">Carregando pedido...</p>
          ) : error || !order ? (
            <div className="hero-card">
              <h2>{error || 'Pedido não encontrado'}</h2>
              <Link href="/admin" className="btn btn-outline" style={{ marginTop: '1rem' }}>
                Voltar para lista de pedidos
              </Link>
            </div>
          ) : (
            <>
              {feedback && (
                <div
                  role="status"
                  className="badge"
                  style={{
                    background: 'var(--herb-soft)',
                    color: 'var(--herb-dark)',
                    padding: '0.6rem 1rem',
                    justifySelf: 'start',
                  }}
                >
                  <CheckCircle2 size={16} aria-hidden="true" />
                  {feedback}
                </div>
              )}

              <div className="hero-card" style={{ display: 'grid', gap: '1rem' }}>
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '0.75rem',
                  }}
                >
                  <div>
                    <p className="section-eyebrow">
                      Registrado em {new Date(order.createdAt).toLocaleString('pt-BR')}
                    </p>
                    <h1 style={{ fontSize: '1.8rem' }}>
                      {order.code} · {order.customerName}
                    </h1>
                  </div>
                  <span className="status-badge" data-status={order.status} style={{ fontSize: '0.9rem', padding: '0.4rem 0.9rem' }}>
                    {ORDER_STATUS_LABELS[order.status]}
                  </span>
                </div>

                <div className="filter-tabs" role="group" aria-label="Alterar status do pedido">
                  {(Object.keys(ORDER_STATUS_LABELS) as OrderStatus[]).map((st) => (
                    <button
                      key={st}
                      type="button"
                      className={`tab-btn ${order.status === st ? 'is-active' : ''}`}
                      onClick={() => void handleStatusChange(st)}
                    >
                      {ORDER_STATUS_LABELS[st]}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pdv-layout">
                <section className="hero-card" style={{ display: 'grid', gap: '1rem' }}>
                  <h2 style={{ fontSize: '1.3rem' }}>
                    Itens do Pedido ({order.items.reduce((s, i) => s + i.qty, 0)})
                  </h2>

                  <ul
                    style={{
                      listStyle: 'none',
                      padding: 0,
                      margin: 0,
                      display: 'grid',
                      gap: '0.85rem',
                    }}
                  >
                    {order.items.map((entry) => (
                      <li
                        key={entry.cartKey}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'flex-start',
                          gap: '1rem',
                          paddingBottom: '0.85rem',
                          borderBottom: '1px dashed var(--border)',
                        }}
                      >
                        <div style={{ display: 'grid', gap: '0.25rem' }}>
                          <strong style={{ fontSize: '1rem' }}>
                            {entry.qty}x{' '}
                            {entry.secondFlavorName
                              ? `1/2 ${entry.name} + 1/2 ${entry.secondFlavorName}`
                              : entry.name}
                          </strong>
                          {entry.sizeLabel && (
                            <span className="item-desc">Tamanho: {entry.sizeLabel}</span>
                          )}
                          {entry.crustLabel && (
                            <span className="item-desc">Borda: {entry.crustLabel}</span>
                          )}
                          {entry.extras.length > 0 && (
                            <span className="item-desc">
                              Adicionais: {entry.extras.map((e) => e.label).join(', ')}
                            </span>
                          )}
                          {entry.notes && (
                            <p className="kds-note">Obs. do item: {entry.notes}</p>
                          )}
                        </div>
                        <strong style={{ color: 'var(--accent)', whiteSpace: 'nowrap' }}>
                          {formatBRL(entry.unitPrice * entry.qty)}
                        </strong>
                      </li>
                    ))}
                  </ul>

                  {order.notes && <p className="kds-note">Observação geral: {order.notes}</p>}
                </section>

                <aside style={{ display: 'grid', gap: '1rem' }}>
                  <div className="hero-card" style={{ display: 'grid', gap: '0.75rem' }}>
                    <h2 style={{ fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                      <User size={18} aria-hidden="true" />
                      Cliente e Entrega
                    </h2>
                    <p className="item-desc">
                      <strong>Cliente:</strong> {order.customerName}
                    </p>
                    {order.customerPhone && (
                      <p className="item-desc">
                        <strong>WhatsApp / Tel:</strong> {order.customerPhone}
                      </p>
                    )}
                    <p className="item-desc" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      <MapPin size={15} aria-hidden="true" />
                      <span>
                        <strong>{order.fulfillment}:</strong> {order.neighborhoodName} ·{' '}
                        {order.address}
                      </span>
                    </p>
                  </div>

                  <div className="hero-card" style={{ display: 'grid', gap: '0.6rem' }}>
                    <h2 style={{ fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                      <Wallet size={18} aria-hidden="true" />
                      Pagamento e Totais
                    </h2>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>Subtotal</span>
                      <span>{formatBRL(order.subtotal)}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>Taxa de entrega</span>
                      <span>{formatBRL(order.deliveryFee)}</span>
                    </div>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontSize: '1.15rem',
                        fontWeight: 700,
                        borderTop: '1px solid var(--border)',
                        paddingTop: '0.5rem',
                      }}
                    >
                      <span>Total</span>
                      <span style={{ color: 'var(--accent)' }}>{formatBRL(order.total)}</span>
                    </div>
                    <p className="item-desc">
                      <strong>Forma:</strong> {order.paymentMethod}
                      {order.changeFor ? ` (Troco para ${order.changeFor})` : ''}
                    </p>
                  </div>

                  {order.paymentMethod === 'Pix' && settings?.pixKey && (
                    <PixQrCard
                      pixKey={settings.pixKey}
                      merchantName={settings.pixMerchantName}
                      amount={order.total}
                      orderCode={order.code}
                    />
                  )}
                </aside>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
