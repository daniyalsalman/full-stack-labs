import { useAddToCartMutation } from '../api/mutations';
import { getErrorMessage } from '../lib/errors';
import { useToast } from '../providers/ToastProvider';
import type { Product } from '../types/api';

export function useAddToCart() {
  const mutation = useAddToCartMutation();
  const { pushToast } = useToast();

  const addToCart = (product: Product) => {
    mutation.mutate(product.id, {
      onSuccess: () => pushToast(`${product.name} was added to your cart.`),
      onError: (error) => pushToast(getErrorMessage(error), 'danger'),
    });
  };

  return {
    addToCart,
    isPending: mutation.isPending,
    isAdding: (productId: string) =>
      mutation.isPending && mutation.variables === productId,
  };
}
