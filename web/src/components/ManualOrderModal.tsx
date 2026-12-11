'use client';

import { useEffect, useMemo, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import {
  CATEGORY_LABELS,
  CRUST_OPTIONS,
  EXTRA_OPTIONS,
  PIZZA_SIZES,
  formatBRL,
} from '@/lib/seed-data';
import type {
  CartItem,
  ExtraOption,
  FulfillmentType,
  MenuCategory,
  MenuItem,
  NeighborhoodFee,
  OrderRecord,
  PizzaSizeId,
} from '@/lib/types';

interface Props {
  isOpen: boolean;
  menuItems: MenuItem[];
  neighborhoods: NeighborhoodFee[];
  onClose: () => void;
  onOrderCreated: (order: OrderRecord) => void;
  onError: (message: string) => void;
}

export function ManualOrderModal({
  isOpen,
  menuItems,
  neighborhoods,
  onClose,
  onOrderCreated,
  onError,
}: Props) {
  const [catFilter, setCatFilter] = useState<'all' | MenuCategory>('all');
  const [itemSearch, setItemSearch] = useState('');
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);

  // Item Builder State
  const [sizeId, setSizeId] = useState<PizzaSizeId>('grande');
  const [isHalfHalf, setIsHalfHalf] = useState(false);
  const [secondFlavorId, setSecondFlavorId] = useState('');
  const [crustId, setCrustId] = useState('tradicional');
  const [selectedExtras, setSelectedExtras] = useState<string[]>([]);
  const [itemNotes, setItemNotes] = useState('');
  const [itemQty, setItemQty] = useState(1);

  // Order Summary & Customer State
  const [draftItems, setDraftItems] = useState<CartItem[]>([]);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [fulfillment, setFulfillment] = useState<FulfillmentType>('Retirada no balcão');
  const [neighborhoodId, setNeighborhoodId] = useState(
    neighborhoods[0]?.id ?? 'vila-nova-trieste',
  );
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Pix');
  const [changeFor, setChangeFor] = useState('');
  const [orderNotes, setOrderNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const availableItems = useMemo(() => menuItems.filter((i) => i.available), [menuItems]);
  const availablePizzas = useMemo(
    () => availableItems.filter((i) => i.category !== 'bebidas'),
    [availableItems],
  );

  useEffect(() => {
    if (!isOpen) return;
    setCatFilter('all');
    setItemSearch('');
    setSelectedItem(availablePizzas[0] ?? availableItems[0] ?? null);
    setDraftItems([]);
    setCustomerName('');
    setCustomerPhone('');
    setFulfillment('Retirada no balcão');
    setNeighborhoodId(neighborhoods[0]?.id ?? 'vila-nova-trieste');
    setAddress('');
    setPaymentMethod('Pix');
    setChangeFor('');
    setOrderNotes('');

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, availableItems, availablePizzas, neighborhoods, onClose]);

  useEffect(() => {
    if (!selectedItem) return;
    setSizeId('grande');
    setIsHalfHalf(false);
    const other = availablePizzas.find((p) => p.id !== selectedItem.id);
    setSecondFlavorId(other?.id ?? selectedItem.id);
    setCrustId('tradicional');
    setSelectedExtras([]);
    setItemNotes('');
    setItemQty(1);
  }, [selectedItem, availablePizzas]);

  const filteredCatalog = useMemo(() => {
    const q = itemSearch.trim().toLowerCase();
    return availableItems.filter((item) => {
      const matchCat = catFilter === 'all' || item.category === catFilter;
      const matchText = !q || item.name.toLowerCase().includes(q);
      return matchCat && matchText;
    });
  }, [availableItems, catFilter, itemSearch]);

  if (!isOpen) return null;

  const isPizza = selectedItem ? selectedItem.category !== 'bebidas' : false;
  const sizeObj = PIZZA_SIZES.find((s) => s.id === sizeId) ?? PIZZA_SIZES[2];
  const crustObj = CRUST_OPTIONS.find((c) => c.id === crustId) ?? CRUST_OPTIONS[0];
  const secondPizza = availablePizzas.find((p) => p.id === secondFlavorId);
  const extrasList: ExtraOption[] = EXTRA_OPTIONS.filter((ex) => selectedExtras.includes(ex.id));

  const basePizzaPrice =
    selectedItem && isPizza && isHalfHalf && secondPizza
      ? Math.max(selectedItem.price, secondPizza.price)
      : (selectedItem?.price ?? 0);

  const unitPrice = selectedItem
    ? Math.round(
        ((isPizza ? basePizzaPrice * sizeObj.multiplier : selectedItem.price) +
          (isPizza ? crustObj.price + extrasList.reduce((s, e) => s + e.price, 0) : 0)) *
          100,
      ) / 100
    : 0;

  const neighborhood = neighborhoods.find((n) => n.id === neighborhoodId) ?? neighborhoods[0];
  const deliveryFee = fulfillment === 'Entrega' ? (neighborhood?.fee ?? 0) : 0;
  const subtotal = draftItems.reduce((sum, i) => sum + i.unitPrice * i.qty, 0);
  const total = Math.round((subtotal + deliveryFee) * 100) / 100;

  const handleAddConfiguredItem = () => {
    if (!selectedItem) return;
    const secondName = isPizza && isHalfHalf && secondPizza ? secondPizza.name : undefined;
    const extrasKey = extrasList
      .map((e) => e.id)
      .sort()
      .join(',');
    const cartKey = isPizza
      ? `${selectedItem.id}|${sizeId}|${secondName ? secondFlavorId : 'full'}|${crustId}|${extrasKey}|${itemNotes.trim()}`
      : `${selectedItem.id}|drink`;

    const newEntry: CartItem = {
      cartKey,
      itemId: selectedItem.id,
      name: selectedItem.name,
      category: selectedItem.category,
      sizeId: isPizza ? sizeId : undefined,
      sizeLabel: isPizza ? `${sizeObj.label} (${sizeObj.slices} fatias)` : undefined,
      secondFlavorId: isPizza && isHalfHalf ? secondFlavorId : undefined,
      secondFlavorName: secondName,
      crustId: isPizza ? crustId : undefined,
      crustLabel: isPizza && crustObj.price > 0 ? crustObj.label : undefined,
      extras: isPizza ? extrasList : [],
      notes: itemNotes.trim() || undefined,
      unitPrice,
      qty: itemQty,
    };

    setDraftItems((prev) => {
      const existing = prev.find((e) => e.cartKey === newEntry.cartKey);
      if (existing) {
        return prev.map((e) =>
          e.cartKey === newEntry.cartKey ? { ...e, qty: e.qty + newEntry.qty } : e,
        );
      }
      return [...prev, newEntry];
    });
    setItemNotes('');
    setItemQty(1);
  };

  const handleQuickAddDrink = (drink: MenuItem) => {
    const key = `${drink.id}|drink`;
    setDraftItems((prev) => {
      const existing = prev.find((e) => e.cartKey === key);
      if (existing) {
        return prev.map((e) => (e.cartKey === key ? { ...e, qty: e.qty + 1 } : e));
      }
      return [
        ...prev,
        {
          cartKey: key,
          itemId: drink.id,
          name: drink.name,
          category: drink.category,
          extras: [],
          unitPrice: drink.price,
          qty: 1,
        },
      ];
    });
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (draftItems.length === 0) {
      onError('Adicione pelo menos 1 item antes de lançar o pedido.');
      return;
    }
    if (fulfillment === 'Entrega' && !address.trim()) {
      onError('Informe o endereço para entrega.');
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
          notes: orderNotes.trim(),
          items: draftItems,
        }),
      });

      const data = (await res.json()) as { order?: OrderRecord; error?: string };
      if (!res.ok || !data.order) {
        onError(data.error || 'Não foi possível lançar o pedido.');
        return;
      }

      onOrderCreated(data.order);
      onClose();
    } catch {
      onError('Falha ao conectar com o servidor.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="modal-panel"
        style={{ maxWidth: '1040px', width: '100%' }}
        role="dialog"
        aria-modal="true"
        aria-labelledby="pdv-modal-title"
      >
        <div className="modal-header">
          <div>
            <p className="section-eyebrow">PDV Balcão &amp; Telefone</p>
            <h2 id="pdv-modal-title">Lançar novo pedido</h2>
          </div>
          <button
            type="button"
            className="icon-close"
            aria-label="Fechar janela"
            onClick={onClose}
          >
            ×
          </button>
        </div>

        <div
          style={{
            display: 'grid',
            gap: '1.25rem',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(340px, 100%), 1fr))',
            alignItems: 'start',
          }}
        >
          {/* Left Column: Fast Catalog & Pizza Configurator */}
          <div style={{ display: 'grid', gap: '0.85rem' }}>
            <div style={{ display: 'grid', gap: '0.5rem' }}>
              <label htmlFor="pdv-search" className="sr-only">
                Buscar item do cardápio
              </label>
              <input
                id="pdv-search"
                type="search"
                placeholder="Buscar sabor ou bebida (ex.: calabresa, coca)..."
                value={itemSearch}
                onChange={(e) => setItemSearch(e.target.value)}
                style={{
                  minHeight: '42px',
                  padding: '0.5rem 0.8rem',
                  borderRadius: '10px',
                  border: '1px solid var(--border)',
                  background: 'var(--bg)',
                }}
              />

              <div className="filter-tabs" role="group" aria-label="Categorias PDV">
                <button
                  type="button"
                  className={`tab-btn ${catFilter === 'all' ? 'is-active' : ''}`}
                  style={{ minHeight: '36px', padding: '0.35rem 0.75rem', fontSize: '0.8rem' }}
                  onClick={() => setCatFilter('all')}
                >
                  Todos
                </button>
                {(Object.keys(CATEGORY_LABELS) as MenuCategory[]).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    className={`tab-btn ${catFilter === cat ? 'is-active' : ''}`}
                    style={{ minHeight: '36px', padding: '0.35rem 0.75rem', fontSize: '0.8rem' }}
                    onClick={() => setCatFilter(cat)}
                  >
                    {CATEGORY_LABELS[cat]}
                  </button>
                ))}
              </div>
            </div>

            <div
              style={{
                display: 'grid',
                gap: '0.4rem',
                maxHeight: '190px',
                overflowY: 'auto',
                paddingRight: '0.25rem',
              }}
            >
              {filteredCatalog.map((item) => {
                const isSelected = selectedItem?.id === item.id;
                return (
                  <div
                    key={item.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '0.5rem',
                      padding: '0.45rem 0.65rem',
                      borderRadius: '10px',
                      border: `1px solid ${isSelected ? 'var(--accent)' : 'var(--border)'}`,
                      background: isSelected ? 'var(--accent-soft)' : 'var(--bg)',
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedItem(item)}
                      style={{
                        flex: 1,
                        textAlign: 'left',
                        background: 'transparent',
                        border: 'none',
                        cursor: 'pointer',
                        padding: 0,
                        display: 'flex',
                        justifyContent: 'space-between',
                        gap: '0.5rem',
                        fontSize: '0.86rem',
                      }}
                    >
                      <strong>{item.name}</strong>
                      <span style={{ color: 'var(--accent)', fontWeight: 700 }}>
                        {formatBRL(item.price)}
                      </span>
                    </button>

                    {item.category === 'bebidas' && (
                      <button
                        type="button"
                        className="btn btn-outline"
                        style={{ minHeight: '32px', padding: '0.2rem 0.55rem', fontSize: '0.78rem' }}
                        onClick={() => handleQuickAddDrink(item)}
                        aria-label={`Adicionar rápido ${item.name}`}
                      >
                        <Plus size={14} aria-hidden="true" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            {selectedItem && (
              <div
                style={{
                  border: '1px solid var(--border)',
                  borderRadius: '12px',
                  padding: '0.9rem',
                  background: 'var(--surface-alt)',
                  display: 'grid',
                  gap: '0.75rem',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong>Configurar: {selectedItem.name}</strong>
                  <strong style={{ color: 'var(--accent)' }}>
                    {formatBRL(unitPrice * itemQty)}
                  </strong>
                </div>

                {isPizza && (
                  <>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.4rem' }}>
                      {PIZZA_SIZES.map((s) => (
                        <button
                          key={s.id}
                          type="button"
                          className="choice-pill"
                          style={{ minHeight: '38px', padding: '0.35rem 0.5rem', fontSize: '0.8rem' }}
                          data-selected={sizeId === s.id ? 'true' : 'false'}
                          onClick={() => setSizeId(s.id)}
                        >
                          <span>{s.label}</span>
                        </button>
                      ))}
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.4rem' }}>
                      <button
                        type="button"
                        className="choice-pill"
                        style={{ minHeight: '38px', fontSize: '0.8rem' }}
                        data-selected={!isHalfHalf ? 'true' : 'false'}
                        onClick={() => setIsHalfHalf(false)}
                      >
                        <span>Inteira</span>
                      </button>
                      <button
                        type="button"
                        className="choice-pill"
                        style={{ minHeight: '38px', fontSize: '0.8rem' }}
                        data-selected={isHalfHalf ? 'true' : 'false'}
                        onClick={() => setIsHalfHalf(true)}
                      >
                        <span>Meio a Meio</span>
                      </button>
                    </div>

                    {isHalfHalf && (
                      <div className="field-group">
                        <label htmlFor="pdv-second-flavor">2º Sabor</label>
                        <select
                          id="pdv-second-flavor"
                          value={secondFlavorId}
                          onChange={(e) => setSecondFlavorId(e.target.value)}
                        >
                          {availablePizzas
                            .filter((p) => p.id !== selectedItem.id)
                            .map((p) => (
                              <option key={p.id} value={p.id}>
                                1/2 {p.name} ({formatBRL(p.price * sizeObj.multiplier)})
                              </option>
                            ))}
                        </select>
                      </div>
                    )}

                    <div className="field-group">
                      <label htmlFor="pdv-crust">Borda</label>
                      <select
                        id="pdv-crust"
                        value={crustId}
                        onChange={(e) => setCrustId(e.target.value)}
                      >
                        {CRUST_OPTIONS.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.label} {c.price > 0 ? `(+${formatBRL(c.price)})` : ''}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                      {EXTRA_OPTIONS.map((ex) => {
                        const active = selectedExtras.includes(ex.id);
                        return (
                          <button
                            key={ex.id}
                            type="button"
                            className="tab-btn"
                            style={{
                              minHeight: '34px',
                              padding: '0.25rem 0.65rem',
                              fontSize: '0.78rem',
                              background: active ? 'var(--accent)' : 'var(--surface)',
                              color: active ? '#fff' : 'var(--ink)',
                              borderColor: active ? 'var(--accent)' : 'var(--border)',
                            }}
                            onClick={() =>
                              setSelectedExtras((prev) =>
                                prev.includes(ex.id)
                                  ? prev.filter((i) => i !== ex.id)
                                  : [...prev, ex.id],
                              )
                            }
                          >
                            + {ex.label} ({formatBRL(ex.price)})
                          </button>
                        );
                      })}
                    </div>
                  </>
                )}

                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  <input
                    type="text"
                    placeholder="Obs. do item (ex.: sem cebola)"
                    value={itemNotes}
                    onChange={(e) => setItemNotes(e.target.value)}
                    style={{
                      flex: 1,
                      minHeight: '40px',
                      padding: '0.4rem 0.65rem',
                      borderRadius: '8px',
                      border: '1px solid var(--border)',
                      background: 'var(--surface)',
                    }}
                  />
                  <div className="qty-controls">
                    <button
                      type="button"
                      className="qty-btn"
                      onClick={() => setItemQty((q) => Math.max(1, q - 1))}
                    >
                      -
                    </button>
                    <strong>{itemQty}</strong>
                    <button
                      type="button"
                      className="qty-btn"
                      onClick={() => setItemQty((q) => q + 1)}
                    >
                      +
                    </button>
                  </div>
                </div>

                <button
                  type="button"
                  className="btn btn-primary"
                  style={{ width: '100%' }}
                  onClick={handleAddConfiguredItem}
                >
                  <Plus size={16} aria-hidden="true" />
                  Adicionar ao pedido · {formatBRL(unitPrice * itemQty)}
                </button>
              </div>
            )}
          </div>

          {/* Right Column: Order Cart + Customer + Checkout */}
          <form onSubmit={handleSubmitOrder} style={{ display: 'grid', gap: '0.85rem' }}>
            <div
              style={{
                border: '1px solid var(--border)',
                borderRadius: '12px',
                padding: '0.85rem',
                background: 'var(--bg)',
                display: 'grid',
                gap: '0.6rem',
                maxHeight: '210px',
                overflowY: 'auto',
              }}
            >
              <strong style={{ fontSize: '0.9rem' }}>
                Itens no pedido ({draftItems.reduce((s, i) => s + i.qty, 0)})
              </strong>
              {draftItems.length === 0 ? (
                <p className="item-desc">Nenhum item adicionado ainda. Escolha ao lado.</p>
              ) : (
                draftItems.map((entry) => (
                  <div
                    key={entry.cartKey}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '0.5rem',
                      paddingBottom: '0.5rem',
                      borderBottom: '1px dashed var(--border)',
                      fontSize: '0.84rem',
                    }}
                  >
                    <div>
                      <strong>
                        {entry.qty}x{' '}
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
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <strong>{formatBRL(entry.unitPrice * entry.qty)}</strong>
                      <button
                        type="button"
                        className="btn btn-outline"
                        style={{ minHeight: '32px', padding: '0.2rem 0.45rem' }}
                        aria-label={`Remover ${entry.name}`}
                        onClick={() =>
                          setDraftItems((prev) => prev.filter((i) => i.cartKey !== entry.cartKey))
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
                <label htmlFor="pdv-customer">Cliente</label>
                <input
                  id="pdv-customer"
                  type="text"
                  placeholder="Nome (ex.: João)"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                />
              </div>
              <div className="field-group">
                <label htmlFor="pdv-phone">Telefone / WhatsApp</label>
                <input
                  id="pdv-phone"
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
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem' }}>
                <div className="field-group">
                  <label htmlFor="pdv-neigh">Bairro</label>
                  <select
                    id="pdv-neigh"
                    value={neighborhoodId}
                    onChange={(e) => setNeighborhoodId(e.target.value)}
                  >
                    {neighborhoods.map((n) => (
                      <option key={n.id} value={n.id}>
                        {n.name} ({formatBRL(n.fee)})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="field-group">
                  <label htmlFor="pdv-addr">Endereço completo</label>
                  <input
                    id="pdv-addr"
                    type="text"
                    placeholder="Rua, número e comp."
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                  />
                </div>
              </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem' }}>
              <div className="field-group">
                <label htmlFor="pdv-payment">Pagamento</label>
                <select
                  id="pdv-payment"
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
                  <label htmlFor="pdv-change">Troco para</label>
                  <input
                    id="pdv-change"
                    type="text"
                    placeholder="Ex.: R$ 100,00"
                    value={changeFor}
                    onChange={(e) => setChangeFor(e.target.value)}
                  />
                </div>
              ) : (
                <div className="field-group">
                  <label htmlFor="pdv-notes">Observação geral</label>
                  <input
                    id="pdv-notes"
                    type="text"
                    placeholder="Ex.: entregar no portão"
                    value={orderNotes}
                    onChange={(e) => setOrderNotes(e.target.value)}
                  />
                </div>
              )}
            </div>

            <div
              style={{
                borderTop: '1px solid var(--border)',
                paddingTop: '0.65rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <div className="item-desc">
                Subtotal {formatBRL(subtotal)} · Entrega{' '}
                {deliveryFee === 0 ? 'Grátis' : formatBRL(deliveryFee)}
              </div>
              <strong style={{ fontSize: '1.15rem', color: 'var(--accent)' }}>
                Total: {formatBRL(total)}
              </strong>
            </div>

            <button
              type="submit"
              className="btn btn-whatsapp"
              style={{ width: '100%' }}
              disabled={submitting || draftItems.length === 0}
            >
              {submitting ? 'Lançando pedido...' : `Lançar na cozinha · ${formatBRL(total)}`}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
