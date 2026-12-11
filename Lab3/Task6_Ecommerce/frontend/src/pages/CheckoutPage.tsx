import { useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../api/client';
import { queryKeys } from '../api/queries';
import { FormField } from '../components/ui/FormField';
import { EmptyState } from '../components/ui/EmptyState';
import { ErrorState } from '../components/ui/ErrorState';
import { CheckoutSkeleton } from '../components/ui/Skeletons';
import {
  CartIcon,
  ChevronLeftIcon,
  CreditCardIcon,
  InfoIcon,
} from '../components/ui/Icons';
import { useCartSummary } from '../hooks/useCartSummary';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useForm } from '../hooks/useForm';
import { getErrorDetails, getErrorMessage } from '../lib/errors';
import { formatCurrency } from '../lib/format';
import { saveOrderSnapshot } from '../lib/orderStorage';
import { useAuth } from '../providers/AuthProvider';
import { useToast } from '../providers/ToastProvider';
import type {
  CartItem,
  CheckoutPayload,
  CheckoutResponse,
  OrderSnapshot,
} from '../types/api';

type CheckoutFormValues = {
  name: string;
  address: string;
  city: string;
  postalCode: string;
  cardNumber: string;
  expiry: string;
  cvv: string;
};

function formatCardNumber(value: string): string {
  return value
    .replace(/\D/g, '')
    .slice(0, 19)
    .replace(/(\d{4})(?=\d)/g, '$1 ');
}

function formatExpiry(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 4);
  return digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
}

function validateCheckout(values: CheckoutFormValues) {
  const errors: Partial<Record<keyof CheckoutFormValues, string>> = {};

  if (!values.name.trim()) {
    errors.name = 'Enter the recipient’s full name.';
  }
  if (!values.address.trim()) {
    errors.address = 'Enter a street address.';
  }
  if (!values.city.trim()) {
    errors.city = 'Enter a city.';
  }
  if (!values.postalCode.trim()) {
    errors.postalCode = 'Enter a postal code.';
  }

  const cardDigits = values.cardNumber.replace(/\s+/g, '');
  if (!/^\d{13,19}$/.test(cardDigits)) {
    errors.cardNumber = 'Enter a card number with 13 to 19 digits.';
  }
  if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(values.expiry)) {
    errors.expiry = 'Use the MM/YY format.';
  } else {
    const [month, year] = values.expiry.split('/').map(Number);
    const expiryDate = new Date(2000 + year, month, 0, 23, 59, 59);
    if (expiryDate.getTime() < Date.now()) {
      errors.expiry = 'That expiry date has passed.';
    }
  }
  if (!/^\d{3,4}$/.test(values.cvv)) {
    errors.cvv = 'Enter a 3 or 4 digit CVV.';
  }

  return errors;
}

export function CheckoutPage() {
  useDocumentTitle('Checkout');
  const cart = useCartSummary();
  const { session } = useAuth();
  const { pushToast } = useToast();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const pendingSnapshot = useRef<OrderSnapshot | null>(null);

  const checkoutMutation = useMutation<CheckoutResponse, Error, CheckoutPayload>({
    mutationFn: (payload) => api.checkout(payload),
    onSuccess: (result) => {
      const snapshot = pendingSnapshot.current;
      if (snapshot) {
        saveOrderSnapshot({ ...snapshot, orderId: result.orderId });
      }
      queryClient.setQueryData<CartItem[]>(queryKeys.cart, []);
      pushToast('Order placed. Thank you!');
      navigate(`/order-confirmation/${result.orderId}`, { replace: true });
    },
  });

  const placeOrder = (values: CheckoutFormValues) => {
    const shipping: CheckoutPayload = {
      name: values.name.trim(),
      address: values.address.trim(),
      city: values.city.trim(),
      postalCode: values.postalCode.trim(),
    };

    pendingSnapshot.current = {
      orderId: '',
      createdAt: new Date().toISOString(),
      shipping,
      items: cart.lines.map((line) => ({
        id: line.product.id,
        name: line.product.name,
        price: line.product.price,
        quantity: line.quantity,
        lineTotal: line.lineTotal,
      })),
      subtotal: cart.subtotal,
      shippingCost: cart.shipping,
      total: cart.total,
    };

    checkoutMutation.mutate(shipping);
  };

  const form = useForm<CheckoutFormValues>({
    initialValues: {
      name: session?.name ?? '',
      address: '',
      city: '',
      postalCode: '',
      cardNumber: '',
      expiry: '',
      cvv: '',
    },
    validate: validateCheckout,
    onSubmit: placeOrder,
  });

  if (cart.isLoading) {
    return <CheckoutSkeleton />;
  }

  if (cart.isError) {
    return (
      <div className="container page-section">
        <ErrorState
          title="Checkout could not load"
          error={cart.error}
          onRetry={() => {
            void cart.cartQuery.refetch();
            void cart.productsQuery.refetch();
          }}
          isRetrying={cart.cartQuery.isFetching || cart.productsQuery.isFetching}
        />
      </div>
    );
  }

  if (cart.lines.length === 0) {
    return (
      <div className="container page-section">
        <EmptyState
          icon={<CartIcon />}
          title="Your cart is empty"
          description="Add something to your cart before checking out. Shipping details are only needed once there is an order to send."
        >
          <Link className="btn btn-ink" to="/">
            Browse products
          </Link>
        </EmptyState>
      </div>
    );
  }

  const details = getErrorDetails(checkoutMutation.error);

  return (
    <div className="container page-section">
      <div className="mb-4">
        <Link className="back-link" to="/cart">
          <ChevronLeftIcon className="icon-sm" />
          Back to cart
        </Link>
        <p className="eyebrow mt-3 mb-1">Last step</p>
        <h1 className="section-heading mb-1">Checkout</h1>
        <p className="section-lead mb-0">
          Enter shipping details and place the order. Card fields below are a demo and are
          never sent to the server.
        </p>
      </div>

      <div className="row g-4 align-items-start">
        <div className="col-lg-7">
          <form
            ref={form.formRef}
            className="summary-card checkout-form"
            onSubmit={form.handleSubmit}
            noValidate
          >
            <h2 className="h5 mb-3">Shipping details</h2>
            <div className="row g-3">
              <div className="col-12">
                <FormField
                  fieldId="checkout-name"
                  label="Full name"
                  name="name"
                  autoComplete="name"
                  placeholder="Jane Doe"
                  value={form.values.name}
                  onChange={(event) => form.setField('name', event.target.value)}
                  error={form.errors.name}
                  required
                />
              </div>
              <div className="col-12">
                <FormField
                  fieldId="checkout-address"
                  label="Street address"
                  name="address"
                  autoComplete="street-address"
                  placeholder="123 Market Street"
                  value={form.values.address}
                  onChange={(event) => form.setField('address', event.target.value)}
                  error={form.errors.address}
                  required
                />
              </div>
              <div className="col-sm-6">
                <FormField
                  fieldId="checkout-city"
                  label="City"
                  name="city"
                  autoComplete="address-level2"
                  placeholder="Lahore"
                  value={form.values.city}
                  onChange={(event) => form.setField('city', event.target.value)}
                  error={form.errors.city}
                  required
                />
              </div>
              <div className="col-sm-6">
                <FormField
                  fieldId="checkout-postal"
                  label="Postal code"
                  name="postalCode"
                  autoComplete="postal-code"
                  placeholder="54000"
                  value={form.values.postalCode}
                  onChange={(event) => form.setField('postalCode', event.target.value)}
                  error={form.errors.postalCode}
                  required
                />
              </div>
            </div>

            <div className="payment-section">
              <h2 className="h5 mb-2">
                <CreditCardIcon className="icon-sm me-2" />
                Payment details
              </h2>
              <div className="checkout-demo-note mb-3">
                <InfoIcon className="icon-sm" />
                <span>
                  Demo only. These fields are validated in the browser and never sent,
                  stored, or charged.
                </span>
              </div>
              <div className="row g-3">
                <div className="col-12">
                  <FormField
                    fieldId="checkout-card"
                    label="Card number"
                    name="cardNumber"
                    inputMode="numeric"
                    autoComplete="cc-number"
                    placeholder="4242 4242 4242 4242"
                    maxLength={23}
                    value={form.values.cardNumber}
                    onChange={(event) =>
                      form.setField('cardNumber', formatCardNumber(event.target.value))
                    }
                    error={form.errors.cardNumber}
                    required
                  />
                </div>
                <div className="col-sm-6">
                  <FormField
                    fieldId="checkout-expiry"
                    label="Expiry date"
                    name="expiry"
                    inputMode="numeric"
                    autoComplete="cc-exp"
                    placeholder="MM/YY"
                    maxLength={5}
                    value={form.values.expiry}
                    onChange={(event) =>
                      form.setField('expiry', formatExpiry(event.target.value))
                    }
                    error={form.errors.expiry}
                    required
                  />
                </div>
                <div className="col-sm-6">
                  <FormField
                    fieldId="checkout-cvv"
                    label="CVV"
                    name="cvv"
                    inputMode="numeric"
                    autoComplete="cc-csc"
                    placeholder="123"
                    maxLength={4}
                    value={form.values.cvv}
                    onChange={(event) =>
                      form.setField('cvv', event.target.value.replace(/\D/g, '').slice(0, 4))
                    }
                    error={form.errors.cvv}
                    required
                  />
                </div>
              </div>
            </div>

            {checkoutMutation.isError && (
              <div className="alert alert-danger mt-4" role="alert">
                <strong>Your order was not placed.</strong>
                <p className="mb-1 mt-1">{getErrorMessage(checkoutMutation.error)}</p>
                {details.length > 0 && (
                  <ul className="error-details mb-1">
                    {details.map((detail, index) => (
                      <li key={`${detail}-${index}`}>{detail}</li>
                    ))}
                  </ul>
                )}
                <span className="small">Your cart has not been cleared. You can try again.</span>
              </div>
            )}

            <button
              type="submit"
              className="btn btn-ink btn-lg w-100 mt-4"
              disabled={checkoutMutation.isPending}
            >
              {checkoutMutation.isPending ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />
                  Placing order…
                </>
              ) : (
                `Place order · ${formatCurrency(cart.total)}`
              )}
            </button>
          </form>
        </div>

        <div className="col-lg-5">
          <aside className="summary-card order-summary-sticky" aria-label="Order summary">
            <h2 className="h5 mb-3">Order summary</h2>
            <ul className="checkout-lines">
              {cart.lines.map((line) => (
                <li key={line.productId}>
                  <span>
                    {line.product.name} <span className="checkout-lines__qty">× {line.quantity}</span>
                  </span>
                  <span>{formatCurrency(line.lineTotal)}</span>
                </li>
              ))}
            </ul>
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
            <p className="summary-note">
              Shipping is a flat $5. No taxes or hidden fees are added in this demo.
            </p>
          </aside>
        </div>
      </div>
    </div>
  );
}
