import { useMemo } from 'react';
import { useCartQuery, useProductsQuery } from '../api/queries';
import type { CartLine } from '../types/api';

export const SHIPPING_COST = 5;

export function useCartSummary() {
  const cartQuery = useCartQuery();
  const productsQuery = useProductsQuery();

  const lines = useMemo<CartLine[]>(() => {
    if (!cartQuery.data || !productsQuery.data) {
      return [];
    }
    const productsById = new Map(
      productsQuery.data.map((product) => [product.id, product]),
    );
    return cartQuery.data.map((item) => {
      const product = productsById.get(item.productId) ?? {
        id: item.productId,
        name: 'Unavailable product',
        price: 0,
      };
      return {
        ...item,
        product,
        lineTotal: Number((product.price * item.quantity).toFixed(2)),
      };
    });
  }, [cartQuery.data, productsQuery.data]);

  const itemCount = useMemo(
    () => cartQuery.data?.reduce((total, item) => total + item.quantity, 0) ?? 0,
    [cartQuery.data],
  );

  const subtotal = useMemo(
    () => Number(lines.reduce((total, line) => total + line.lineTotal, 0).toFixed(2)),
    [lines],
  );
  const shipping = lines.length > 0 ? SHIPPING_COST : 0;
  const total = Number((subtotal + shipping).toFixed(2));

  const isLoading = cartQuery.isPending || productsQuery.isPending;
  const isError =
    (cartQuery.isError && !cartQuery.data) ||
    (productsQuery.isError && !productsQuery.data);
  const error = cartQuery.error ?? productsQuery.error;

  return {
    cartQuery,
    productsQuery,
    lines,
    itemCount,
    subtotal,
    shipping,
    total,
    isLoading,
    isError,
    error,
  };
}
