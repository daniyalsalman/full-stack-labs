import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from './client';
import { queryKeys } from './queries';
import type { CartItem } from '../types/api';

interface UpdateCartItemVariables {
  productId: string;
  quantity: number;
}

interface CartMutationContext {
  previous?: CartItem[];
}

export function useAddToCartMutation() {
  const queryClient = useQueryClient();

  return useMutation<CartItem[], Error, string>({
    mutationFn: (productId) => api.addToCart(productId),
    onSuccess: (cart) => {
      queryClient.setQueryData<CartItem[]>(queryKeys.cart, cart);
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.cart });
    },
  });
}

export function useUpdateCartItemMutation() {
  const queryClient = useQueryClient();

  return useMutation<CartItem[], Error, UpdateCartItemVariables, CartMutationContext>({
    mutationFn: ({ productId, quantity }) => api.updateCartItem(productId, quantity),
    onMutate: async ({ productId, quantity }) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.cart });
      const previous = queryClient.getQueryData<CartItem[]>(queryKeys.cart);
      if (previous) {
        queryClient.setQueryData<CartItem[]>(
          queryKeys.cart,
          previous.map((item) =>
            item.productId === productId ? { ...item, quantity } : item,
          ),
        );
      }
      return { previous };
    },
    onError: (_error, _variables, context) => {
      if (context?.previous) {
        queryClient.setQueryData<CartItem[]>(queryKeys.cart, context.previous);
      }
    },
    onSuccess: (cart) => {
      queryClient.setQueryData<CartItem[]>(queryKeys.cart, cart);
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.cart });
    },
  });
}

export function useRemoveFromCartMutation() {
  const queryClient = useQueryClient();

  return useMutation<CartItem[], Error, string, CartMutationContext>({
    mutationFn: (productId) => api.removeFromCart(productId),
    onMutate: async (productId) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.cart });
      const previous = queryClient.getQueryData<CartItem[]>(queryKeys.cart);
      if (previous) {
        queryClient.setQueryData<CartItem[]>(
          queryKeys.cart,
          previous.filter((item) => item.productId !== productId),
        );
      }
      return { previous };
    },
    onError: (_error, _productId, context) => {
      if (context?.previous) {
        queryClient.setQueryData<CartItem[]>(queryKeys.cart, context.previous);
      }
    },
    onSuccess: (cart) => {
      queryClient.setQueryData<CartItem[]>(queryKeys.cart, cart);
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.cart });
    },
  });
}
