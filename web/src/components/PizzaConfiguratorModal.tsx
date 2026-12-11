'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ChefHat,
  Circle,
  Columns2,
  MessageSquare,
  Pizza,
  Plus,
  Sparkles,
} from 'lucide-react';
import { CRUST_OPTIONS, EXTRA_OPTIONS, PIZZA_SIZES, formatBRL } from '@/lib/seed-data';
import type { CartItem, ExtraOption, MenuItem, PizzaSizeId } from '@/lib/types';

interface Props {
  item: MenuItem | null;
  allPizzas: MenuItem[];
  onClose: () => void;
  onAddToCart: (entry: CartItem) => void;
}

export function PizzaConfiguratorModal({ item, allPizzas, onClose, onAddToCart }: Props) {
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const [sizeId, setSizeId] = useState<PizzaSizeId>('grande');
  const [isHalfHalf, setIsHalfHalf] = useState(false);
  const [secondFlavorId, setSecondFlavorId] = useState('');
  const [crustId, setCrustId] = useState('tradicional');
  const [selectedExtras, setSelectedExtras] = useState<string[]>([]);
  const [notes, setNotes] = useState('');
  const [qty, setQty] = useState(1);

  useEffect(() => {
    if (!item) return;
    setSizeId('grande');
    setIsHalfHalf(false);
    const otherPizza = allPizzas.find((p) => p.id !== item.id && p.available);
    setSecondFlavorId(otherPizza?.id ?? item.id);
    setCrustId('tradicional');
    setSelectedExtras([]);
    setNotes('');
    setQty(1);
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [item, allPizzas, onClose]);

  const isPizza = item ? item.category !== 'bebidas' : false;
  const sizeObj = PIZZA_SIZES.find((s) => s.id === sizeId) ?? PIZZA_SIZES[2];
  const crustObj = CRUST_OPTIONS.find((c) => c.id === crustId) ?? CRUST_OPTIONS[0];
  const secondPizza = useMemo(
    () => allPizzas.find((p) => p.id === secondFlavorId),
    [allPizzas, secondFlavorId],
  );
  const extrasList: ExtraOption[] = useMemo(
    () => EXTRA_OPTIONS.filter((ex) => selectedExtras.includes(ex.id)),
    [selectedExtras],
  );

  if (!item) return null;

  const basePizzaPrice =
    isPizza && isHalfHalf && secondPizza
      ? Math.max(item.price, secondPizza.price)
      : item.price;

  const sizedPrice = isPizza ? basePizzaPrice * sizeObj.multiplier : item.price;
  const extrasTotal = extrasList.reduce((sum, ex) => sum + ex.price, 0);
  const unitPrice =
    Math.round((sizedPrice + (isPizza ? crustObj.price + extrasTotal : 0)) * 100) / 100;
  const total = Math.round(unitPrice * qty * 100) / 100;

  const toggleExtra = (id: string) => {
    setSelectedExtras((prev) =>
      prev.includes(id) ? prev.filter((itemId) => itemId !== id) : [...prev, id],
    );
  };

  const handleConfirm = () => {
    const secondName = isPizza && isHalfHalf && secondPizza ? secondPizza.name : undefined;
    const extrasKey = extrasList
      .map((e) => e.id)
      .sort()
      .join(',');
    const cartKey = isPizza
      ? `${item.id}|${sizeId}|${secondName ? secondFlavorId : 'full'}|${crustId}|${extrasKey}|${notes.trim()}`
      : `${item.id}|drink`;

    onAddToCart({
      cartKey,
      itemId: item.id,
      name: item.name,
      category: item.category,
      sizeId: isPizza ? sizeId : undefined,
      sizeLabel: isPizza ? `${sizeObj.label} (${sizeObj.slices} fatias)` : undefined,
      secondFlavorId: isPizza && isHalfHalf ? secondFlavorId : undefined,
      secondFlavorName: secondName,
      crustId: isPizza ? crustId : undefined,
      crustLabel: isPizza && crustObj.price > 0 ? crustObj.label : undefined,
      extras: isPizza ? extrasList : [],
      notes: notes.trim() || undefined,
      unitPrice,
      qty,
    });
    onClose();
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
        className={`modal-panel ${isPizza ? 'modal-panel-wide' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="config-modal-title"
      >
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', minWidth: 0 }}>
            {item.image && (
              <img
                src={item.image.webp}
                alt=""
                width={72}
                height={54}
                style={{
                  width: '72px',
                  height: '54px',
                  borderRadius: '10px',
                  objectFit: 'cover',
                  flexShrink: 0,
                }}
              />
            )}
            <div style={{ minWidth: 0 }}>
              <p className="section-eyebrow">Montar &amp; Personalizar</p>
              <h2 id="config-modal-title">{item.name}</h2>
              <p className="item-desc">{item.description}</p>
            </div>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            className="icon-close"
            aria-label="Fechar janela de personalização"
            onClick={onClose}
          >
            ×
          </button>
        </div>

        {isPizza ? (
          <div className="config-layout-grid">
            {/* Left Column: Size + Whole/Half-and-Half */}
            <div className="config-col">
              <fieldset className="option-fieldset">
                <legend style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                  <Pizza size={16} aria-hidden="true" />
                  1. Tamanho da pizza
                </legend>
                <div className="config-grid-3">
                  {PIZZA_SIZES.map((s) => {
                    const previewPrice = Math.round(item.price * s.multiplier * 100) / 100;
                    const selected = sizeId === s.id;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        className="config-tile"
                        data-selected={selected ? 'true' : 'false'}
                        aria-pressed={selected}
                        onClick={() => setSizeId(s.id)}
                      >
                        <div className="config-tile-top">
                          <span>{s.label}</span>
                          {selected && <Check size={15} aria-hidden="true" />}
                        </div>
                        <span className="item-desc" style={{ fontSize: '0.76rem' }}>
                          {s.slices} fatias
                        </span>
                        <strong style={{ color: 'var(--accent)' }}>
                          {formatBRL(previewPrice)}
                        </strong>
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              <fieldset className="option-fieldset">
                <legend style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                  <Columns2 size={16} aria-hidden="true" />
                  2. Sabores (Inteira ou Meio a Meio)
                </legend>
                <div className="config-grid-2">
                  <button
                    type="button"
                    className="config-tile"
                    data-selected={!isHalfHalf ? 'true' : 'false'}
                    aria-pressed={!isHalfHalf}
                    onClick={() => setIsHalfHalf(false)}
                  >
                    <div className="config-tile-top">
                      <span>Inteira</span>
                      <Circle size={15} aria-hidden="true" />
                    </div>
                    <span className="item-desc" style={{ fontSize: '0.76rem' }}>
                      1 sabor único
                    </span>
                  </button>

                  <button
                    type="button"
                    className="config-tile"
                    data-selected={isHalfHalf ? 'true' : 'false'}
                    aria-pressed={isHalfHalf}
                    onClick={() => setIsHalfHalf(true)}
                  >
                    <div className="config-tile-top">
                      <span>Meio a Meio</span>
                      <Columns2 size={15} aria-hidden="true" />
                    </div>
                    <span className="item-desc" style={{ fontSize: '0.76rem' }}>
                      2 sabores (maior valor)
                    </span>
                  </button>
                </div>

                {isHalfHalf && (
                  <div style={{ display: 'grid', gap: '0.45rem', marginTop: '0.35rem', minWidth: 0 }}>
                    <span style={{ fontSize: '0.84rem', fontWeight: 600 }}>
                      Escolha o 2º sabor:
                    </span>
                    <div className="config-flavor-grid">
                      {allPizzas
                        .filter((p) => p.available && p.id !== item.id)
                        .map((p) => {
                          const active = secondFlavorId === p.id;
                          return (
                            <button
                              key={p.id}
                              type="button"
                              className="config-tile"
                              data-selected={active ? 'true' : 'false'}
                              aria-pressed={active}
                              onClick={() => setSecondFlavorId(p.id)}
                            >
                              <div className="config-tile-top">
                                <span style={{ fontSize: '0.82rem' }}>1/2 {p.name}</span>
                                {active && (
                                  <Check size={14} aria-hidden="true" style={{ flexShrink: 0 }} />
                                )}
                              </div>
                              <strong style={{ fontSize: '0.8rem', color: 'var(--accent)' }}>
                                {formatBRL(p.price * sizeObj.multiplier)}
                              </strong>
                            </button>
                          );
                        })}
                    </div>
                  </div>
                )}
              </fieldset>
            </div>

            {/* Right Column: Crust + Extras + Notes */}
            <div className="config-col">
              <fieldset className="option-fieldset">
                <legend style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                  <ChefHat size={16} aria-hidden="true" />
                  3. Borda recheada
                </legend>
                <div className="config-grid-2">
                  {CRUST_OPTIONS.map((c) => {
                    const selected = crustId === c.id;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        className="config-tile"
                        data-selected={selected ? 'true' : 'false'}
                        aria-pressed={selected}
                        onClick={() => setCrustId(c.id)}
                      >
                        <div className="config-tile-top">
                          <span>
                            {c.label
                              .replace('Borda recheada de ', '')
                              .replace('Borda doce de ', '')
                              .replace('Borda tradicional (sem recheio)', 'Tradicional')}
                          </span>
                          {selected && <Check size={15} aria-hidden="true" />}
                        </div>
                        <strong style={{ color: c.price > 0 ? 'var(--accent)' : 'var(--ink-muted)' }}>
                          {c.price > 0 ? `+ ${formatBRL(c.price)}` : 'Grátis'}
                        </strong>
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              <fieldset className="option-fieldset">
                <legend style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                  <Sparkles size={16} aria-hidden="true" />
                  4. Adicionais extras
                </legend>
                <div className="config-grid-2">
                  {EXTRA_OPTIONS.map((ex) => {
                    const active = selectedExtras.includes(ex.id);
                    return (
                      <button
                        key={ex.id}
                        type="button"
                        className="config-tile"
                        style={{ minHeight: '48px' }}
                        data-selected={active ? 'true' : 'false'}
                        aria-pressed={active}
                        onClick={() => toggleExtra(ex.id)}
                      >
                        <div className="config-tile-top">
                          <span>{ex.label}</span>
                          {active ? (
                            <Check size={15} aria-hidden="true" />
                          ) : (
                            <Plus size={15} aria-hidden="true" />
                          )}
                        </div>
                        <strong style={{ color: 'var(--accent)' }}>+ {formatBRL(ex.price)}</strong>
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              <div className="field-group">
                <label
                  htmlFor="item-notes-input"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
                >
                  <MessageSquare size={15} aria-hidden="true" />
                  Observação do item (opcional)
                </label>
                <input
                  id="item-notes-input"
                  type="text"
                  placeholder="Ex.: sem cebola, massa bem assada"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>
            </div>
          </div>
        ) : (
          <div className="field-group">
            <label
              htmlFor="item-notes-input"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
            >
              <MessageSquare size={15} aria-hidden="true" />
              Observação (opcional)
            </label>
            <input
              id="item-notes-input"
              type="text"
              placeholder="Ex.: mandar copos descartáveis"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>
        )}

        <div className="modal-footer-actions">
          <div className="qty-controls">
            <button
              type="button"
              className="qty-btn"
              aria-label="Diminuir quantidade"
              onClick={() => setQty((q) => Math.max(1, q - 1))}
            >
              -
            </button>
            <strong aria-live="polite">{qty}</strong>
            <button
              type="button"
              className="qty-btn"
              aria-label="Aumentar quantidade"
              onClick={() => setQty((q) => q + 1)}
            >
              +
            </button>
          </div>

          <button type="button" className="btn btn-primary" onClick={handleConfirm}>
            Adicionar ao pedido · {formatBRL(total)}
          </button>
        </div>
      </div>
    </div>
  );
}
