'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  ChefHat,
  Clock,
  DollarSign,
  Download,
  Edit3,
  ExternalLink,
  Flame,
  LayoutDashboard,
  ListOrdered,
  LogOut,
  MapPin,
  Pizza,
  Plus,
  Power,
  Printer,
  RefreshCw,
  Search,
  Settings,
  ShoppingBag,
  Trash2,
  Truck,
  Volume2,
  VolumeX,
  Wallet,
  XCircle,
} from 'lucide-react';
import { CATEGORY_LABELS, ORDER_STATUS_LABELS, SITE_CONFIG, formatBRL } from '@/lib/seed-data';
import type {
  FulfillmentType,
  MenuCategory,
  MenuImage,
  MenuItem,
  NeighborhoodFee,
  OrderRecord,
  OrderStatus,
  StoreManualMode,
  StoreSettings,
} from '@/lib/types';
import { NativeDialog } from '@/components/NativeDialog';
import { StoreStatusBadge } from '@/components/StoreStatusBadge';

const ADMIN_PIN_STORAGE = 'vilatrieste_admin_pin';

const GALLERY_IMAGES: Array<{ label: string; image: MenuImage }> = [
  {
    label: 'Pizza Calabresa',
    image: {
      webp: '/images/pizza-calabresa.webp',
      jpg: '/images/pizza-calabresa.jpg',
      alt: 'Pizza Calabresa Artesanal',
      width: 768,
      height: 576,
    },
  },
  {
    label: 'Pizza Muçarela',
    image: {
      webp: '/images/pizza-mussarela.webp',
      jpg: '/images/pizza-mussarela.jpg',
      alt: 'Pizza Muçarela Clássica',
      width: 768,
      height: 576,
    },
  },
  {
    label: 'Pizza Marguerita',
    image: {
      webp: '/images/pizza-marguerita.webp',
      jpg: '/images/pizza-marguerita.jpg',
      alt: 'Pizza Marguerita Napoletana',
      width: 768,
      height: 576,
    },
  },
  {
    label: 'Pizza Frango com Catupiry',
    image: {
      webp: '/images/pizza-frango-catupiry.webp',
      jpg: '/images/pizza-frango-catupiry.jpg',
      alt: 'Pizza Frango com Catupiry',
      width: 768,
      height: 576,
    },
  },
  {
    label: 'Pizza Especial',
    image: {
      webp: '/images/pizza-especial-trieste.webp',
      jpg: '/images/pizza-especial-trieste.jpg',
      alt: 'Pizza Especial Vila Trieste',
      width: 768,
      height: 576,
    },
  },
  {
    label: 'Pizza Doce Chocolate',
    image: {
      webp: '/images/pizza-chocolate-morango.webp',
      jpg: '/images/pizza-chocolate-morango.jpg',
      alt: 'Pizza Chocolate com Morango',
      width: 768,
      height: 576,
    },
  },
  {
    label: 'Refrigerante 2L',
    image: {
      webp: '/images/bebida-guarana-2l.webp',
      jpg: '/images/bebida-guarana-2l.jpg',
      alt: 'Refrigerante 2 litros bem gelado',
      width: 768,
      height: 576,
    },
  },
];

function formatRelativeTime(isoDate: string): string {
  const diffMs = Date.now() - new Date(isoDate).getTime();
  const mins = Math.max(0, Math.floor(diffMs / 60_000));
  if (mins < 1) return 'agora mesmo';
  if (mins === 1) return 'há 1 min';
  if (mins < 60) return `há ${mins} min`;
  const hours = Math.floor(mins / 60);
  return `há ${hours}h`;
}

function playNewOrderChime() {
  try {
    const AudioCtx = window.AudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(660, ctx.currentTime);
    osc.frequency.setValueAtTime(880, ctx.currentTime + 0.12);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.36);
  } catch {
    // Ignore audio context restrictions
  }
}

function printOrderReceipt(order: OrderRecord) {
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

      return `
        <div style="margin-bottom:8px;padding-bottom:6px;border-bottom:1px dashed #999;">
          <div><strong>${entry.qty}x ${name}</strong> — ${formatBRL(entry.unitPrice * entry.qty)}</div>
          ${details ? `<div style="font-size:12px;">${details}</div>` : ''}
        </div>
      `;
    })
    .join('');

  win.document.write(`
    <!doctype html>
    <html lang="pt-BR">
      <head>
        <meta charset="UTF-8" />
        <title>Comanda ${order.code}</title>
        <style>
          body { font-family: monospace; width: 300px; margin: 12px auto; color: #111; font-size: 13px; }
          h1 { font-size: 16px; margin: 0 0 4px; text-align: center; }
          .meta { font-size: 12px; margin-bottom: 10px; border-bottom: 1px solid #111; padding-bottom: 8px; }
          .tot { border-top: 1px solid #111; padding-top: 8px; margin-top: 8px; }
          @media print { button { display: none; } }
        </style>
      </head>
      <body>
        <h1>${SITE_CONFIG.brandName}</h1>
        <div class="meta">
          <div><strong>COMANDA ${order.code}</strong></div>
          <div>Data: ${new Date(order.createdAt).toLocaleString('pt-BR')}</div>
          <div>Cliente: ${order.customerName}</div>
          ${order.customerPhone ? `<div>Tel: ${order.customerPhone}</div>` : ''}
          <div>Modalidade: ${order.fulfillment}</div>
          <div>Bairro: ${order.neighborhoodName}</div>
          <div>Endereço: ${order.address}</div>
        </div>
        ${itemsHtml}
        ${order.notes ? `<div style="margin:8px 0;"><strong>OBS GERAL:</strong> ${order.notes}</div>` : ''}
        <div class="tot">
          <div>Subtotal: ${formatBRL(order.subtotal)}</div>
          <div>Taxa Entrega: ${formatBRL(order.deliveryFee)}</div>
          <div style="font-size:15px;"><strong>TOTAL: ${formatBRL(order.total)}</strong></div>
          <div>Pagamento: ${order.paymentMethod}${order.changeFor ? ` (Troco p/ ${order.changeFor})` : ''}</div>
        </div>
        <script>window.print();</script>
      </body>
    </html>
  `);
  win.document.close();
}

export default function AdminPage() {
  const [pin, setPin] = useState('');
  const [isAuthed, setIsAuthed] = useState(false);
  const [authError, setAuthError] = useState('');
  const [activeView, setActiveView] = useState<'kds' | 'history' | 'cashier' | 'menu' | 'settings'>('kds');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const prevNewCountRef = useRef<number | null>(null);

  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [orderSearch, setOrderSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | OrderStatus>('all');
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [menuCategory, setMenuCategory] = useState<'all' | MenuCategory>('all');
  const [menuSearch, setMenuSearch] = useState('');
  const [priceDrafts, setPriceDrafts] = useState<Record<string, string>>({});

  const [settings, setSettings] = useState<StoreSettings | null>(null);
  const [brandNameDraft, setBrandNameDraft] = useState('');
  const [shortCodeDraft, setShortCodeDraft] = useState('');
  const [addressDraft, setAddressDraft] = useState('');
  const [hoursDraft, setHoursDraft] = useState('');
  const [closedMsgDraft, setClosedMsgDraft] = useState('');
  const [estimateDraft, setEstimateDraft] = useState('');
  const [phoneDraft, setPhoneDraft] = useState('');
  const [whatsappDraft, setWhatsappDraft] = useState('');
  const [pixKeyDraft, setPixKeyDraft] = useState('');
  const [pixMerchantDraft, setPixMerchantDraft] = useState('');
  const [neighborhoodsDraft, setNeighborhoodsDraft] = useState<NeighborhoodFee[]>([]);
  const [newNeighName, setNewNeighName] = useState('');
  const [newNeighFee, setNewNeighFee] = useState('8.00');
  const [newNeighEst, setNewNeighEst] = useState('35 a 50 min');

  // Product Create / Edit Modal
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [prodName, setProdName] = useState('');
  const [prodDesc, setProdDesc] = useState('');
  const [prodPrice, setProdPrice] = useState('49.90');
  const [prodCategory, setProdCategory] = useState<MenuCategory>('tradicionais');
  const [prodTag, setProdTag] = useState('');
  const [prodImageWebp, setProdImageWebp] = useState('/images/pizza-calabresa.webp');
  const [prodAvailable, setProdAvailable] = useState(true);

  const [rememberPin, setRememberPin] = useState(true);
  const [confirmDeleteItem, setConfirmDeleteItem] = useState<MenuItem | null>(null);
  const [confirmCancelOrder, setConfirmCancelOrder] = useState<OrderRecord | null>(null);

  const [loading, setLoading] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<string>('');
  const [feedback, setFeedback] = useState('');

  const loadData = useCallback(
    async (adminPin: string) => {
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
          window.sessionStorage.removeItem(ADMIN_PIN_STORAGE);
          return false;
        }

        const ordersData = (await ordersRes.json()) as { orders: OrderRecord[] };
        const menuData = (await menuRes.json()) as { items: MenuItem[] };
        const settingsData = (await settingsRes.json()) as { settings: StoreSettings };

        const nextOrders = ordersData.orders ?? [];
        const newOrdersCount = nextOrders.filter((o) => o.status === 'novo').length;
        if (
          prevNewCountRef.current !== null &&
          newOrdersCount > prevNewCountRef.current &&
          soundEnabled
        ) {
          playNewOrderChime();
        }
        prevNewCountRef.current = newOrdersCount;

        setOrders(nextOrders);
        setMenuItems(menuData.items ?? []);

        if (settingsData.settings) {
          setSettings(settingsData.settings);
          setBrandNameDraft(settingsData.settings.brandName ?? '');
          setShortCodeDraft(settingsData.settings.shortCode ?? '');
          setAddressDraft(settingsData.settings.address ?? '');
          setHoursDraft(settingsData.settings.hoursSummary ?? '');
          setClosedMsgDraft(settingsData.settings.closedMessage);
          setEstimateDraft(settingsData.settings.deliveryEstimate);
          setPhoneDraft(settingsData.settings.phoneDisplay);
          setWhatsappDraft(settingsData.settings.whatsappDigits);
          setPixKeyDraft(settingsData.settings.pixKey ?? '');
          setPixMerchantDraft(settingsData.settings.pixMerchantName ?? '');
          setNeighborhoodsDraft(settingsData.settings.neighborhoods);
        }

        const drafts: Record<string, string> = {};
        (menuData.items ?? []).forEach((item) => {
          drafts[item.id] = item.price.toFixed(2);
        });
        setPriceDrafts(drafts);
        setIsAuthed(true);
        setAuthError('');
        setLastSyncedAt(
          new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
        );
        return true;
      } catch {
        setAuthError('Não foi possível conectar ao painel. Tente novamente.');
        return false;
      } finally {
        setLoading(false);
      }
    },
    [soundEnabled],
  );

  useEffect(() => {
    const saved =
      window.localStorage.getItem(ADMIN_PIN_STORAGE) ||
      window.sessionStorage.getItem(ADMIN_PIN_STORAGE);
    if (saved) {
      setPin(saved);
      void loadData(saved);
    }
  }, [loadData]);

  useEffect(() => {
    if (!isAuthed || !pin) return;
    const id = window.setInterval(() => {
      void loadData(pin);
    }, 15_000);
    return () => window.clearInterval(id);
  }, [isAuthed, pin, loadData]);

  const showFeedback = (msg: string) => {
    setFeedback(msg);
    window.setTimeout(() => setFeedback(''), 3200);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await loadData(pin);
    if (ok) {
      window.sessionStorage.setItem(ADMIN_PIN_STORAGE, pin);
      if (rememberPin) {
        window.localStorage.setItem(ADMIN_PIN_STORAGE, pin);
      } else {
        window.localStorage.removeItem(ADMIN_PIN_STORAGE);
      }
    }
  };

  const handleLogout = () => {
    window.sessionStorage.removeItem(ADMIN_PIN_STORAGE);
    window.localStorage.removeItem(ADMIN_PIN_STORAGE);
    setPin('');
    setIsAuthed(false);
  };

  const handleManualStoreMode = async (mode: StoreManualMode) => {
    const res = await fetch('/api/settings', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', 'x-admin-pin': pin },
      body: JSON.stringify({ manualMode: mode }),
    });
    if (res.ok) {
      const data = (await res.json()) as { settings: StoreSettings };
      setSettings(data.settings);
      const label =
        mode === 'open'
          ? 'Loja aberta manualmente!'
          : mode === 'closed'
            ? 'Loja fechada manualmente!'
            : 'Horário automático ativado.';
      showFeedback(label);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/settings', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', 'x-admin-pin': pin },
      body: JSON.stringify({
        brandName: brandNameDraft,
        shortCode: shortCodeDraft,
        address: addressDraft,
        hoursSummary: hoursDraft,
        closedMessage: closedMsgDraft,
        deliveryEstimate: estimateDraft,
        phoneDisplay: phoneDraft,
        whatsappDigits: whatsappDraft,
        pixKey: pixKeyDraft,
        pixMerchantName: pixMerchantDraft,
        neighborhoods: neighborhoodsDraft,
      }),
    });
    if (res.ok) {
      const data = (await res.json()) as { settings: StoreSettings };
      setSettings(data.settings);
      setNeighborhoodsDraft(data.settings.neighborhoods);
      showFeedback('Configurações e taxas de entrega salvas.');
    }
  };

  const handleAddNeighborhood = () => {
    const fee = Number(newNeighFee.replace(',', '.'));
    if (!newNeighName.trim() || !Number.isFinite(fee) || fee < 0) return;
    const id = `${newNeighName
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString(36)}`;
    setNeighborhoodsDraft((prev) => [
      ...prev,
      { id, name: newNeighName.trim(), fee, estimate: newNeighEst.trim() || '40 a 55 min' },
    ]);
    setNewNeighName('');
  };

  const handleExportCsv = () => {
    const headers = ['Codigo', 'Data', 'Cliente', 'Telefone', 'Modalidade', 'Bairro', 'Pagamento', 'Subtotal', 'TaxaEntrega', 'Total', 'Status'];
    const rows = orders.map((o) => [
      o.code,
      new Date(o.createdAt).toLocaleString('pt-BR'),
      `"${o.customerName.replace(/"/g, '""')}"`,
      o.customerPhone,
      o.fulfillment,
      `"${o.neighborhoodName.replace(/"/g, '""')}"`,
      o.paymentMethod,
      o.subtotal.toFixed(2),
      o.deliveryFee.toFixed(2),
      o.total.toFixed(2),
      ORDER_STATUS_LABELS[o.status],
    ]);
    const csv = [headers.join(';'), ...rows.map((r) => r.join(';'))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `pedidos-vilatrieste-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleStatusChange = async (orderId: string, nextStatus: OrderStatus) => {
    const res = await fetch(`/api/orders/${orderId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-pin': pin,
      },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o)),
      );
      showFeedback(`Pedido atualizado para ${ORDER_STATUS_LABELS[nextStatus]}.`);
    }
  };

  const handleToggleAvailability = async (item: MenuItem) => {
    const res = await fetch(`/api/menu/${item.id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-pin': pin,
      },
      body: JSON.stringify({ available: !item.available }),
    });
    if (res.ok) {
      const data = (await res.json()) as { item: MenuItem };
      setMenuItems((prev) => prev.map((m) => (m.id === item.id ? data.item : m)));
      showFeedback(
        `${item.name} marcado como ${data.item.available ? 'Disponível' : 'Esgotado'}.`,
      );
    }
  };

  const handleSavePrice = async (item: MenuItem) => {
    const parsed = Number(priceDrafts[item.id]?.replace(',', '.'));
    if (!Number.isFinite(parsed) || parsed <= 0) return;

    const res = await fetch(`/api/menu/${item.id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-pin': pin,
      },
      body: JSON.stringify({ price: parsed }),
    });
    if (res.ok) {
      const data = (await res.json()) as { item: MenuItem };
      setMenuItems((prev) => prev.map((m) => (m.id === item.id ? data.item : m)));
      showFeedback(`Preço de ${item.name} salvo: ${formatBRL(data.item.price)}.`);
    }
  };

  const openCreateProduct = () => {
    setEditingProductId(null);
    setProdName('');
    setProdDesc('');
    setProdPrice('49.90');
    setProdCategory('tradicionais');
    setProdTag('');
    setProdImageWebp('/images/pizza-calabresa.webp');
    setProdAvailable(true);
    setProductModalOpen(true);
  };

  const openEditProduct = (item: MenuItem) => {
    setEditingProductId(item.id);
    setProdName(item.name);
    setProdDesc(item.description);
    setProdPrice(item.price.toFixed(2));
    setProdCategory(item.category);
    setProdTag(item.tag ?? '');
    setProdImageWebp(item.image?.webp ?? '/images/pizza-calabresa.webp');
    setProdAvailable(item.available);
    setProductModalOpen(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsedPrice = Number(prodPrice.replace(',', '.'));
    if (!prodName.trim() || !Number.isFinite(parsedPrice) || parsedPrice <= 0) return;

    const chosenImage =
      GALLERY_IMAGES.find((g) => g.image.webp === prodImageWebp)?.image ??
      GALLERY_IMAGES[0].image;

    if (editingProductId) {
      const res = await fetch(`/api/menu/${editingProductId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', 'x-admin-pin': pin },
        body: JSON.stringify({
          name: prodName,
          description: prodDesc,
          price: parsedPrice,
          category: prodCategory,
          tag: prodTag,
          available: prodAvailable,
          image: { ...chosenImage, alt: prodName },
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as { item: MenuItem };
        setMenuItems((prev) => prev.map((m) => (m.id === editingProductId ? data.item : m)));
        setPriceDrafts((prev) => ({
          ...prev,
          [data.item.id]: data.item.price.toFixed(2),
        }));
        setProductModalOpen(false);
        showFeedback(`Produto "${data.item.name}" atualizado.`);
      }
    } else {
      const res = await fetch('/api/menu', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-admin-pin': pin },
        body: JSON.stringify({
          name: prodName,
          description: prodDesc,
          price: parsedPrice,
          category: prodCategory,
          tag: prodTag,
          available: prodAvailable,
          image: { ...chosenImage, alt: prodName },
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as { item: MenuItem };
        setMenuItems((prev) => [data.item, ...prev]);
        setPriceDrafts((prev) => ({
          ...prev,
          [data.item.id]: data.item.price.toFixed(2),
        }));
        setProductModalOpen(false);
        showFeedback(`Produto "${data.item.name}" criado no cardápio.`);
      }
    }
  };

  const handleDeleteProduct = async (item: MenuItem) => {
    const res = await fetch(`/api/menu/${item.id}`, {
      method: 'DELETE',
      headers: { 'x-admin-pin': pin },
    });
    if (res.ok) {
      setMenuItems((prev) => prev.filter((m) => m.id !== item.id));
      showFeedback(`Produto "${item.name}" removido.`);
    }
  };

  const metrics = useMemo(() => {
    const validOrders = orders.filter((o) => o.status !== 'cancelado');
    const revenue = validOrders.reduce((sum, o) => sum + o.total, 0);
    const deliveryFeesTotal = validOrders.reduce((sum, o) => sum + o.deliveryFee, 0);
    const pixTotal = validOrders
      .filter((o) => o.paymentMethod === 'Pix')
      .reduce((sum, o) => sum + o.total, 0);
    const cardTotal = validOrders
      .filter((o) => o.paymentMethod.includes('Cartão'))
      .reduce((sum, o) => sum + o.total, 0);
    const cashTotal = validOrders
      .filter((o) => o.paymentMethod === 'Dinheiro')
      .reduce((sum, o) => sum + o.total, 0);

    const activeQueue = orders.filter(
      (o) => o.status === 'novo' || o.status === 'em_preparo' || o.status === 'saiu_entrega',
    ).length;
    const avgTicket = validOrders.length > 0 ? revenue / validOrders.length : 0;
    const availableCount = menuItems.filter((i) => i.available).length;
    return {
      revenue,
      deliveryFeesTotal,
      pixTotal,
      cardTotal,
      cashTotal,
      activeQueue,
      avgTicket,
      availableCount,
      validCount: validOrders.length,
      canceledCount: orders.filter((o) => o.status === 'cancelado').length,
      newCount: orders.filter((o) => o.status === 'novo').length,
    };
  }, [orders, menuItems]);

  const kdsColumns = useMemo(
    () => [
      {
        status: 'novo' as OrderStatus,
        title: 'Novos pedidos',
        icon: Flame,
        nextStatus: 'em_preparo' as OrderStatus,
        nextLabel: 'Iniciar preparo',
        items: orders.filter((o) => o.status === 'novo'),
      },
      {
        status: 'em_preparo' as OrderStatus,
        title: 'No forno / Preparo',
        icon: ChefHat,
        nextStatus: 'saiu_entrega' as OrderStatus,
        nextLabel: 'Saiu para entrega',
        items: orders.filter((o) => o.status === 'em_preparo'),
      },
      {
        status: 'saiu_entrega' as OrderStatus,
        title: 'Em rota / Balcão',
        icon: Truck,
        nextStatus: 'concluido' as OrderStatus,
        nextLabel: 'Concluir pedido',
        items: orders.filter((o) => o.status === 'saiu_entrega'),
      },
    ],
    [orders],
  );

  const filteredHistory = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return orders.filter((o) => {
      const matchStatus = statusFilter === 'all' || o.status === statusFilter;
      const matchText =
        !q ||
        `${o.code} ${o.customerName} ${o.neighborhoodName} ${o.address}`
          .toLowerCase()
          .includes(q);
      return matchStatus && matchText;
    });
  }, [orders, statusFilter, orderSearch]);

  const filteredMenu = useMemo(() => {
    const q = menuSearch.trim().toLowerCase();
    return menuItems.filter((item) => {
      const matchCat = menuCategory === 'all' || item.category === menuCategory;
      const matchText = !q || item.name.toLowerCase().includes(q);
      return matchCat && matchText;
    });
  }, [menuItems, menuCategory, menuSearch]);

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
          <div className="brand" style={{ marginBottom: '1.25rem' }}>
            <span className="brand-mark" aria-hidden="true">
              {SITE_CONFIG.shortCode}
            </span>
            <span className="brand-text">
              <strong>{SITE_CONFIG.brandName}</strong>
              <small>Acesso da Cozinha e Gestão</small>
            </span>
          </div>

          <h1 style={{ fontSize: '1.65rem', marginBottom: '0.45rem' }}>Entrar no Painel</h1>
          <p className="item-desc" style={{ marginBottom: '1.25rem' }}>
            Digite o PIN da loja para acompanhar pedidos e gerenciar o cardápio.
          </p>

          <form onSubmit={handleLogin} style={{ display: 'grid', gap: '0.9rem' }}>
            <div className="field-group">
              <label htmlFor="admin-pin-input">PIN Administrativo</label>
              <input
                id="admin-pin-input"
                type="password"
                autoComplete="current-password"
                placeholder="Digite o PIN"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                aria-invalid={authError ? 'true' : undefined}
              />
              {authError && (
                <p className="field-error" role="alert">
                  {authError}
                </p>
              )}
            </div>

            <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.86rem' }}>
              <input
                type="checkbox"
                checked={rememberPin}
                onChange={(e) => setRememberPin(e.target.checked)}
              />
              <span>Manter conectado neste dispositivo</span>
            </label>

            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Validando...' : 'Entrar no painel'}
            </button>
            <Link href="/" className="btn btn-outline">
              Voltar para a loja
            </Link>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="dash-shell">
      <aside className="dash-sidebar" aria-label="Navegação do painel">
        <div className="dash-brand">
          <span className="brand-mark" aria-hidden="true">
            {SITE_CONFIG.shortCode}
          </span>
          <div className="brand-text">
            <strong>{SITE_CONFIG.brandName}</strong>
            <small style={{ color: '#a8a29e' }}>Painel do Lojista</small>
          </div>
        </div>

        <StoreStatusBadge
          mode="short"
          manualMode={settings?.manualMode ?? 'auto'}
          className="badge"
        />

        <div
          style={{
            display: 'grid',
            gap: '0.35rem',
            padding: '0.75rem',
            borderRadius: '10px',
            background: 'rgba(255,255,255,0.06)',
          }}
        >
          <span style={{ fontSize: '0.74rem', color: '#d6d3d1', fontWeight: 600 }}>
            Controle rápido da loja
          </span>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.3rem' }}>
            {(
              [
                { id: 'auto', label: 'Auto' },
                { id: 'open', label: 'Abrir' },
                { id: 'closed', label: 'Fechar' },
              ] as Array<{ id: StoreManualMode; label: string }>
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => void handleManualStoreMode(opt.id)}
                style={{
                  minHeight: '34px',
                  borderRadius: '8px',
                  border: '1px solid rgba(255,255,255,0.14)',
                  cursor: 'pointer',
                  fontSize: '0.76rem',
                  fontWeight: 700,
                  background:
                    settings?.manualMode === opt.id
                      ? opt.id === 'closed'
                        ? 'var(--accent)'
                        : 'var(--herb)'
                      : 'transparent',
                  color: '#ffffff',
                }}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <nav className="dash-nav" aria-label="Seções do painel">
          <button
            type="button"
            className={`dash-nav-btn ${activeView === 'kds' ? 'is-active' : ''}`}
            onClick={() => setActiveView('kds')}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.55rem' }}>
              <LayoutDashboard size={18} aria-hidden="true" />
              Fila da Cozinha
            </span>
            {metrics.activeQueue > 0 && (
              <span className="dash-nav-count">{metrics.activeQueue}</span>
            )}
          </button>

          <button
            type="button"
            className={`dash-nav-btn ${activeView === 'history' ? 'is-active' : ''}`}
            onClick={() => setActiveView('history')}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.55rem' }}>
              <ListOrdered size={18} aria-hidden="true" />
              Todos os Pedidos
            </span>
            <span className="dash-nav-count">{orders.length}</span>
          </button>

          <button
            type="button"
            className={`dash-nav-btn ${activeView === 'cashier' ? 'is-active' : ''}`}
            onClick={() => setActiveView('cashier')}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.55rem' }}>
              <Wallet size={18} aria-hidden="true" />
              Caixa &amp; Motoboy
            </span>
          </button>

          <button
            type="button"
            className={`dash-nav-btn ${activeView === 'menu' ? 'is-active' : ''}`}
            onClick={() => setActiveView('menu')}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.55rem' }}>
              <Pizza size={18} aria-hidden="true" />
              Cardápio &amp; Produtos
            </span>
          </button>

          <button
            type="button"
            className={`dash-nav-btn ${activeView === 'settings' ? 'is-active' : ''}`}
            onClick={() => setActiveView('settings')}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.55rem' }}>
              <Settings size={18} aria-hidden="true" />
              Configurações
            </span>
          </button>
        </nav>

        <div className="dash-sidebar-footer">
          <Link
            href="/"
            className="dash-nav-btn"
            style={{ flex: 1, justifyContent: 'center', borderColor: 'rgba(255,255,255,0.16)' }}
          >
            <ExternalLink size={16} aria-hidden="true" />
            Ver loja
          </Link>
          <button
            type="button"
            className="dash-nav-btn"
            style={{ borderColor: 'rgba(255,255,255,0.16)' }}
            onClick={handleLogout}
            aria-label="Sair do painel"
          >
            <LogOut size={16} aria-hidden="true" />
            Sair
          </button>
        </div>
      </aside>

      <main id="main-content" className="dash-main">
        <header className="dash-topbar">
          <div>
            <p className="section-eyebrow">Gestão de Atendimento</p>
            <h1 className="section-title" style={{ marginBottom: 0 }}>
              {activeView === 'kds'
                ? 'Fila da Cozinha & Entregas'
                : activeView === 'history'
                  ? 'Histórico de Pedidos'
                  : activeView === 'cashier'
                    ? 'Fechamento de Caixa & Motoboy'
                    : activeView === 'menu'
                      ? 'Cardápio & Produtos'
                      : 'Configurações da Loja'}
            </h1>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
            {lastSyncedAt && (
              <span
                className="item-desc"
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
              >
                <Clock size={15} aria-hidden="true" />
                Atualizado às {lastSyncedAt}
              </span>
            )}
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => {
                const next = !soundEnabled;
                setSoundEnabled(next);
                if (next) {
                  playNewOrderChime();
                  showFeedback('Alerta sonoro ativado.');
                } else {
                  showFeedback('Alerta sonoro silenciado.');
                }
              }}
              aria-pressed={soundEnabled}
              title="Alerta sonoro para novos pedidos"
            >
              {soundEnabled ? <Volume2 size={16} aria-hidden="true" /> : <VolumeX size={16} aria-hidden="true" />}
              {soundEnabled ? 'Som ativo' : 'Som mudo'}
            </button>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => void loadData(pin)}
              disabled={loading}
            >
              <RefreshCw size={16} aria-hidden="true" />
              {loading ? 'Atualizando...' : 'Atualizar'}
            </button>
            {(activeView === 'kds' || activeView === 'history') && (
              <Link href="/admin/balcao" className="btn btn-primary">
                <Plus size={16} aria-hidden="true" />
                Pedido balcão/tel
              </Link>
            )}
            {activeView === 'menu' && (
              <button type="button" className="btn btn-primary" onClick={openCreateProduct}>
                <Plus size={16} aria-hidden="true" />
                Novo produto
              </button>
            )}
          </div>
        </header>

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

        <section className="kpi-grid" aria-label="Resumo operacional">
          <article className="kpi-card">
            <div className="kpi-top">
              <span>Pedidos na fila</span>
              <ShoppingBag size={18} aria-hidden="true" />
            </div>
            <strong className="kpi-value">{metrics.activeQueue}</strong>
            <span className="item-desc">{metrics.newCount} aguardando preparo</span>
          </article>

          <article className="kpi-card">
            <div className="kpi-top">
              <span>Faturamento registrado</span>
              <DollarSign size={18} aria-hidden="true" />
            </div>
            <strong className="kpi-value">{formatBRL(metrics.revenue)}</strong>
            <span className="item-desc">{metrics.validCount} pedidos válidos</span>
          </article>

          <article className="kpi-card">
            <div className="kpi-top">
              <span>Ticket médio</span>
              <ChefHat size={18} aria-hidden="true" />
            </div>
            <strong className="kpi-value">{formatBRL(metrics.avgTicket)}</strong>
            <span className="item-desc">Média por pedido</span>
          </article>

          <article className="kpi-card">
            <div className="kpi-top">
              <span>Itens disponíveis</span>
              <Pizza size={18} aria-hidden="true" />
            </div>
            <strong className="kpi-value">
              {metrics.availableCount}/{menuItems.length}
            </strong>
            <span className="item-desc">Ativos no cardápio</span>
          </article>
        </section>

        {activeView === 'kds' && (
          <section className="kds-board" aria-label="Quadro de preparo de pedidos">
            {kdsColumns.map((col) => {
              const Icon = col.icon;
              return (
                <div key={col.status} className="kds-column">
                  <div className="kds-column-header">
                    <span className="kds-column-title">
                      <Icon size={18} aria-hidden="true" />
                      {col.title}
                    </span>
                    <span className="status-badge" data-status={col.status}>
                      {col.items.length}
                    </span>
                  </div>

                  {col.items.length === 0 ? (
                    <p className="item-desc" style={{ padding: '1rem 0.25rem' }}>
                      Nenhum pedido nesta etapa.
                    </p>
                  ) : (
                    col.items.map((order) => (
                      <article key={order.id} className="kds-card" data-status={order.status}>
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            gap: '0.5rem',
                          }}
                        >
                          <strong style={{ fontSize: '1rem' }}>
                            {order.code} · {order.customerName}
                          </strong>
                          <span className="item-desc">{formatRelativeTime(order.createdAt)}</span>
                        </div>

                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                          <span className="status-badge">{order.fulfillment}</span>
                          <span className="status-badge">{order.neighborhoodName}</span>
                          <span className="status-badge">
                            {order.paymentMethod}
                            {order.changeFor ? ` (Troco ${order.changeFor})` : ''}
                          </span>
                        </div>

                        <p className="item-desc">
                          {order.address}
                          {order.customerPhone ? ` · ${order.customerPhone}` : ''}
                        </p>

                        <ul
                          style={{
                            margin: 0,
                            paddingLeft: '1.1rem',
                            display: 'grid',
                            gap: '0.35rem',
                            fontSize: '0.88rem',
                          }}
                        >
                          {order.items.map((entry) => (
                            <li key={entry.cartKey}>
                              <strong>
                                {entry.qty}x{' '}
                                {entry.secondFlavorName
                                  ? `1/2 ${entry.name} + 1/2 ${entry.secondFlavorName}`
                                  : entry.name}
                              </strong>
                              {entry.sizeLabel ? ` · ${entry.sizeLabel}` : ''}
                              {entry.crustLabel ? ` · ${entry.crustLabel}` : ''}
                              {entry.extras.length > 0
                                ? ` · Extras: ${entry.extras.map((e) => e.label).join(', ')}`
                                : ''}
                              {entry.notes ? ` (Obs: ${entry.notes})` : ''}
                            </li>
                          ))}
                        </ul>

                        {order.notes && <p className="kds-note">Obs. geral: {order.notes}</p>}

                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            gap: '0.5rem',
                            paddingTop: '0.5rem',
                            borderTop: '1px dashed var(--border)',
                          }}
                        >
                          <strong style={{ color: 'var(--accent)' }}>
                            {formatBRL(order.total)}
                          </strong>

                          <div style={{ display: 'flex', gap: '0.35rem' }}>
                            <Link
                              href={`/admin/pedidos/${order.id}`}
                              className="btn btn-outline"
                              style={{ padding: '0.45rem 0.65rem', fontSize: '0.8rem' }}
                              aria-label={`Ver detalhes do pedido ${order.code}`}
                              title="Ver detalhes"
                            >
                              <ExternalLink size={15} aria-hidden="true" />
                            </Link>
                            <button
                              type="button"
                              className="btn btn-outline"
                              style={{ padding: '0.45rem 0.65rem', fontSize: '0.8rem' }}
                              onClick={() => printOrderReceipt(order)}
                              aria-label={`Imprimir comanda ${order.code}`}
                              title="Imprimir comanda"
                            >
                              <Printer size={15} aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              className="btn btn-outline"
                              style={{ padding: '0.45rem 0.65rem', fontSize: '0.8rem' }}
                              onClick={() => setConfirmCancelOrder(order)}
                              aria-label={`Cancelar pedido ${order.code}`}
                              title="Cancelar pedido"
                            >
                              <XCircle size={15} aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              className="btn btn-primary"
                              style={{ padding: '0.45rem 0.9rem', fontSize: '0.82rem' }}
                              onClick={() => void handleStatusChange(order.id, col.nextStatus)}
                            >
                              {col.nextLabel}
                            </button>
                          </div>
                        </div>
                      </article>
                    ))
                  )}
                </div>
              );
            })}
          </section>
        )}

        {activeView === 'history' && (
          <section style={{ display: 'grid', gap: '1rem' }} aria-label="Lista completa de pedidos">
            <div className="controls-bar">
              <div className="filter-tabs" role="group" aria-label="Filtrar pedidos por status">
                <button
                  type="button"
                  className={`tab-btn ${statusFilter === 'all' ? 'is-active' : ''}`}
                  onClick={() => setStatusFilter('all')}
                >
                  Todos ({orders.length})
                </button>
                {(Object.keys(ORDER_STATUS_LABELS) as OrderStatus[]).map((st) => (
                  <button
                    key={st}
                    type="button"
                    className={`tab-btn ${statusFilter === st ? 'is-active' : ''}`}
                    onClick={() => setStatusFilter(st)}
                  >
                    {ORDER_STATUS_LABELS[st]}
                  </button>
                ))}
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem', alignItems: 'center' }}>
                <div className="search-wrap" style={{ flex: '1 1 260px' }}>
                  <label htmlFor="admin-order-search" className="sr-only">
                    Buscar pedido por código, cliente ou bairro
                  </label>
                  <input
                    id="admin-order-search"
                    type="search"
                    placeholder="Buscar por #VT, cliente ou bairro..."
                    value={orderSearch}
                    onChange={(e) => setOrderSearch(e.target.value)}
                  />
                </div>
                <button type="button" className="btn btn-outline" onClick={handleExportCsv}>
                  <Download size={16} aria-hidden="true" />
                  Exportar CSV
                </button>
              </div>
            </div>

            {filteredHistory.length === 0 ? (
              <p className="empty-filter">Nenhum pedido encontrado com esse filtro.</p>
            ) : (
              <div className="dash-table-wrap">
                <table className="dash-table">
                  <thead>
                    <tr>
                      <th>Código</th>
                      <th>Cliente</th>
                      <th>Entrega / Bairro</th>
                      <th>Pagamento</th>
                      <th>Total</th>
                      <th>Status</th>
                      <th>Comanda</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredHistory.map((order) => (
                      <tr key={order.id}>
                        <td>
                          <strong>{order.code}</strong>
                          <div className="item-desc">
                            {new Date(order.createdAt).toLocaleTimeString('pt-BR', {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </div>
                        </td>
                        <td>
                          <strong>{order.customerName}</strong>
                          {order.customerPhone && (
                            <div className="item-desc">{order.customerPhone}</div>
                          )}
                        </td>
                        <td>
                          <div>{order.fulfillment}</div>
                          <div className="item-desc">{order.neighborhoodName}</div>
                        </td>
                        <td>
                          {order.paymentMethod}
                          {order.changeFor ? ` (Troco ${order.changeFor})` : ''}
                        </td>
                        <td>
                          <strong>{formatBRL(order.total)}</strong>
                        </td>
                        <td>
                          <label htmlFor={`status-select-${order.id}`} className="sr-only">
                            Alterar status de {order.code}
                          </label>
                          <select
                            id={`status-select-${order.id}`}
                            value={order.status}
                            onChange={(e) =>
                              void handleStatusChange(order.id, e.target.value as OrderStatus)
                            }
                            style={{
                              minHeight: '38px',
                              padding: '0.35rem 0.6rem',
                              borderRadius: '8px',
                              border: '1px solid var(--border)',
                              background: 'var(--bg)',
                            }}
                          >
                            {(Object.keys(ORDER_STATUS_LABELS) as OrderStatus[]).map((st) => (
                              <option key={st} value={st}>
                                {ORDER_STATUS_LABELS[st]}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: '0.35rem' }}>
                            <Link
                              href={`/admin/pedidos/${order.id}`}
                              className="btn btn-outline"
                              style={{ padding: '0.4rem 0.7rem' }}
                              aria-label={`Ver detalhes de ${order.code}`}
                              title="Ver detalhes"
                            >
                              <ExternalLink size={15} aria-hidden="true" />
                            </Link>
                            <button
                              type="button"
                              className="btn btn-outline"
                              style={{ padding: '0.4rem 0.7rem' }}
                              onClick={() => printOrderReceipt(order)}
                              aria-label={`Imprimir comanda ${order.code}`}
                              title="Imprimir comanda"
                            >
                              <Printer size={15} aria-hidden="true" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {activeView === 'cashier' && (
          <section style={{ display: 'grid', gap: '1.25rem' }} aria-label="Fechamento de caixa">
            <div className="kpi-grid">
              <article className="kpi-card">
                <div className="kpi-top">
                  <span>Pix</span>
                  <DollarSign size={18} aria-hidden="true" />
                </div>
                <strong className="kpi-value">{formatBRL(metrics.pixTotal)}</strong>
                <span className="item-desc">Recebido via Pix</span>
              </article>

              <article className="kpi-card">
                <div className="kpi-top">
                  <span>Cartão (Crédito/Débito)</span>
                  <DollarSign size={18} aria-hidden="true" />
                </div>
                <strong className="kpi-value">{formatBRL(metrics.cardTotal)}</strong>
                <span className="item-desc">Maquininha na entrega/balcão</span>
              </article>

              <article className="kpi-card">
                <div className="kpi-top">
                  <span>Dinheiro</span>
                  <Wallet size={18} aria-hidden="true" />
                </div>
                <strong className="kpi-value">{formatBRL(metrics.cashTotal)}</strong>
                <span className="item-desc">Pagamentos em espécie</span>
              </article>

              <article className="kpi-card">
                <div className="kpi-top">
                  <span>Repasse Motoboy (Taxas)</span>
                  <Truck size={18} aria-hidden="true" />
                </div>
                <strong className="kpi-value">{formatBRL(metrics.deliveryFeesTotal)}</strong>
                <span className="item-desc">Soma das taxas de entrega</span>
              </article>
            </div>

            <div className="hero-card" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
              <div>
                <h2 style={{ fontSize: '1.25rem', marginBottom: '0.25rem' }}>Resumo do Fechamento</h2>
                <p className="item-desc">
                  Total líquido de produtos (sem taxas):{' '}
                  <strong>{formatBRL(metrics.revenue - metrics.deliveryFeesTotal)}</strong> · Pedidos
                  cancelados: <strong>{metrics.canceledCount}</strong>
                </p>
              </div>
              <button type="button" className="btn btn-primary" onClick={handleExportCsv}>
                <Download size={16} aria-hidden="true" />
                Baixar relatório CSV
              </button>
            </div>
          </section>
        )}

        {activeView === 'menu' && (
          <section style={{ display: 'grid', gap: '1rem' }} aria-label="Gestão de cardápio">
            <div className="controls-bar">
              <div className="filter-tabs" role="group" aria-label="Filtrar cardápio por categoria">
                <button
                  type="button"
                  className={`tab-btn ${menuCategory === 'all' ? 'is-active' : ''}`}
                  onClick={() => setMenuCategory('all')}
                >
                  Todos ({menuItems.length})
                </button>
                {(Object.keys(CATEGORY_LABELS) as MenuCategory[]).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    className={`tab-btn ${menuCategory === cat ? 'is-active' : ''}`}
                    onClick={() => setMenuCategory(cat)}
                  >
                    {CATEGORY_LABELS[cat]}
                  </button>
                ))}
              </div>

              <div
                className="search-wrap"
                style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
              >
                <Search size={18} aria-hidden="true" style={{ color: 'var(--ink-muted)' }} />
                <label htmlFor="admin-menu-search" className="sr-only">
                  Buscar item no cardápio
                </label>
                <input
                  id="admin-menu-search"
                  type="search"
                  placeholder="Filtrar sabor ou bebida..."
                  value={menuSearch}
                  onChange={(e) => setMenuSearch(e.target.value)}
                />
              </div>
            </div>

            <div className="admin-grid">
              {filteredMenu.map((item) => (
                <article key={item.id} className="menu-admin-row">
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.85rem',
                      minWidth: '220px',
                      flex: 1,
                    }}
                  >
                    {item.image && (
                      <img
                        src={item.image.webp}
                        alt={item.image.alt}
                        width={64}
                        height={48}
                        className="menu-admin-thumb"
                      />
                    )}
                    <div>
                      <strong>{item.name}</strong>
                      <div className="item-desc">
                        {CATEGORY_LABELS[item.category]} ·{' '}
                        <span
                          style={{
                            color: item.available ? 'var(--herb-dark)' : 'var(--accent-dark)',
                            fontWeight: 700,
                          }}
                        >
                          {item.available ? 'Disponível' : 'Esgotado'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      alignItems: 'center',
                      gap: '0.5rem',
                    }}
                  >
                    <label htmlFor={`price-${item.id}`} className="sr-only">
                      Preço de {item.name}
                    </label>
                    <input
                      id={`price-${item.id}`}
                      type="number"
                      step="0.10"
                      min="1"
                      value={priceDrafts[item.id] ?? item.price.toFixed(2)}
                      onChange={(e) =>
                        setPriceDrafts((prev) => ({ ...prev, [item.id]: e.target.value }))
                      }
                      style={{
                        width: '96px',
                        minHeight: '44px',
                        padding: '0.45rem 0.65rem',
                        borderRadius: '8px',
                        border: '1px solid var(--border)',
                        background: 'var(--bg)',
                      }}
                    />
                    <button
                      type="button"
                      className="btn btn-outline"
                      onClick={() => void handleSavePrice(item)}
                    >
                      Salvar
                    </button>
                    <button
                      type="button"
                      className={`btn ${item.available ? 'btn-whatsapp' : 'btn-primary'}`}
                      onClick={() => void handleToggleAvailability(item)}
                    >
                      {item.available ? 'Disponível' : 'Reativar'}
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline"
                      aria-label={`Editar ${item.name}`}
                      onClick={() => openEditProduct(item)}
                    >
                      <Edit3 size={16} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline"
                      aria-label={`Excluir ${item.name}`}
                      onClick={() => setConfirmDeleteItem(item)}
                    >
                      <Trash2 size={16} aria-hidden="true" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {activeView === 'settings' && settings && (
          <section
            style={{ display: 'grid', gap: '1.5rem', gridTemplateColumns: 'repeat(auto-fit, minmax(min(360px, 100%), 1fr))', alignItems: 'start' }}
            aria-label="Configurações operacionais da loja"
          >
            <div className="hero-card">
              <h2 style={{ marginBottom: '0.5rem' }}>Abertura, Horário e Contato</h2>
              <p className="item-desc" style={{ marginBottom: '1.25rem' }}>
                Ajuste o funcionamento da loja, mensagem quando estiver fechada e WhatsApp de destino.
              </p>

              <form onSubmit={handleSaveSettings} style={{ display: 'grid', gap: '1rem' }}>
                <fieldset className="option-fieldset">
                  <legend>Modo de funcionamento</legend>
                  <div className="option-grid">
                    {(
                      [
                        { id: 'auto', label: 'Automático (18h30–23h30)' },
                        { id: 'open', label: 'Forçar Aberto agora' },
                        { id: 'closed', label: 'Forçar Fechado agora' },
                      ] as Array<{ id: StoreManualMode; label: string }>
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        className="choice-pill"
                        data-selected={settings.manualMode === opt.id ? 'true' : 'false'}
                        onClick={() => void handleManualStoreMode(opt.id)}
                      >
                        <span>{opt.label}</span>
                        <Power size={15} aria-hidden="true" />
                      </button>
                    ))}
                  </div>
                </fieldset>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 90px', gap: '0.65rem' }}>
                  <div className="field-group">
                    <label htmlFor="cfg-brand-name">Nome da loja</label>
                    <input
                      id="cfg-brand-name"
                      type="text"
                      value={brandNameDraft}
                      onChange={(e) => setBrandNameDraft(e.target.value)}
                    />
                  </div>
                  <div className="field-group">
                    <label htmlFor="cfg-short-code">Sigla</label>
                    <input
                      id="cfg-short-code"
                      type="text"
                      maxLength={3}
                      value={shortCodeDraft}
                      onChange={(e) => setShortCodeDraft(e.target.value)}
                    />
                  </div>
                </div>

                <div className="field-group">
                  <label htmlFor="cfg-address">Endereço completo</label>
                  <input
                    id="cfg-address"
                    type="text"
                    value={addressDraft}
                    onChange={(e) => setAddressDraft(e.target.value)}
                  />
                </div>

                <div className="field-group">
                  <label htmlFor="cfg-hours">Horário de funcionamento exibido</label>
                  <input
                    id="cfg-hours"
                    type="text"
                    value={hoursDraft}
                    onChange={(e) => setHoursDraft(e.target.value)}
                  />
                </div>

                <div className="field-group">
                  <label htmlFor="cfg-closed-msg">Aviso quando a loja estiver fechada</label>
                  <textarea
                    id="cfg-closed-msg"
                    rows={2}
                    value={closedMsgDraft}
                    onChange={(e) => setClosedMsgDraft(e.target.value)}
                  />
                </div>

                <div className="field-group">
                  <label htmlFor="cfg-estimate">Estimativa de entrega exibida na loja</label>
                  <input
                    id="cfg-estimate"
                    type="text"
                    value={estimateDraft}
                    onChange={(e) => setEstimateDraft(e.target.value)}
                  />
                </div>

                <div className="field-group">
                  <label htmlFor="cfg-phone">Telefone exibido</label>
                  <input
                    id="cfg-phone"
                    type="text"
                    value={phoneDraft}
                    onChange={(e) => setPhoneDraft(e.target.value)}
                  />
                </div>

                <div className="field-group">
                  <label htmlFor="cfg-whatsapp">WhatsApp (somente dígitos com DDI 55)</label>
                  <input
                    id="cfg-whatsapp"
                    type="text"
                    value={whatsappDraft}
                    onChange={(e) => setWhatsappDraft(e.target.value)}
                  />
                </div>

                <div className="field-group">
                  <label htmlFor="cfg-pix-key">Chave Pix (CNPJ, Celular, E-mail ou Aleatória)</label>
                  <input
                    id="cfg-pix-key"
                    type="text"
                    placeholder="Ex.: 11900000000 ou CNPJ"
                    value={pixKeyDraft}
                    onChange={(e) => setPixKeyDraft(e.target.value)}
                  />
                </div>

                <div className="field-group">
                  <label htmlFor="cfg-pix-merchant">Nome do recebedor no Pix (até 25 chars)</label>
                  <input
                    id="cfg-pix-merchant"
                    type="text"
                    maxLength={25}
                    value={pixMerchantDraft}
                    onChange={(e) => setPixMerchantDraft(e.target.value)}
                  />
                </div>

                <button type="submit" className="btn btn-primary">
                  Salvar configurações e bairros
                </button>
              </form>
            </div>

            <div className="hero-card">
              <h2 style={{ marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <MapPin size={20} aria-hidden="true" />
                Bairros e Taxas de Entrega
              </h2>
              <p className="item-desc" style={{ marginBottom: '1rem' }}>
                Edite as taxas por região de Jarinu e clique em &ldquo;Salvar configurações e bairros&rdquo;.
              </p>

              <div style={{ display: 'grid', gap: '0.65rem', marginBottom: '1rem' }}>
                {neighborhoodsDraft.map((n, idx) => (
                  <div
                    key={n.id}
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '1fr 90px 120px auto',
                      gap: '0.45rem',
                      alignItems: 'center',
                    }}
                  >
                    <input
                      type="text"
                      aria-label={`Nome do bairro ${n.name}`}
                      value={n.name}
                      onChange={(e) =>
                        setNeighborhoodsDraft((prev) =>
                          prev.map((item, i) => (i === idx ? { ...item, name: e.target.value } : item)),
                        )
                      }
                      style={{ minHeight: '40px', padding: '0.4rem 0.6rem', borderRadius: '8px', border: '1px solid var(--border)' }}
                    />
                    <input
                      type="number"
                      step="0.50"
                      min="0"
                      aria-label={`Taxa de ${n.name}`}
                      value={n.fee}
                      onChange={(e) =>
                        setNeighborhoodsDraft((prev) =>
                          prev.map((item, i) =>
                            i === idx ? { ...item, fee: Number(e.target.value) || 0 } : item,
                          ),
                        )
                      }
                      style={{ minHeight: '40px', padding: '0.4rem 0.6rem', borderRadius: '8px', border: '1px solid var(--border)' }}
                    />
                    <input
                      type="text"
                      aria-label={`Tempo estimado de ${n.name}`}
                      value={n.estimate}
                      onChange={(e) =>
                        setNeighborhoodsDraft((prev) =>
                          prev.map((item, i) =>
                            i === idx ? { ...item, estimate: e.target.value } : item,
                          ),
                        )
                      }
                      style={{ minHeight: '40px', padding: '0.4rem 0.6rem', borderRadius: '8px', border: '1px solid var(--border)' }}
                    />
                    <button
                      type="button"
                      className="btn btn-outline"
                      style={{ padding: '0.4rem 0.6rem' }}
                      aria-label={`Remover bairro ${n.name}`}
                      onClick={() =>
                        setNeighborhoodsDraft((prev) => prev.filter((_, i) => i !== idx))
                      }
                    >
                      <Trash2 size={15} aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>

              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '0.5rem',
                  paddingTop: '0.75rem',
                  borderTop: '1px dashed var(--border)',
                }}
              >
                <input
                  type="text"
                  placeholder="Novo bairro"
                  value={newNeighName}
                  onChange={(e) => setNewNeighName(e.target.value)}
                  style={{ flex: '1 1 140px', minHeight: '40px', padding: '0.4rem 0.6rem', borderRadius: '8px', border: '1px solid var(--border)' }}
                />
                <input
                  type="number"
                  step="0.50"
                  min="0"
                  placeholder="Taxa"
                  value={newNeighFee}
                  onChange={(e) => setNewNeighFee(e.target.value)}
                  style={{ width: '80px', minHeight: '40px', padding: '0.4rem 0.6rem', borderRadius: '8px', border: '1px solid var(--border)' }}
                />
                <input
                  type="text"
                  placeholder="Tempo (ex: 40 min)"
                  value={newNeighEst}
                  onChange={(e) => setNewNeighEst(e.target.value)}
                  style={{ width: '120px', minHeight: '40px', padding: '0.4rem 0.6rem', borderRadius: '8px', border: '1px solid var(--border)' }}
                />
                <button type="button" className="btn btn-outline" onClick={handleAddNeighborhood}>
                  <Plus size={16} aria-hidden="true" />
                  Adicionar
                </button>
              </div>
            </div>
          </section>
        )}
      </main>

      {productModalOpen && (
        <div
          className="modal-backdrop"
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget) setProductModalOpen(false);
          }}
        >
          <div
            className="modal-panel"
            role="dialog"
            aria-modal="true"
            aria-labelledby="prod-modal-title"
          >
            <div className="modal-header">
              <div>
                <p className="section-eyebrow">Cardápio</p>
                <h2 id="prod-modal-title">
                  {editingProductId ? 'Editar produto' : 'Novo produto'}
                </h2>
              </div>
              <button
                type="button"
                className="icon-close"
                aria-label="Fechar janela"
                onClick={() => setProductModalOpen(false)}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSaveProduct} style={{ display: 'grid', gap: '0.85rem' }}>
              <div className="field-group">
                <label htmlFor="prod-name">Nome do item</label>
                <input
                  id="prod-name"
                  type="text"
                  required
                  value={prodName}
                  onChange={(e) => setProdName(e.target.value)}
                />
              </div>

              <div className="field-group">
                <label htmlFor="prod-desc">Descrição / Ingredientes</label>
                <textarea
                  id="prod-desc"
                  rows={2}
                  value={prodDesc}
                  onChange={(e) => setProdDesc(e.target.value)}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div className="field-group">
                  <label htmlFor="prod-category">Categoria</label>
                  <select
                    id="prod-category"
                    value={prodCategory}
                    onChange={(e) => setProdCategory(e.target.value as MenuCategory)}
                  >
                    {(Object.keys(CATEGORY_LABELS) as MenuCategory[]).map((cat) => (
                      <option key={cat} value={cat}>
                        {CATEGORY_LABELS[cat]}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="field-group">
                  <label htmlFor="prod-price">Preço base (R$)</label>
                  <input
                    id="prod-price"
                    type="number"
                    step="0.10"
                    min="1"
                    required
                    value={prodPrice}
                    onChange={(e) => setProdPrice(e.target.value)}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div className="field-group">
                  <label htmlFor="prod-tag">Selo / Destaque (opcional)</label>
                  <input
                    id="prod-tag"
                    type="text"
                    placeholder="Ex.: Novidade, Mais pedida"
                    value={prodTag}
                    onChange={(e) => setProdTag(e.target.value)}
                  />
                </div>

                <div className="field-group">
                  <label htmlFor="prod-image">Foto do cardápio</label>
                  <select
                    id="prod-image"
                    value={prodImageWebp}
                    onChange={(e) => setProdImageWebp(e.target.value)}
                  >
                    {GALLERY_IMAGES.map((g) => (
                      <option key={g.image.webp} value={g.image.webp}>
                        {g.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
                <input
                  type="checkbox"
                  checked={prodAvailable}
                  onChange={(e) => setProdAvailable(e.target.checked)}
                />
                <span>Disponível para venda imediatamente</span>
              </label>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.65rem' }}>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setProductModalOpen(false)}
                >
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingProductId ? 'Salvar alterações' : 'Criar produto'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <NativeDialog
        open={Boolean(confirmDeleteItem)}
        title="Remover produto do cardápio?"
        description={
          confirmDeleteItem
            ? `Tem certeza que deseja excluir "${confirmDeleteItem.name}"? Esta ação não pode ser desfeita.`
            : ''
        }
        confirmLabel="Remover produto"
        cancelLabel="Cancelar"
        variant="confirm"
        onCancel={() => setConfirmDeleteItem(null)}
        onConfirm={() => {
          const target = confirmDeleteItem;
          setConfirmDeleteItem(null);
          if (target) void handleDeleteProduct(target);
        }}
      />

      <NativeDialog
        open={Boolean(confirmCancelOrder)}
        title="Cancelar pedido?"
        description={
          confirmCancelOrder
            ? `Deseja marcar o pedido ${confirmCancelOrder.code} (${confirmCancelOrder.customerName}) como cancelado?`
            : ''
        }
        confirmLabel="Confirmar cancelamento"
        cancelLabel="Voltar"
        variant="confirm"
        onCancel={() => setConfirmCancelOrder(null)}
        onConfirm={() => {
          const target = confirmCancelOrder;
          setConfirmCancelOrder(null);
          if (target) void handleStatusChange(target.id, 'cancelado');
        }}
      />
    </div>
  );
}
