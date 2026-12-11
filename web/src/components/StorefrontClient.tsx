'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { animate, stagger } from 'animejs';
import { PackageSearch, Plus, ShoppingBag, SlidersHorizontal, UserCheck } from 'lucide-react';
import { CATEGORY_LABELS, ORDER_STATUS_LABELS, SITE_CONFIG, formatBRL } from '@/lib/seed-data';
import { getStoreStatus } from '@/lib/store-hours';
import type { CartItem, MenuCategory, MenuItem, OrderStatus, StoreSettings } from '@/lib/types';
import { CartDrawer, type CustomerProfile } from './CartDrawer';
import { MenuMedia } from './MenuMedia';
import { PizzaConfiguratorModal } from './PizzaConfiguratorModal';
import { StoreStatusBadge } from './StoreStatusBadge';

const CART_STORAGE_KEY = 'vilatrieste_cart_v1';
const CUSTOMER_STORAGE_KEY = 'vilatrieste_customer_v1';

interface Props {
  initialItems: MenuItem[];
  initialSettings: StoreSettings;
}

interface TrackedOrder {
  code: string;
  status: OrderStatus;
  fulfillment: string;
  neighborhoodName: string;
  createdAt: string;
  total: number;
  itemsCount: number;
}

export function StorefrontClient({ initialItems, initialSettings }: Props) {
  const [items] = useState<MenuItem[]>(initialItems);
  const [settings] = useState<StoreSettings>(initialSettings);
  const [category, setCategory] = useState<'all' | MenuCategory>('all');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'alpha'>('featured');
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [configuringItem, setConfiguringItem] = useState<MenuItem | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [cartAnnouncement, setCartAnnouncement] = useState('');

  const [trackCode, setTrackCode] = useState('');
  const [trackedOrder, setTrackedOrder] = useState<TrackedOrder | null>(null);
  const [trackError, setTrackError] = useState('');
  const [trackingLoading, setTrackingLoading] = useState(false);

  // Anota AI-style passwordless customer profile
  const loginDialogRef = useRef<HTMLDialogElement | null>(null);
  const [customerProfile, setCustomerProfile] = useState<CustomerProfile | null>(null);
  const [loginName, setLoginName] = useState('');
  const [loginPhone, setLoginPhone] = useState('');

  const storeStatus = getStoreStatus(settings.manualMode);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(CART_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as CartItem[];
        if (Array.isArray(parsed)) setCart(parsed);
      }
      const savedCustomer = window.localStorage.getItem(CUSTOMER_STORAGE_KEY);
      if (savedCustomer) {
        const parsedProfile = JSON.parse(savedCustomer) as CustomerProfile;
        if (parsedProfile?.name || parsedProfile?.phone) {
          setCustomerProfile(parsedProfile);
          setLoginName(parsedProfile.name ?? '');
          setLoginPhone(parsedProfile.phone ?? '');
        }
      }
    } catch {
      // Ignore invalid localStorage payload
    }
  }, []);

  const saveCustomerProfile = (profile: CustomerProfile) => {
    setCustomerProfile(profile);
    try {
      window.localStorage.setItem(CUSTOMER_STORAGE_KEY, JSON.stringify(profile));
    } catch {
      // Ignore storage quota errors
    }
  };

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const targets = document.querySelectorAll('.reveal-hero');
    if (!targets.length) return;
    animate(targets, {
      opacity: [0, 1],
      translateY: [16, 0],
      duration: 560,
      delay: stagger(70),
      ease: 'outCubic',
    });
  }, []);

  const allPizzas = useMemo(() => items.filter((i) => i.category !== 'bebidas'), [items]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = items.filter((item) => {
      const matchesCat = category === 'all' || item.category === category;
      const matchesAvail = !onlyAvailable || item.available;
      const matchesText =
        !q || `${item.name} ${item.description}`.toLowerCase().includes(q);
      return matchesCat && matchesAvail && matchesText;
    });

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => b.price - a.price);
    }
    if (sortBy === 'alpha') {
      return [...list].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
    }
    return list;
  }, [items, category, onlyAvailable, search, sortBy]);

  const itemQtyInCart = useMemo(() => {
    const counts = new Map<string, number>();
    cart.forEach((entry) => {
      counts.set(entry.itemId, (counts.get(entry.itemId) ?? 0) + entry.qty);
    });
    return counts;
  }, [cart]);

  const totalCount = useMemo(() => cart.reduce((sum, entry) => sum + entry.qty, 0), [cart]);
  const subtotal = useMemo(
    () => cart.reduce((sum, entry) => sum + entry.unitPrice * entry.qty, 0),
    [cart],
  );

  const handleAddToCart = (newEntry: CartItem) => {
    setCart((prev) => {
      const existing = prev.find((e) => e.cartKey === newEntry.cartKey);
      if (existing) {
        return prev.map((e) =>
          e.cartKey === newEntry.cartKey ? { ...e, qty: e.qty + newEntry.qty } : e,
        );
      }
      return [...prev, newEntry];
    });
    setCartAnnouncement(`${newEntry.name} adicionado à sacola.`);
  };

  const handleQuickAddDrink = (item: MenuItem) => {
    handleAddToCart({
      cartKey: `${item.id}|drink`,
      itemId: item.id,
      name: item.name,
      category: item.category,
      extras: [],
      unitPrice: item.price,
      qty: 1,
    });
  };

  const handleUpdateQty = (cartKey: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((e) => (e.cartKey === cartKey ? { ...e, qty: e.qty + delta } : e))
        .filter((e) => e.qty > 0),
    );
  };

  const handleTrackOrder = async (codeToSearch: string) => {
    const clean = codeToSearch.trim();
    if (!clean) return;
    setTrackingLoading(true);
    setTrackError('');
    try {
      const res = await fetch(`/api/orders/track/${encodeURIComponent(clean)}`);
      if (!res.ok) {
        setTrackedOrder(null);
        setTrackError('Pedido não encontrado. Confira o código (ex.: #VT-1001).');
        return;
      }
      const data = (await res.json()) as { order: TrackedOrder };
      setTrackedOrder(data.order);
    } catch {
      setTrackError('Não foi possível consultar o pedido agora.');
    } finally {
      setTrackingLoading(false);
    }
  };

  return (
    <>
      <header className="site-header">
        <div className="container header-inner">
          <a href="#" className="brand">
            <span className="brand-mark" aria-hidden="true">
              {SITE_CONFIG.shortCode}
            </span>
            <span className="brand-text">
              <strong>{SITE_CONFIG.brandName}</strong>
              <small>
                {SITE_CONFIG.neighborhood} · {SITE_CONFIG.city}
              </small>
            </span>
          </a>

          <nav className="nav-links" aria-label="Navegação principal">
            <ul>
              <li>
                <a href="#cardapio">Cardápio</a>
              </li>
              <li>
                <a href="#acompanhar">Acompanhar pedido</a>
              </li>
              <li>
                <a href="#localizacao">Localização</a>
              </li>
              <li>
                <Link href="/admin">Painel</Link>
              </li>
            </ul>
          </nav>

          <div className="header-actions">
            <StoreStatusBadge
              mode="short"
              manualMode={settings.manualMode}
              className="store-pill"
            />

            <button
              type="button"
              className="btn btn-outline"
              style={{ padding: '0.45rem 0.85rem', fontSize: '0.84rem' }}
              onClick={() => loginDialogRef.current?.showModal()}
            >
              <UserCheck size={15} aria-hidden="true" />
              {customerProfile?.name ? customerProfile.name.split(' ')[0] : 'Entrar'}
            </button>

            <button
              type="button"
              className="btn btn-primary"
              style={{ padding: '0.5rem 1rem', fontSize: '0.86rem' }}
              onClick={() => setIsDrawerOpen(true)}
              aria-label={`Abrir sacola com ${totalCount} ${totalCount === 1 ? 'item' : 'itens'}`}
            >
              <ShoppingBag size={16} aria-hidden="true" />
              Sacola ({totalCount})
            </button>
          </div>
        </div>
      </header>

      <main id="main-content">
        {!storeStatus.isOpen && (
          <div
            role="status"
            style={{
              background: 'var(--accent-soft)',
              borderBottom: '1px solid var(--border)',
              padding: '0.75rem 1rem',
              textAlign: 'center',
              fontSize: '0.9rem',
              fontWeight: 600,
              color: 'var(--accent-dark)',
            }}
          >
            {settings.closedMessage}
          </div>
        )}

        <section className="hero">
          <div className="container hero-grid">
            <div className="hero-copy">
              <StoreStatusBadge
                mode="full"
                manualMode={settings.manualMode}
                className="badge store-badge reveal-hero"
              />

              <h1 className="reveal-hero">
                Cardápio online completo da Vila Nova Trieste, direto no seu WhatsApp.
              </h1>

              <p className="hero-lead reveal-hero">
                Escolha o tamanho, monte sua pizza inteira ou meio a meio, adicione borda recheada
                e calcule a entrega por bairro em <strong>{SITE_CONFIG.city}</strong> sem taxa de
                aplicativo.
              </p>

              <div className="hero-actions reveal-hero">
                <a href="#cardapio" className="btn btn-primary">
                  Explorar cardápio
                </a>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setIsDrawerOpen(true)}
                >
                  Ver sacola ({totalCount})
                </button>
              </div>

              <dl className="hero-stats reveal-hero">
                <div>
                  <dt>Tamanhos</dt>
                  <dd>Broto, Média e Grande</dd>
                </div>
                <div>
                  <dt>Meio a Meio</dt>
                  <dd>Até 2 sabores por pizza</dd>
                </div>
                <div>
                  <dt>Entrega em Jarinu</dt>
                  <dd>{settings.deliveryEstimate}</dd>
                </div>
              </dl>
            </div>

            <div className="hero-visual">
              <figure className="hero-media reveal-hero">
                <MenuMedia
                  webp="/images/hero-pizza.webp"
                  jpg="/images/hero-pizza.jpg"
                  alt="Pizza artesanal da Pizzaria Vila Trieste recém-saída do forno com borda dourada e manjericão fresco"
                  width={1152}
                  height={864}
                  priority
                />
              </figure>

              <aside className="hero-card reveal-hero" aria-label="Destaques da casa">
                <p className="card-kicker">Mais pedidas da semana</p>
                <ul className="highlight-list">
                  {items.slice(0, 3).map((highlight) => (
                    <li key={highlight.id}>
                      <div>
                        <strong>{highlight.name}</strong>
                        <span>{highlight.description}</span>
                      </div>
                      <span>{formatBRL(highlight.price)}</span>
                    </li>
                  ))}
                </ul>
              </aside>
            </div>
          </div>
        </section>

        <section id="cardapio" className="section">
          <div className="container">
            <div className="section-header">
              <p className="section-eyebrow">Cardápio Online</p>
              <h2 className="section-title">Personalize sua pizza e feche o pedido</h2>
              <p className="section-subtitle">
                Toque em qualquer pizza para escolher tamanho, meio a meio, borda recheada e extras.
              </p>
            </div>

            <div className="controls-bar">
              <div className="filter-tabs" role="group" aria-label="Filtrar por categoria">
                <button
                  type="button"
                  className={`tab-btn ${category === 'all' ? 'is-active' : ''}`}
                  aria-pressed={category === 'all'}
                  onClick={() => setCategory('all')}
                >
                  Todos
                </button>
                {(Object.keys(CATEGORY_LABELS) as MenuCategory[]).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    className={`tab-btn ${category === cat ? 'is-active' : ''}`}
                    aria-pressed={category === cat}
                    onClick={() => setCategory(cat)}
                  >
                    {CATEGORY_LABELS[cat]}
                  </button>
                ))}
                <button
                  type="button"
                  className={`tab-btn ${onlyAvailable ? 'is-active' : ''}`}
                  aria-pressed={onlyAvailable}
                  onClick={() => setOnlyAvailable((v) => !v)}
                >
                  Apenas disponíveis
                </button>
              </div>

              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '0.75rem',
                  alignItems: 'center',
                }}
              >
                <div className="search-wrap" style={{ flex: '1 1 260px' }}>
                  <label htmlFor="menu-search" className="sr-only">
                    Buscar sabor ou bebida
                  </label>
                  <input
                    id="menu-search"
                    type="search"
                    placeholder="Buscar sabor (ex.: calabresa, catupiry)..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>

                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
                  <SlidersHorizontal size={16} aria-hidden="true" />
                  <label htmlFor="menu-sort" className="sr-only">
                    Ordenar cardápio
                  </label>
                  <select
                    id="menu-sort"
                    value={sortBy}
                    onChange={(e) =>
                      setSortBy(
                        e.target.value as 'featured' | 'price-asc' | 'price-desc' | 'alpha',
                      )
                    }
                    style={{
                      minHeight: '44px',
                      padding: '0.5rem 0.8rem',
                      borderRadius: '10px',
                      border: '1px solid var(--border)',
                      background: 'var(--surface)',
                    }}
                  >
                    <option value="featured">Destaques</option>
                    <option value="price-asc">Menor preço</option>
                    <option value="price-desc">Maior preço</option>
                    <option value="alpha">Ordem alfabética</option>
                  </select>
                </div>
              </div>
            </div>

            <p className="sr-only" role="status" aria-live="polite">
              {filteredItems.length}{' '}
              {filteredItems.length === 1 ? 'item encontrado' : 'itens encontrados'} no cardápio.
            </p>
            <p className="sr-only" role="status" aria-live="polite">
              {cartAnnouncement}
            </p>

            {filteredItems.length === 0 ? (
              <p className="empty-filter">
                Nenhum item encontrado para essa busca. Tente outro sabor.
              </p>
            ) : (
              <div className="menu-grid">
                {filteredItems.map((item) => {
                  const qtyInBag = itemQtyInCart.get(item.id) ?? 0;
                  return (
                    <article
                      key={item.id}
                      className={`menu-card ${!item.available ? 'is-soldout' : ''}`}
                    >
                      {item.image && (
                        <MenuMedia
                          webp={item.image.webp}
                          jpg={item.image.jpg}
                          alt={item.image.alt}
                          width={item.image.width}
                          height={item.image.height}
                          className="menu-card-media"
                        />
                      )}

                      <div className="menu-card-top">
                        <div>
                          {!item.available ? (
                            <span className="item-tag soldout-tag">Esgotado hoje</span>
                          ) : qtyInBag > 0 ? (
                            <span
                              className="item-tag"
                              style={{ background: 'var(--herb-soft)', color: 'var(--herb-dark)' }}
                            >
                              {qtyInBag} na sacola
                            </span>
                          ) : (
                            item.tag && <span className="item-tag">{item.tag}</span>
                          )}
                          <h3>{item.name}</h3>
                        </div>
                        <strong className="item-price">{formatBRL(item.price)}</strong>
                      </div>

                      <p className="item-desc">{item.description}</p>

                      {item.category === 'bebidas' ? (
                        <button
                          type="button"
                          className="btn btn-outline"
                          style={{ width: '100%' }}
                          disabled={!item.available}
                          onClick={() => handleQuickAddDrink(item)}
                        >
                          <Plus size={16} aria-hidden="true" />
                          {!item.available ? 'Indisponível' : 'Adicionar rápido'}
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="btn btn-outline"
                          style={{ width: '100%' }}
                          disabled={!item.available}
                          onClick={() => setConfiguringItem(item)}
                        >
                          {!item.available ? 'Indisponível' : 'Montar / Personalizar'}
                        </button>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        <section id="acompanhar" className="section alt-bg">
          <div className="container">
            <div className="hero-card" style={{ maxWidth: '640px', margin: '0 auto' }}>
              <p className="section-eyebrow">Acompanhamento ao vivo</p>
              <h2 className="section-title" style={{ fontSize: '1.5rem' }}>
                Já pediu? Acompanhe seu pedido
              </h2>
              <p className="item-desc" style={{ marginBottom: '1rem' }}>
                Digite o código recebido ao finalizar (ex.: <code>#VT-1001</code>) para ver o
                status na cozinha.
              </p>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void handleTrackOrder(trackCode);
                }}
                style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem' }}
              >
                <label htmlFor="track-code-input" className="sr-only">
                  Código do pedido
                </label>
                <input
                  id="track-code-input"
                  type="text"
                  placeholder="Ex.: #VT-1001"
                  value={trackCode}
                  onChange={(e) => setTrackCode(e.target.value)}
                  style={{
                    flex: '1 1 200px',
                    minHeight: '44px',
                    padding: '0.6rem 0.85rem',
                    borderRadius: '10px',
                    border: '1px solid var(--border)',
                    background: 'var(--bg)',
                  }}
                />
                <button type="submit" className="btn btn-primary" disabled={trackingLoading}>
                  <PackageSearch size={16} aria-hidden="true" />
                  {trackingLoading ? 'Buscando...' : 'Consultar status'}
                </button>
              </form>

              {trackError && (
                <p className="field-error" role="alert" style={{ marginTop: '0.75rem' }}>
                  {trackError}
                </p>
              )}

              {trackedOrder && (
                <div
                  role="status"
                  style={{
                    marginTop: '1rem',
                    padding: '0.9rem 1rem',
                    borderRadius: '10px',
                    border: '1px solid var(--border)',
                    background: 'var(--bg)',
                    display: 'grid',
                    gap: '0.35rem',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <strong>Pedido {trackedOrder.code}</strong>
                    <span className="status-badge" data-status={trackedOrder.status}>
                      {ORDER_STATUS_LABELS[trackedOrder.status]}
                    </span>
                  </div>
                  <p className="item-desc">
                    {trackedOrder.itemsCount} item(ns) · {trackedOrder.fulfillment} (
                    {trackedOrder.neighborhoodName}) · Total {formatBRL(trackedOrder.total)}
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>

        <section id="localizacao" className="section">
          <div className="container location-grid">
            <div>
              <p className="section-eyebrow">Onde estamos</p>
              <h2 className="section-title">Visite ou retire no balcão em Jarinu</h2>
              <p className="section-subtitle">
                Atendemos salão e delivery na região da {SITE_CONFIG.neighborhood}.
              </p>

              <dl className="location-details">
                <div>
                  <dt>Endereço</dt>
                  <dd>
                    {SITE_CONFIG.address} · CEP {SITE_CONFIG.zipCode}
                  </dd>
                </div>
                <div>
                  <dt>Horário</dt>
                  <dd>{SITE_CONFIG.hoursSummary}</dd>
                </div>
                <div>
                  <dt>WhatsApp</dt>
                  <dd>{settings.phoneDisplay}</dd>
                </div>
              </dl>

              <div className="location-actions">
                <a
                  href={SITE_CONFIG.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary"
                >
                  Abrir no Google Maps
                </a>
                <Link href="/admin" className="btn btn-outline">
                  Acessar Painel de Pedidos
                </Link>
              </div>
            </div>

            <div className="payment-card">
              <h3>Taxas de entrega em Jarinu</h3>
              <ul style={{ paddingLeft: '1.2rem', color: 'var(--ink-muted)', display: 'grid', gap: '0.45rem' }}>
                {settings.neighborhoods.map((n) => (
                  <li key={n.id}>
                    <strong>{n.name}:</strong> {formatBRL(n.fee)} ({n.estimate})
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <div>
            <strong>{SITE_CONFIG.brandName}</strong>
            <p>{SITE_CONFIG.address}</p>
          </div>
          <p>
            {SITE_CONFIG.hoursSummary} · WhatsApp {settings.phoneDisplay}
          </p>
        </div>
      </footer>

      {totalCount > 0 && !isDrawerOpen && (
        <div className="mobile-cart-bar">
          <div>
            <strong>
              {totalCount} {totalCount === 1 ? 'item' : 'itens'} · {formatBRL(subtotal)}
            </strong>
          </div>
          <button
            type="button"
            className="btn btn-whatsapp"
            style={{ padding: '0.45rem 1rem', fontSize: '0.85rem' }}
            onClick={() => setIsDrawerOpen(true)}
          >
            Fechar pedido
          </button>
        </div>
      )}

      <PizzaConfiguratorModal
        item={configuringItem}
        allPizzas={allPizzas}
        onClose={() => setConfiguringItem(null)}
        onAddToCart={handleAddToCart}
      />

      <CartDrawer
        isOpen={isDrawerOpen}
        items={cart}
        settings={settings}
        customerProfile={customerProfile}
        onSaveProfile={saveCustomerProfile}
        onClose={() => setIsDrawerOpen(false)}
        onUpdateQty={handleUpdateQty}
        onClearCart={() => setCart([])}
        onOrderCreated={(code) => setTrackCode(code)}
      />

      <dialog ref={loginDialogRef} className="native-dialog">
        <form
          className="native-dialog-body"
          onSubmit={(e) => {
            e.preventDefault();
            if (!loginName.trim() || !loginPhone.trim()) return;
            saveCustomerProfile({
              ...customerProfile,
              name: loginName.trim(),
              phone: loginPhone.trim(),
            });
            loginDialogRef.current?.close();
          }}
        >
          <p className="section-eyebrow">Acesso rápido</p>
          <h3>Identifique-se sem senha</h3>
          <p className="item-desc">
            Informe seu WhatsApp e nome uma única vez para agilizar seus próximos pedidos.
          </p>

          <div className="field-group">
            <label htmlFor="quick-login-phone">Seu WhatsApp</label>
            <input
              id="quick-login-phone"
              type="tel"
              required
              placeholder="(11) 90000-0000"
              value={loginPhone}
              onChange={(e) => setLoginPhone(e.target.value)}
            />
          </div>

          <div className="field-group">
            <label htmlFor="quick-login-name">Seu nome</label>
            <input
              id="quick-login-name"
              type="text"
              required
              placeholder="Como devemos te chamar?"
              value={loginName}
              onChange={(e) => setLoginName(e.target.value)}
            />
          </div>

          <div className="native-dialog-actions">
            {customerProfile && (
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => {
                  setCustomerProfile(null);
                  setLoginName('');
                  setLoginPhone('');
                  window.localStorage.removeItem(CUSTOMER_STORAGE_KEY);
                  loginDialogRef.current?.close();
                }}
              >
                Sair
              </button>
            )}
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => loginDialogRef.current?.close()}
            >
              Cancelar
            </button>
            <button type="submit" className="btn btn-primary">
              Continuar
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}
