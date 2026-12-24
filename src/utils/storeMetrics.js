const STORAGE_KEY = 'theoryverse_store_state_v1';

const DEFAULT_STATE = {
  views: {},
  downloads: {},
  cart: [],
  orders: [],
  customRequests: [],
  unlockedSlugs: [],
  priceOverrides: {}
};

function readState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_STATE };
    return { ...DEFAULT_STATE, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_STATE };
  }
}

function writeState(next) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Storage quota or private mode ignored
  }
}

export function getStoreState() {
  return readState();
}

export function trackModelView(slug) {
  if (!slug) return;
  const s = readState();
  s.views[slug] = (s.views[slug] || 0) + 1;
  writeState(s);
}

export function trackModelDownload(slug) {
  if (!slug) return;
  const s = readState();
  s.downloads[slug] = (s.downloads[slug] || 0) + 1;
  writeState(s);
}

export function saveOrderSubmission({ orderId, items, totalInr, utrRef, buyerName, buyerContact }) {
  const s = readState();
  const order = {
    orderId,
    items,
    totalInr,
    utrRef,
    buyerName,
    buyerContact,
    status: 'PENDING_VERIFICATION',
    createdAt: new Date().toISOString()
  };
  s.orders = [order, ...s.orders].slice(0, 50);
  writeState(s);
  return order;
}

export function updateOrderStatus(orderId, status) {
  const s = readState();
  s.orders = s.orders.map((o) => (o.orderId === orderId ? { ...o, status } : o));
  writeState(s);
  return s.orders;
}

export function saveCustomBlueprintRequest(reqObj) {
  const s = readState();
  const entry = { ...reqObj, status: 'AWAITING_PAYMENT', savedAt: new Date().toISOString() };
  s.customRequests = [entry, ...(s.customRequests || []).filter((x) => x.ticketId !== entry.ticketId)].slice(0, 50);
  writeState(s);
  return entry;
}

export function updateCustomRequestStatus(ticketId, status) {
  const s = readState();
  s.customRequests = (s.customRequests || []).map((r) => (r.ticketId === ticketId ? { ...r, status } : r));
  writeState(s);
  return s.customRequests;
}

export function savePriceOverride(slug, priceInr) {
  const s = readState();
  s.priceOverrides[slug] = Math.max(0, Number(priceInr) || 0);
  writeState(s);
  return s.priceOverrides;
}

export function getTotalLocalMetrics() {
  const s = readState();
  const totalViews = Object.values(s.views).reduce((a, b) => a + b, 0);
  const totalDownloads = Object.values(s.downloads).reduce((a, b) => a + b, 0);
  const pendingOrders = s.orders.length;
  const pendingRevenue = s.orders.reduce((a, o) => a + (Number(o.totalInr) || 0), 0);
  return {
    totalViews,
    totalDownloads,
    pendingOrders,
    pendingRevenue,
    views: s.views,
    downloads: s.downloads,
    orders: s.orders,
    customRequests: s.customRequests || [],
    priceOverrides: s.priceOverrides
  };
}
