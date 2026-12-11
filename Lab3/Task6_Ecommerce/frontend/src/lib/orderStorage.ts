import type { OrderSnapshot } from '../types/api';

const ORDER_KEY_PREFIX = 'shopease.order.';

export function saveOrderSnapshot(snapshot: OrderSnapshot): void {
  try {
    window.sessionStorage.setItem(
      `${ORDER_KEY_PREFIX}${snapshot.orderId}`,
      JSON.stringify(snapshot),
    );
  } catch {
    // Session storage can be unavailable in private browsing; the confirmation
    // page falls back to a generic success message in that case.
  }
}

export function getOrderSnapshot(orderId: string): OrderSnapshot | null {
  try {
    const raw = window.sessionStorage.getItem(`${ORDER_KEY_PREFIX}${orderId}`);
    if (!raw) {
      return null;
    }
    const parsed = JSON.parse(raw) as Partial<OrderSnapshot>;
    if (
      typeof parsed.orderId !== 'string' ||
      parsed.orderId !== orderId ||
      !Array.isArray(parsed.items) ||
      !parsed.shipping ||
      typeof parsed.shipping.name !== 'string' ||
      typeof parsed.subtotal !== 'number' ||
      typeof parsed.shippingCost !== 'number' ||
      typeof parsed.total !== 'number' ||
      typeof parsed.createdAt !== 'string'
    ) {
      return null;
    }
    return parsed as OrderSnapshot;
  } catch {
    return null;
  }
}
