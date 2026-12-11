'use client';

import { useEffect, useRef, useState } from 'react';
import { SITE_CONFIG, formatBRL } from '@/lib/seed-data';
import { getStoreStatus } from '@/lib/store-hours';
import type { CartItem, FulfillmentType, OrderRecord, StoreSettings } from '@/lib/types';
import { PixQrCard } from './PixQrCard';

export interface CustomerProfile {
  name: string;
  phone: string;
  fulfillment?: FulfillmentType;
  neighborhoodId?: string;
  address?: string;
}

interface Props {
  isOpen: boolean;
  items: CartItem[];
  settings: StoreSettings;
  customerProfile?: CustomerProfile | null;
  onSaveProfile?: (profile: CustomerProfile) => void;
  onClose: () => void;
  onUpdateQty: (cartKey: string, delta: number) => void;
  onClearCart: () => void;
  onOrderCreated?: (code: string) => void;
}

export function CartDrawer({
  isOpen,
  items,
  settings,
  customerProfile,
  onSaveProfile,
  onClose,
  onUpdateQty,
  onClearCart,
  onOrderCreated,
}: Props) {
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const addressRef = useRef<HTMLInputElement | null>(null);

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [fulfillment, setFulfillment] = useState<FulfillmentType>('Entrega');
  const [neighborhoodId, setNeighborhoodId] = useState(
    settings.neighborhoods[0]?.id ?? 'vila-nova-trieste',
  );
  const [address, setAddress] = useState('');
  const [addressError, setAddressError] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Pix');
  const [changeFor, setChangeFor] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<{
    order: OrderRecord;
    whatsappMessage: string;
    whatsappUrl: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!customerProfile) return;
    if (customerProfile.name) setCustomerName(customerProfile.name);
    if (customerProfile.phone) setCustomerPhone(customerProfile.phone);
    if (customerProfile.fulfillment) setFulfillment(customerProfile.fulfillment);
    if (customerProfile.neighborhoodId) setNeighborhoodId(customerProfile.neighborhoodId);
    if (customerProfile.address) setAddress(customerProfile.address);
  }, [customerProfile]);

  useEffect(() => {
    if (!isOpen) return;
    closeBtnRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const storeStatus = getStoreStatus(settings.manualMode);
  const neighborhood =
    settings.neighborhoods.find((n) => n.id === neighborhoodId) ?? settings.neighborhoods[0];
  const deliveryFee = fulfillment === 'Entrega' ? (neighborhood?.fee ?? 0) : 0;
  const subtotal = items.reduce((acc, item) => acc + item.unitPrice * item.qty, 0);
  const total = Math.round((subtotal + deliveryFee) * 100) / 100;

  const buildWhatsappText = (order: OrderRecord) => {
    const lines = [
      `Olá! Gostaria de fazer o pedido *${order.code}* na *${SITE_CONFIG.brandName}*:`,
      '',
      ...order.items.map((entry) => {
        const flavor = entry.secondFlavorName
          ? `1/2 ${entry.name} + 1/2 ${entry.secondFlavorName}`
          : entry.name;
        const sizePart = entry.sizeLabel ? ` [${entry.sizeLabel}]` : '';
        const crustPart = entry.crustLabel ? ` · ${entry.crustLabel}` : '';
        const extrasPart =
          entry.extras.length > 0
            ? ` · Extras: ${entry.extras.map((e) => e.label).join(', ')}`
            : '';
        const notePart = entry.notes ? ` (Obs: ${entry.notes})` : '';
        return `• ${entry.qty}x ${flavor}${sizePart}${crustPart}${extrasPart}${notePart} — ${formatBRL(
          entry.unitPrice * entry.qty,
        )}`;
      }),
      '',
      `*Cliente:* ${order.customerName}`,
      `*Modalidade:* ${order.fulfillment}`,
      order.fulfillment === 'Entrega'
        ? `*Bairro:* ${order.neighborhoodName} (Taxa ${formatBRL(order.deliveryFee)})`
        : `*Retirada:* ${SITE_CONFIG.address}`,
      order.fulfillment === 'Entrega' ? `*Endereço:* ${order.address}` : '',
      `*Pagamento:* ${order.paymentMethod}${order.changeFor ? ` (Troco para ${order.changeFor})` : ''}`,
      order.notes ? `*Observações:* ${order.notes}` : '',
      `*Total:* ${formatBRL(order.total)}`,
    ];
    return lines.filter(Boolean).join('\n');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;

    if (!storeStatus.isOpen) {
      setSubmitError(settings.closedMessage);
      return;
    }

    if (fulfillment === 'Entrega' && !address.trim()) {
      setAddressError('Informe a rua e o número para entrega em Jarinu.');
      addressRef.current?.focus();
      return;
    }

    setAddressError('');
    setSubmitError('');
    setSubmitting(true);

    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName,
          customerPhone,
          fulfillment,
          neighborhoodId,
          address,
          paymentMethod,
          changeFor,
          notes,
          items,
        }),
      });

      const data = (await response.json()) as { order?: OrderRecord; error?: string };
      if (!response.ok || !data.order) {
        setSubmitError(data.error || 'Não foi possível registrar o pedido.');
        setSubmitting(false);
        return;
      }

      const whatsappMessage = buildWhatsappText(data.order);
      const whatsappUrl = `https://wa.me/${settings.whatsappDigits}?text=${encodeURIComponent(
        whatsappMessage,
      )}`;

      setConfirmedOrder({ order: data.order, whatsappMessage, whatsappUrl });
      onSaveProfile?.({
        name: customerName.trim() || 'Cliente',
        phone: customerPhone.trim(),
        fulfillment,
        neighborhoodId,
        address: address.trim(),
      });
      onOrderCreated?.(data.order.code);
      onClearCart();
      window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
    } catch {
      setSubmitError('Falha de conexão ao enviar pedido. Tente novamente.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="drawer-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside
        className="drawer-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-drawer-title"
      >
        <div className="modal-header">
          <div>
            <p className="section-eyebrow">Seu pedido</p>
            <h2 id="cart-drawer-title">Sacola &amp; Checkout</h2>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            className="icon-close"
            aria-label="Fechar sacola"
            onClick={() => {
              setConfirmedOrder(null);
              onClose();
            }}
          >
            ×
          </button>
        </div>

        {confirmedOrder ? (
          <div style={{ display: 'grid', gap: '1rem' }} role="status">
            <div className="benefit-card" style={{ borderColor: 'var(--herb)' }}>
              <p className="section-eyebrow" style={{ color: 'var(--herb-dark)' }}>
                Pedido registrado
              </p>
              <h3>Código {confirmedOrder.order.code}</h3>
              <p className="item-desc" style={{ marginTop: '0.4rem' }}>
                Guarde este código para acompanhar o preparo na loja ou envie o resumo pelo
                WhatsApp abaixo.
              </p>
            </div>

            {confirmedOrder.order.paymentMethod === 'Pix' && settings.pixKey && (
              <PixQrCard
                pixKey={settings.pixKey}
                merchantName={settings.pixMerchantName}
                amount={confirmedOrder.order.total}
                orderCode={confirmedOrder.order.code}
              />
            )}

            <a
              href={confirmedOrder.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-whatsapp"
            >
              Abrir pedido no WhatsApp
            </a>

            <button
              type="button"
              className="btn btn-outline"
              onClick={async () => {
                await navigator.clipboard.writeText(confirmedOrder.whatsappMessage);
                setCopied(true);
                window.setTimeout(() => setCopied(false), 1800);
              }}
            >
              {copied ? 'Resumo copiado!' : 'Copiar resumo do pedido'}
            </button>

            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                setConfirmedOrder(null);
                onClose();
              }}
            >
              Voltar ao cardápio
            </button>
          </div>
        ) : items.length === 0 ? (
          <p className="item-desc">
            Sua sacola está vazia. Escolha uma pizza ou bebida no cardápio para começar.
          </p>
        ) : (
          <>
            {!storeStatus.isOpen && (
              <p className="kds-note" role="alert">
                {settings.closedMessage}
              </p>
            )}

            <ul
              style={{
                listStyle: 'none',
                padding: 0,
                margin: 0,
                display: 'grid',
                gap: '0.85rem',
              }}
            >
              {items.map((entry) => (
                <li
                  key={entry.cartKey}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    gap: '0.75rem',
                    paddingBottom: '0.75rem',
                    borderBottom: '1px dashed var(--border)',
                  }}
                >
                  <div style={{ display: 'grid', gap: '0.2rem', fontSize: '0.88rem' }}>
                    <strong>
                      {entry.secondFlavorName
                        ? `1/2 ${entry.name} + 1/2 ${entry.secondFlavorName}`
                        : entry.name}
                    </strong>
                    {entry.sizeLabel && (
                      <span style={{ color: 'var(--ink-muted)' }}>{entry.sizeLabel}</span>
                    )}
                    {entry.crustLabel && (
                      <span style={{ color: 'var(--ink-muted)' }}>{entry.crustLabel}</span>
                    )}
                    {entry.extras.length > 0 && (
                      <span style={{ color: 'var(--ink-muted)' }}>
                        Extras: {entry.extras.map((e) => e.label).join(', ')}
                      </span>
                    )}
                    {entry.notes && (
                      <span style={{ color: 'var(--ink-muted)' }}>Obs: {entry.notes}</span>
                    )}
                    <strong style={{ color: 'var(--accent)' }}>
                      {formatBRL(entry.unitPrice * entry.qty)}
                    </strong>
                  </div>

                  <div className="qty-controls">
                    <button
                      type="button"
                      className="qty-btn"
                      aria-label={`Diminuir quantidade de ${entry.name}`}
                      onClick={() => onUpdateQty(entry.cartKey, -1)}
                    >
                      -
                    </button>
                    <span>{entry.qty}</span>
                    <button
                      type="button"
                      className="qty-btn"
                      aria-label={`Aumentar quantidade de ${entry.name}`}
                      onClick={() => onUpdateQty(entry.cartKey, 1)}
                    >
                      +
                    </button>
                  </div>
                </li>
              ))}
            </ul>

            <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '0.85rem' }} noValidate>
              <div className="field-group">
                <label htmlFor="cart-customer-name">Seu nome</label>
                <input
                  id="cart-customer-name"
                  type="text"
                  placeholder="Como podemos te chamar?"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                />
              </div>

              <div className="field-group">
                <label htmlFor="cart-customer-phone">WhatsApp / Telefone (opcional)</label>
                <input
                  id="cart-customer-phone"
                  type="tel"
                  placeholder={settings.phoneDisplay}
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                />
              </div>

              <fieldset className="option-fieldset">
                <legend>Modalidade</legend>
                <div className="option-grid">
                  <button
                    type="button"
                    className="choice-pill"
                    data-selected={fulfillment === 'Entrega' ? 'true' : 'false'}
                    aria-pressed={fulfillment === 'Entrega'}
                    onClick={() => setFulfillment('Entrega')}
                  >
                    <span>Entrega</span>
                  </button>
                  <button
                    type="button"
                    className="choice-pill"
                    data-selected={fulfillment === 'Retirada no balcão' ? 'true' : 'false'}
                    aria-pressed={fulfillment === 'Retirada no balcão'}
                    onClick={() => {
                      setFulfillment('Retirada no balcão');
                      setAddressError('');
                    }}
                  >
                    <span>Retirada (Grátis)</span>
                  </button>
                </div>
              </fieldset>

              {fulfillment === 'Entrega' && (
                <>
                  <div className="field-group">
                    <label htmlFor="cart-neighborhood">Bairro em Jarinu</label>
                    <select
                      id="cart-neighborhood"
                      value={neighborhoodId}
                      onChange={(e) => setNeighborhoodId(e.target.value)}
                    >
                      {settings.neighborhoods.map((n) => (
                        <option key={n.id} value={n.id}>
                          {n.name} — {formatBRL(n.fee)} ({n.estimate})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="field-group">
                    <label htmlFor="cart-address">Endereço completo</label>
                    <input
                      ref={addressRef}
                      id="cart-address"
                      type="text"
                      placeholder="Rua, número e complemento"
                      value={address}
                      aria-invalid={addressError ? 'true' : undefined}
                      aria-describedby={addressError ? 'cart-address-error' : undefined}
                      onChange={(e) => {
                        setAddress(e.target.value);
                        if (addressError) setAddressError('');
                      }}
                    />
                    {addressError && (
                      <p id="cart-address-error" className="field-error" role="alert">
                        {addressError}
                      </p>
                    )}
                  </div>
                </>
              )}

              <div className="field-group">
                <label htmlFor="cart-payment">Forma de pagamento</label>
                <select
                  id="cart-payment"
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                >
                  <option value="Pix">Pix</option>
                  <option value="Cartão na entrega">Cartão (crédito/débito)</option>
                  <option value="Dinheiro">Dinheiro</option>
                </select>
              </div>

              {paymentMethod === 'Dinheiro' && (
                <div className="field-group">
                  <label htmlFor="cart-change-for">Troco para quanto? (opcional)</label>
                  <input
                    id="cart-change-for"
                    type="text"
                    placeholder="Ex.: R$ 100,00"
                    value={changeFor}
                    onChange={(e) => setChangeFor(e.target.value)}
                  />
                </div>
              )}

              <div className="field-group">
                <label htmlFor="cart-notes">Observações gerais (opcional)</label>
                <textarea
                  id="cart-notes"
                  rows={2}
                  placeholder="Ex.: interfone, portão azul"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>

              <div
                style={{
                  borderTop: '1px solid var(--border)',
                  paddingTop: '0.75rem',
                  display: 'grid',
                  gap: '0.35rem',
                  fontSize: '0.92rem',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Subtotal</span>
                  <span>{formatBRL(subtotal)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>
                    Entrega ({fulfillment === 'Entrega' ? (neighborhood?.name ?? 'Jarinu') : 'Balcão'})
                  </span>
                  <span>{deliveryFee === 0 ? 'Grátis' : formatBRL(deliveryFee)}</span>
                </div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '1.08rem',
                    fontWeight: 700,
                    paddingTop: '0.35rem',
                  }}
                >
                  <span>Total</span>
                  <span style={{ color: 'var(--accent)' }}>{formatBRL(total)}</span>
                </div>
              </div>

              {submitError && (
                <p className="field-error" role="alert">
                  {submitError}
                </p>
              )}

              <button
                type="submit"
                className="btn btn-whatsapp"
                style={{ width: '100%' }}
                disabled={submitting || !storeStatus.isOpen}
              >
                {!storeStatus.isOpen
                  ? 'Loja fechada no momento'
                  : submitting
                    ? 'Registrando pedido...'
                    : 'Finalizar e enviar no WhatsApp'}
              </button>
            </form>
          </>
        )}
      </aside>
    </div>
  );
}
