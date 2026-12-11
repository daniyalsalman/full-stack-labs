import { useQuery } from '@tanstack/react-query';
import { api } from './client';
import type { CartItem, Product } from '../types/api';

export const queryKeys = {
  products: ['products'] as const,
  cart: ['cart'] as const,
};

export function useProductsQuery() {
  return useQuery<Product[]>({
    queryKey: queryKeys.products,
    queryFn: ({ signal }) => api.getProducts(signal),
    staleTime: 5 * 60 * 1000,
  });
}

export function useCartQuery() {
  return useQuery<CartItem[]>({
    queryKey: queryKeys.cart,
    queryFn: ({ signal }) => api.getCart(signal),
    staleTime: 15 * 1000,
  });
}
