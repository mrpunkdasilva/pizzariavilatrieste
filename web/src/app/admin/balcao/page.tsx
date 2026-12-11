'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, CheckCircle2, Plus, Printer, Search, Trash2 } from 'lucide-react';
import { CATEGORY_LABELS, SITE_CONFIG, formatBRL } from '@/lib/seed-data';
import type {
  CartItem,
  FulfillmentType,
  MenuCategory,
  MenuItem,
  OrderRecord,
  StoreSettings,
} from '@/lib/types';
import { NativeDialog } from '@/components/NativeDialog';
import { PixQrCard } from '@/components/PixQrCard';
import { PizzaConfiguratorModal } from '@/components/PizzaConfiguratorModal';
import { StoreStatusBadge } from '@/components/StoreStatusBadge';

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

export default function BalcaoPdvPage() {
  const [pin, setPin] = useState('');
  const [isAuthed, setIsAuthed] = useState(false);
  const [authError, setAuthError] = useState('');
  const [loading, setLoading] = useState(false);

  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [settings, setSettings] = useState<StoreSettings | null>(null);
  const [category, setCategory] = useState<'all' | MenuCategory>('all');
  const [search, setSearch] = useState('');
  const [configuringItem, setConfiguringItem] = useState<MenuItem | null>(null);

  const [ticketItems, setTicketItems] = useState<CartItem[]>([]);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [fulfillment, setFulfillment] = useState<FulfillmentType>('Retirada no balcão');
  const [neighborhoodId, setNeighborhoodId] = useState('vila-nova-trieste');
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Pix');
  const [changeFor, setChangeFor] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [alertMessage, setAlertMessage] = useState('');
  const [lastOrder, setLastOrder] = useState<OrderRecord | null>(null);
  const [showLastOrderPix, setShowLastOrderPix] = useState(false);

  const loadPdvData = useCallback(async (adminPin: string) => {
    setLoading(true);
    try {
      const [ordersRes, menuRes, settingsRes] = await Promise.all([
        fetch('/api/orders', { headers: { 'x-admin-pin': adminPin } }),
        fetch('/api/menu'),
        fetch('/api/settings'),
      ]);

      if (ordersRes.status === 401) {
        setIsAuthed(false);
        setAuthError('PIN administrativo inválido.');
        return false;
      }

      const menuData = (await menuRes.json()) as { items: MenuItem[] };
      const settingsData = (await settingsRes.json()) as { settings: StoreSettings };
      setMenuItems(menuData.items ?? []);
      if (settingsData.settings) {
        setSettings(settingsData.settings);
        setNeighborhoodId(settingsData.settings.neighborhoods[0]?.id ?? 'vila-nova-trieste');
      }
      setIsAuthed(true);
      setAuthError('');
      return true;
    } catch {
      setAuthError('Erro ao carregar PDV.');
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const saved =
      window.localStorage.getItem(ADMIN_PIN_STORAGE) ||
      window.sessionStorage.getItem(ADMIN_PIN_STORAGE);
    if (saved) {
      setPin(saved);
      void loadPdvData(saved);
    }
  }, [loadPdvData]);

  const availableItems = useMemo(() => menuItems.filter((i) => i.available), [menuItems]);
  const availablePizzas = useMemo(
    () => availableItems.filter((i) => i.category !== 'bebidas'),
    [availableItems],
  );

  const filteredCatalog = useMemo(() => {
    const q = search.trim().toLowerCase();
    return availableItems.filter((item) => {
      const matchCat = category === 'all' || item.category === category;
      const matchText = !q || `${item.name} ${item.description}`.toLowerCase().includes(q);
      return matchCat && matchText;
    });
  }, [availableItems, category, search]);

  const addEntryToTicket = (entry: CartItem) => {
    setTicketItems((prev) => {
      const existing = prev.find((e) => e.cartKey === entry.cartKey);
      if (existing) {
        return prev.map((e) =>
          e.cartKey === entry.cartKey ? { ...e, qty: e.qty + entry.qty } : e,
        );
      }
      return [...prev, entry];
    });
  };

  const handleCardClick = (item: MenuItem) => {
    if (item.category === 'bebidas') {
      addEntryToTicket({
        cartKey: `${item.id}|drink`,
        itemId: item.id,
        name: item.name,
        category: item.category,
        extras: [],
        unitPrice: item.price,
        qty: 1,
      });
      return;
    }
    setConfiguringItem(item);
  };

  const neighborhoods = settings?.neighborhoods ?? [];
  const neighborhood = neighborhoods.find((n) => n.id === neighborhoodId) ?? neighborhoods[0];
  const deliveryFee = fulfillment === 'Entrega' ? (neighborhood?.fee ?? 0) : 0;
  const subtotal = ticketItems.reduce((sum, i) => sum + i.unitPrice * i.qty, 0);
  const total = Math.round((subtotal + deliveryFee) * 100) / 100;

  const submitOrder = async (shouldPrint: boolean) => {
    if (ticketItems.length === 0) {
      setAlertMessage('Adicione pelo menos 1 item antes de lançar o pedido.');
      return;
    }
    if (fulfillment === 'Entrega' && !address.trim()) {
      setAlertMessage('Informe o endereço completo para pedidos de entrega.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: customerName.trim() || 'Cliente Balcão',
          customerPhone: customerPhone.trim(),
          fulfillment,
          neighborhoodId,
          address: fulfillment === 'Entrega' ? address.trim() : 'Av. Atibaia, 3380',
          paymentMethod,
          changeFor: paymentMethod === 'Dinheiro' ? changeFor.trim() : undefined,
          notes: notes.trim(),
          items: ticketItems,
        }),
      });

      const data = (await res.json()) as { order?: OrderRecord; error?: string };
      if (!res.ok || !data.order) {
        setAlertMessage(data.error || 'Não foi possível lançar o pedido.');
        return;
      }

      setLastOrder(data.order);
      setShowLastOrderPix(data.order.paymentMethod === 'Pix' && Boolean(settings?.pixKey));
      if (shouldPrint) {
        printReceipt(data.order);
      }
      setTicketItems([]);
      setCustomerName('');
      setCustomerPhone('');
      setAddress('');
      setChangeFor('');
      setNotes('');
    } catch {
      setAlertMessage('Falha de conexão ao registrar pedido.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!isAuthed) {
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
          <h1 style={{ fontSize: '1.6rem', marginBottom: '0.5rem' }}>PDV Balcão &amp; Telefone</h1>
          <p className="item-desc" style={{ marginBottom: '1rem' }}>
            Informe o PIN da loja para acessar o lançador de pedidos.
          </p>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const ok = await loadPdvData(pin);
              if (ok) window.sessionStorage.setItem(ADMIN_PIN_STORAGE, pin);
            }}
            style={{ display: 'grid', gap: '0.85rem' }}
          >
            <div className="field-group">
              <label htmlFor="pdv-pin">PIN Administrativo</label>
              <input
                id="pdv-pin"
                type="password"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
              />
              {authError && (
                <p className="field-error" role="alert">
                  {authError}
                </p>
              )}
            </div>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Entrando...' : 'Acessar PDV'}
            </button>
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
                PDV Balcão &amp; Telefone
              </strong>
              <small style={{ color: 'var(--ink-muted)' }}>{SITE_CONFIG.brandName}</small>
            </div>
          </div>

          <div className="header-actions">
            <StoreStatusBadge
              mode="short"
              manualMode={settings?.manualMode ?? 'auto'}
              className="store-pill"
            />
            <Link href="/" className="btn btn-outline" style={{ padding: '0.45rem 0.9rem' }}>
              Ver loja
            </Link>
          </div>
        </div>
      </header>

      <main id="main-content" className="section" style={{ paddingBlock: '1.75rem' }}>
        <div className="container">
          {lastOrder && (
            <div
              role="status"
              className="badge"
              style={{
                background: 'var(--herb-soft)',
                color: 'var(--herb-dark)',
                padding: '0.65rem 1rem',
                marginBottom: '1.25rem',
                display: 'inline-flex',
                gap: '0.6rem',
              }}
            >
              <CheckCircle2 size={16} aria-hidden="true" />
              <span>
                Pedido <strong>{lastOrder.code}</strong> lançado na cozinha!
              </span>
              <button
                type="button"
                className="btn btn-outline"
                style={{ minHeight: '32px', padding: '0.2rem 0.6rem', fontSize: '0.78rem' }}
                onClick={() => printReceipt(lastOrder)}
              >
                <Printer size={14} aria-hidden="true" />
                Imprimir
              </button>
              {lastOrder.paymentMethod === 'Pix' && settings?.pixKey && (
                <button
                  type="button"
                  className="btn btn-outline"
                  style={{ minHeight: '32px', padding: '0.2rem 0.6rem', fontSize: '0.78rem' }}
                  onClick={() => setShowLastOrderPix((v) => !v)}
                >
                  {showLastOrderPix ? 'Ocultar QR Pix' : 'Ver QR Pix'}
                </button>
              )}
            </div>
          )}

          {lastOrder && showLastOrderPix && settings?.pixKey && (
            <div style={{ maxWidth: '380px', marginBottom: '1.25rem' }}>
              <PixQrCard
                pixKey={settings.pixKey}
                merchantName={settings.pixMerchantName}
                amount={lastOrder.total}
                orderCode={lastOrder.code}
              />
            </div>
          )}

          <div className="pdv-layout">
            {/* Left: Ergonomic Catalog */}
            <section style={{ display: 'grid', gap: '1rem' }} aria-label="Catálogo rápido PDV">
              <div className="controls-bar" style={{ marginBottom: 0 }}>
                <div
                  className="search-wrap"
                  style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                >
                  <Search size={18} aria-hidden="true" style={{ color: 'var(--ink-muted)' }} />
                  <label htmlFor="pdv-catalog-search" className="sr-only">
                    Buscar sabor ou bebida
                  </label>
                  <input
                    id="pdv-catalog-search"
                    type="search"
                    placeholder="Buscar sabor ou bebida (ex.: calabresa, frango, coca)..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>

                <div className="filter-tabs" role="group" aria-label="Filtrar categoria">
                  <button
                    type="button"
                    className={`tab-btn ${category === 'all' ? 'is-active' : ''}`}
                    onClick={() => setCategory('all')}
                  >
                    Todos
                  </button>
                  {(Object.keys(CATEGORY_LABELS) as MenuCategory[]).map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      className={`tab-btn ${category === cat ? 'is-active' : ''}`}
                      onClick={() => setCategory(cat)}
                    >
                      {CATEGORY_LABELS[cat]}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pdv-catalog-grid">
                {filteredCatalog.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className="pdv-item-card"
                    onClick={() => handleCardClick(item)}
                  >
                    {item.image && (
                      <img
                        src={item.image.webp}
                        alt=""
                        width={240}
                        height={180}
                        style={{
                          width: '100%',
                          height: 'auto',
                          aspectRatio: '4 / 3',
                          objectFit: 'cover',
                          borderRadius: '8px',
                        }}
                      />
                    )}
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-start',
                        gap: '0.4rem',
                        width: '100%',
                      }}
                    >
                      <strong style={{ fontSize: '0.94rem' }}>{item.name}</strong>
                      <strong style={{ color: 'var(--accent)', whiteSpace: 'nowrap' }}>
                        {formatBRL(item.price)}
                      </strong>
                    </div>
                    <span className="item-desc" style={{ fontSize: '0.8rem' }}>
                      {item.category === 'bebidas'
                        ? '+ Toque para adicionar 1un'
                        : 'Toque para tamanho / meio a meio'}
                    </span>
                  </button>
                ))}
              </div>
            </section>

            {/* Right: Live Comanda / Ticket */}
            <aside className="pdv-ticket" aria-label="Comanda do pedido">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2 style={{ fontSize: '1.3rem' }}>Comanda Atual</h2>
                <span className="badge">
                  {ticketItems.reduce((s, i) => s + i.qty, 0)} item(ns)
                </span>
              </div>

              <div
                style={{
                  display: 'grid',
                  gap: '0.6rem',
                  maxHeight: '240px',
                  overflowY: 'auto',
                  paddingRight: '0.25rem',
                }}
              >
                {ticketItems.length === 0 ? (
                  <p className="item-desc">
                    Selecione pizzas ou bebidas ao lado para montar o pedido.
                  </p>
                ) : (
                  ticketItems.map((entry) => (
                    <div
                      key={entry.cartKey}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-start',
                        gap: '0.6rem',
                        paddingBottom: '0.6rem',
                        borderBottom: '1px dashed var(--border)',
                        fontSize: '0.86rem',
                      }}
                    >
                      <div style={{ flex: 1 }}>
                        <strong>
                          {entry.secondFlavorName
                            ? `1/2 ${entry.name} + 1/2 ${entry.secondFlavorName}`
                            : entry.name}
                        </strong>
                        <div className="item-desc">
                          {[
                            entry.sizeLabel,
                            entry.crustLabel,
                            entry.extras.length > 0
                              ? entry.extras.map((e) => e.label).join(', ')
                              : '',
                            entry.notes ? `Obs: ${entry.notes}` : '',
                          ]
                            .filter(Boolean)
                            .join(' · ')}
                        </div>
                        <strong style={{ color: 'var(--accent)' }}>
                          {formatBRL(entry.unitPrice * entry.qty)}
                        </strong>
                      </div>

                      <div className="qty-controls">
                        <button
                          type="button"
                          className="qty-btn"
                          aria-label={`Diminuir ${entry.name}`}
                          onClick={() =>
                            setTicketItems((prev) =>
                              prev
                                .map((i) =>
                                  i.cartKey === entry.cartKey ? { ...i, qty: i.qty - 1 } : i,
                                )
                                .filter((i) => i.qty > 0),
                            )
                          }
                        >
                          -
                        </button>
                        <strong>{entry.qty}</strong>
                        <button
                          type="button"
                          className="qty-btn"
                          aria-label={`Aumentar ${entry.name}`}
                          onClick={() =>
                            setTicketItems((prev) =>
                              prev.map((i) =>
                                i.cartKey === entry.cartKey ? { ...i, qty: i.qty + 1 } : i,
                              ),
                            )
                          }
                        >
                          <Plus size={14} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          className="btn btn-outline"
                          style={{ minHeight: '36px', padding: '0.2rem 0.45rem' }}
                          aria-label={`Remover ${entry.name}`}
                          onClick={() =>
                            setTicketItems((prev) => prev.filter((i) => i.cartKey !== entry.cartKey))
                          }
                        >
                          <Trash2 size={14} aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem' }}>
                <div className="field-group">
                  <label htmlFor="pdv-page-name">Cliente</label>
                  <input
                    id="pdv-page-name"
                    type="text"
                    placeholder="Nome (ex.: João)"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                  />
                </div>
                <div className="field-group">
                  <label htmlFor="pdv-page-phone">WhatsApp / Tel</label>
                  <input
                    id="pdv-page-phone"
                    type="tel"
                    placeholder="(11) 90000-0000"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                  />
                </div>
              </div>

              <div className="option-grid">
                <button
                  type="button"
                  className="choice-pill"
                  data-selected={fulfillment === 'Retirada no balcão' ? 'true' : 'false'}
                  onClick={() => setFulfillment('Retirada no balcão')}
                >
                  <span>Retirada no balcão</span>
                </button>
                <button
                  type="button"
                  className="choice-pill"
                  data-selected={fulfillment === 'Entrega' ? 'true' : 'false'}
                  onClick={() => setFulfillment('Entrega')}
                >
                  <span>Entrega</span>
                </button>
              </div>

              {fulfillment === 'Entrega' && (
                <div style={{ display: 'grid', gap: '0.65rem' }}>
                  <div className="field-group">
                    <label htmlFor="pdv-page-neigh">Bairro</label>
                    <select
                      id="pdv-page-neigh"
                      value={neighborhoodId}
                      onChange={(e) => setNeighborhoodId(e.target.value)}
                    >
                      {neighborhoods.map((n) => (
                        <option key={n.id} value={n.id}>
                          {n.name} — {formatBRL(n.fee)}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="field-group">
                    <label htmlFor="pdv-page-addr">Endereço completo</label>
                    <input
                      id="pdv-page-addr"
                      type="text"
                      placeholder="Rua, número e complemento"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                    />
                  </div>
                </div>
              )}

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem' }}>
                <div className="field-group">
                  <label htmlFor="pdv-page-pay">Pagamento</label>
                  <select
                    id="pdv-page-pay"
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  >
                    <option value="Pix">Pix</option>
                    <option value="Cartão na entrega">Cartão (crédito/débito)</option>
                    <option value="Dinheiro">Dinheiro</option>
                  </select>
                </div>

                {paymentMethod === 'Dinheiro' ? (
                  <div className="field-group">
                    <label htmlFor="pdv-page-change">Troco para</label>
                    <input
                      id="pdv-page-change"
                      type="text"
                      placeholder="Ex.: R$ 100,00"
                      value={changeFor}
                      onChange={(e) => setChangeFor(e.target.value)}
                    />
                  </div>
                ) : (
                  <div className="field-group">
                    <label htmlFor="pdv-page-notes">Obs. geral</label>
                    <input
                      id="pdv-page-notes"
                      type="text"
                      placeholder="Ex.: interfone"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                    />
                  </div>
                )}
              </div>

              <div
                style={{
                  borderTop: '1px solid var(--border)',
                  paddingTop: '0.75rem',
                  display: 'grid',
                  gap: '0.3rem',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem' }}>
                  <span>Subtotal</span>
                  <span>{formatBRL(subtotal)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem' }}>
                  <span>Entrega</span>
                  <span>{deliveryFee === 0 ? 'Grátis' : formatBRL(deliveryFee)}</span>
                </div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '1.15rem',
                    fontWeight: 700,
                  }}
                >
                  <span>Total</span>
                  <span style={{ color: 'var(--accent)' }}>{formatBRL(total)}</span>
                </div>
              </div>

              <div style={{ display: 'grid', gap: '0.5rem' }}>
                <button
                  type="button"
                  className="btn btn-whatsapp"
                  style={{ width: '100%' }}
                  disabled={submitting || ticketItems.length === 0}
                  onClick={() => void submitOrder(false)}
                >
                  {submitting ? 'Lançando...' : `Lançar na cozinha · ${formatBRL(total)}`}
                </button>
                <button
                  type="button"
                  className="btn btn-outline"
                  style={{ width: '100%' }}
                  disabled={submitting || ticketItems.length === 0}
                  onClick={() => void submitOrder(true)}
                >
                  <Printer size={16} aria-hidden="true" />
                  Lançar e imprimir comanda
                </button>
              </div>
            </aside>
          </div>
        </div>
      </main>

      <PizzaConfiguratorModal
        item={configuringItem}
        allPizzas={availablePizzas}
        onClose={() => setConfiguringItem(null)}
        onAddToCart={addEntryToTicket}
      />

      <NativeDialog
        open={Boolean(alertMessage)}
        title="Atenção"
        description={alertMessage}
        confirmLabel="Entendi"
        variant="alert"
        onConfirm={() => setAlertMessage('')}
      />
    </div>
  );
}
