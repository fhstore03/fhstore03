import { OrderRecord, Product } from '../types';

export const STOCK_DEDUCTED_TAG = '[Stok düşüldü]';
export const STOCK_RESTORED_TAG = '[Stok iade edildi]';

export const CONFIRMED_ORDER_STATUSES = new Set(['preparing', 'shipped', 'completed']);

export interface StockAdjustment {
  productId: string;
  productTitle: string;
  quantity: number;
}

export function isOrderConfirmedStatus(status: string): boolean {
  return CONFIRMED_ORDER_STATUSES.has(status);
}

export function isOrderStockDeducted(adminNote: string): boolean {
  return adminNote.includes(STOCK_DEDUCTED_TAG);
}

export function isOrderStockRestored(adminNote: string): boolean {
  return adminNote.includes(STOCK_RESTORED_TAG);
}

export function stripStockTags(adminNote: string): string {
  return adminNote
    .replaceAll(STOCK_DEDUCTED_TAG, '')
    .replaceAll(STOCK_RESTORED_TAG, '')
    .replace(/\s*·\s*·\s*/g, ' · ')
    .replace(/^[\s·-]+|[\s·-]+$/g, '')
    .trim();
}

export function applyStockTag(
  adminNote: string,
  tag: typeof STOCK_DEDUCTED_TAG | typeof STOCK_RESTORED_TAG
): string {
  const base = stripStockTags(adminNote);
  const combined = base ? `${base} · ${tag}` : tag;
  return combined.slice(0, 500);
}

function normalizeText(value: string): string {
  return value
    .toLocaleLowerCase('tr-TR')
    .replace(/\s+/g, ' ')
    .trim();
}

function stripVariantSuffix(rawTitle: string): string {
  return rawTitle.replace(/\s*\([^)]*\)\s*$/, '').trim();
}

function parseSummarySegment(segment: string): { rawTitle: string; quantity: number } | null {
  const cleaned = segment.trim();
  if (!cleaned) return null;

  // Pattern: "Product Name (Variant) x2" or "Product Name × 2"
  const trailingQtyMatch = cleaned.match(/^(.*?)\s*[x×]\s*(\d+)$/i);
  if (trailingQtyMatch) {
    const qty = Math.max(1, parseInt(trailingQtyMatch[2], 10));
    const title = trailingQtyMatch[1].trim();
    if (title) return { rawTitle: title, quantity: qty };
  }

  // Pattern: "2x Product Name" or "2 × Product Name"
  const leadingQtyMatch = cleaned.match(/^(\d+)\s*[x×]\s*(.+)$/i);
  if (leadingQtyMatch) {
    const qty = Math.max(1, parseInt(leadingQtyMatch[1], 10));
    const title = leadingQtyMatch[2].trim();
    if (title) return { rawTitle: title, quantity: qty };
  }

  // Pattern: "Product Name (2 adet)"
  const adetMatch = cleaned.match(/^(.*?)\s*\(?\s*(\d+)\s*adet\s*\)?$/i);
  if (adetMatch) {
    const qty = Math.max(1, parseInt(adetMatch[2], 10));
    const title = adetMatch[1].trim();
    if (title) return { rawTitle: title, quantity: qty };
  }

  return { rawTitle: cleaned, quantity: 1 };
}

function findMatchingProduct(
  rawTitle: string,
  catalog: Product[]
): Product | null {
  const fullNorm = normalizeText(rawTitle);
  const baseNorm = normalizeText(stripVariantSuffix(rawTitle));
  if (!fullNorm && !baseNorm) return null;

  // 1. Exact title match (full or without trailing variant parentheses)
  const exact = catalog.find((p) => {
    const pNorm = normalizeText(p.title);
    return pNorm === baseNorm || pNorm === fullNorm;
  });
  if (exact) return exact;

  // 2. Longest startsWith / includes match so short names don't hijack longer products
  const sorted = [...catalog].sort((a, b) => b.title.length - a.title.length);
  const prefix = sorted.find((p) => {
    const pNorm = normalizeText(p.title);
    return pNorm.length >= 3 && (baseNorm.startsWith(pNorm) || pNorm.startsWith(baseNorm));
  });
  if (prefix) return prefix;

  const partial = sorted.find((p) => {
    const pNorm = normalizeText(p.title);
    return pNorm.length >= 4 && (fullNorm.includes(pNorm) || pNorm.includes(baseNorm));
  });
  return partial ?? null;
}

/**
 * Resolves exact product IDs and quantities to deduct/restore for an order.
 * Supports single-product orders (prioritizing primaryProductId even if renamed)
 * and multi-item cart orders parsed from itemsSummary, aggregating duplicate products.
 */
export function resolveOrderStockAdjustments(
  order: Pick<OrderRecord, 'primaryProductId' | 'itemsSummary' | 'itemCount'>,
  catalog: Product[]
): StockAdjustment[] {
  const liveCatalog = catalog.filter((p) => p.ownerId !== 'preview');
  const pool = liveCatalog.length > 0 ? liveCatalog : catalog;
  const fallbackQty = Math.max(1, Math.round(Number(order.itemCount) || 1));

  const aggregated = new Map<string, StockAdjustment>();
  const addAdjustment = (productId: string, productTitle: string, quantity: number) => {
    if (!productId || quantity <= 0) return;
    const existing = aggregated.get(productId);
    if (existing) {
      existing.quantity += quantity;
    } else {
      aggregated.set(productId, { productId, productTitle, quantity });
    }
  };

  const segments = (order.itemsSummary || '')
    .split(/[\n,;]+/)
    .map((s) => s.trim())
    .filter(Boolean);

  // Single-item order: prefer primaryProductId directly (immune to product title renames)
  if (segments.length <= 1 && order.primaryProductId) {
    const parsedSingle = segments[0] ? parseSummarySegment(segments[0]) : null;
    const qty = parsedSingle?.quantity ?? fallbackQty;
    const matched = pool.find((p) => p.id === order.primaryProductId);
    addAdjustment(
      order.primaryProductId,
      matched?.title || stripVariantSuffix(parsedSingle?.rawTitle || 'Ürün'),
      qty
    );
    return Array.from(aggregated.values());
  }

  let matchedAnyFromSummary = false;
  for (const segment of segments) {
    const parsed = parseSummarySegment(segment);
    if (!parsed) continue;
    const matched = findMatchingProduct(parsed.rawTitle, pool);
    if (matched) {
      addAdjustment(matched.id, matched.title, parsed.quantity);
      matchedAnyFromSummary = true;
    }
  }

  // Fallback to primaryProductId if summary items couldn't be matched
  if (!matchedAnyFromSummary && order.primaryProductId) {
    const matched = pool.find((p) => p.id === order.primaryProductId);
    addAdjustment(
      order.primaryProductId,
      matched?.title || 'Sipariş Ürünü',
      fallbackQty
    );
  }

  return Array.from(aggregated.values());
}
