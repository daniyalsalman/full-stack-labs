import { Link } from 'react-router-dom';
import { useRemoveFromCartMutation, useUpdateCartItemMutation } from '../api/mutations';
import { QuantityStepper } from '../components/cart/QuantityStepper';
import { ProductArt } from '../components/product/ProductArt';
import { EmptyState } from '../components/ui/EmptyState';
import { ErrorState } from '../components/ui/ErrorState';
import { CartPageSkeleton } from '../components/ui/Skeletons';
import { ArrowRightIcon, CartIcon, RefreshIcon, TrashIcon } from '../components/ui/Icons';
import { getProductContent } from '../data/productContent';
import { useCartSummary } from '../hooks/useCartSummary';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { getErrorMessage } from '../lib/errors';
import { formatCurrency } from '../lib/format';
import { useToast } from '../providers/ToastProvider';
import type { CartLine } from '../types/api';

export function CartPage() {
  useDocumentTitle('Your cart');
  const cart = useCartSummary();
  const updateMutation = useUpdateCartItemMutation();
  const removeMutation = useRemoveFromCartMutation();
  const { pushToast } = useToast();

  const isBusy = updateMutation.isPending || removeMutation.isPending;
  const retry = () => {
    void cart.cartQuery.refetch();
    void cart.productsQuery.refetch();
  };

  const changeQuantity = (line: CartLine, quantity: number) => {
    if (quantity < 1 || quantity > 99 || quantity === line.quantity) {
      return;
    }
    updateMutation.mutate(
      { productId: line.productId, quantity },
      {
        onError: (error) => pushToast(getErrorMessage(error), 'danger'),
      },
    );
  };

  const removeLine = (line: CartLine) => {
    removeMutation.mutate(line.productId, {
      onSuccess: () => pushToast(`${line.product.name} was removed from your cart.`, 'info'),
      onError: (error) => pushToast(getErrorMessage(error), 'danger'),
    });
  };

  if (cart.isLoading) {
    return <CartPageSkeleton />;
  }

  if (cart.isError) {
    return (
      <div className="container page-section">
        <ErrorState
          title="Your cart could not load"
          error={cart.error}
          onRetry={retry}
          isRetrying={cart.cartQuery.isFetching || cart.productsQuery.isFetching}
        />
      </div>
    );
  }

  const isEmpty = cart.cartQuery.data?.length === 0;
  const hasRefreshError = cart.cartQuery.isError || cart.productsQuery.isError;

  if (isEmpty) {
    return (
      <div className="container page-section">
        <EmptyState
          icon={<CartIcon />}
          title="Your cart is empty"
          description="Browse the collection and add something useful. Your cart is shared with the demo API, so it will be waiting when you return."
        >
          <Link className="btn btn-ink" to="/">
            Shop the collection
            <ArrowRightIcon className="btn-icon btn-icon--after" />
          </Link>
        </EmptyState>
      </div>
    );
  }

  return (
    <div className="container page-section">
      <div className="d-flex flex-column flex-sm-row align-items-sm-end justify-content-between gap-3 mb-4">
        <div>
          <p className="eyebrow">Almost there</p>
          <h1 className="section-heading mb-1">Your cart</h1>
          <p className="section-lead mb-0">
            {cart.itemCount} {cart.itemCount === 1 ? 'item' : 'items'} ready for checkout.
          </p>
        </div>
        <Link className="btn btn-link-ink" to="/">
          Continue shopping
          <ArrowRightIcon className="btn-icon btn-icon--after" />
        </Link>
      </div>

      {hasRefreshError && (
        <div className="alert alert-warning d-flex flex-wrap align-items-center gap-2" role="alert">
          <RefreshIcon className="icon-sm" />
          <span className="flex-grow-1">
            We could not refresh the latest cart details. The totals below may be slightly out
            of date.
          </span>
          <button type="button" className="btn btn-sm btn-outline-ink" onClick={retry}>
            Retry
          </button>
        </div>
      )}

      <div className="row g-4 align-items-start">
        <div className="col-lg-8">
          <div className="cart-lines">
            {cart.lines.map((line) => {
              const content = getProductContent(line.product.id);
              return (
                <article className="cart-line" key={line.productId}>
                  <Link
                    className="cart-line__media"
                    to={`/products/${line.product.id}`}
                    aria-label={`View ${line.product.name}`}
                  >
                    <ProductArt kind={content.art} size="sm" />
                  </Link>
                  <div className="cart-line__info">
                    <h2 className="h5 mb-1">
                      <Link to={`/products/${line.product.id}`}>{line.product.name}</Link>
                    </h2>
                    <p className="mb-2">
                      {formatCurrency(line.product.price)} each · {content.category}
                    </p>
                    <button
                      type="button"
                      className="link-button link-button--danger"
                      onClick={() => removeLine(line)}
                      disabled={isBusy}
                    >
                      <TrashIcon className="link-button__icon" />
                      Remove
                    </button>
                  </div>
                  <div className="cart-line__qty">
                    <QuantityStepper
                      value={line.quantity}
                      onChange={(next) => changeQuantity(line, next)}
                      label={`Quantity for ${line.product.name}`}
                      disabled={isBusy}
                    />
                  </div>
                  <div className="cart-line__total">{formatCurrency(line.lineTotal)}</div>
                </article>
              );
            })}
          </div>
        </div>

        <div className="col-lg-4">
          <div className="summary-card order-summary-sticky">
            <h2 className="h5 mb-3">Order summary</h2>
            <div className="summary-row">
              <span>Subtotal</span>
              <span>{formatCurrency(cart.subtotal)}</span>
            </div>
            <div className="summary-row">
              <span>Shipping</span>
              <span>{formatCurrency(cart.shipping)}</span>
            </div>
            <div className="summary-row summary-row--total">
              <span>Total</span>
              <span>{formatCurrency(cart.total)}</span>
            </div>
            <p className="summary-note">Flat $5 shipping on every order. Taxes are not applied in this demo.</p>
            <Link className="btn btn-ink btn-lg w-100" to="/checkout">
              Proceed to checkout
              <ArrowRightIcon className="btn-icon btn-icon--after" />
            </Link>
            <div className="summary-badges">
              <span>Guest checkout</span>
              <span>No account needed</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
