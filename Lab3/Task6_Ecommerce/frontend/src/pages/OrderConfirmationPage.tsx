import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckIcon, InfoIcon } from '../components/ui/Icons';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { formatCurrency, formatDate } from '../lib/format';
import { getOrderSnapshot } from '../lib/orderStorage';

export function OrderConfirmationPage() {
  const { orderId = '' } = useParams<{ orderId: string }>();
  const snapshot = useMemo(() => getOrderSnapshot(orderId), [orderId]);
  useDocumentTitle('Order confirmed');

  const firstName = snapshot?.shipping.name.trim().split(/\s+/)[0] ?? '';

  return (
    <div className="container page-section">
      <div className="confirmation-card">
        <div className="confirmation-icon" aria-hidden="true">
          <CheckIcon />
        </div>
        <p className="eyebrow">Order confirmed</p>
        <h1 className="section-heading mb-2">
          {firstName ? `Thank you, ${firstName}.` : 'Thank you for your order.'}
        </h1>
        <p className="section-lead mx-auto mb-3">
          Your order was placed successfully. Keep the reference below in case you need it.
        </p>
        <p className="order-reference mb-4">
          <span>Order reference</span>
          <code>{orderId}</code>
        </p>

        {snapshot ? (
          <>
            <div className="confirmation-meta">
              <div>
                <span className="meta-label">Placed</span>
                <strong>{formatDate(snapshot.createdAt)}</strong>
              </div>
              <div>
                <span className="meta-label">Ships to</span>
                <strong>{snapshot.shipping.name}</strong>
                <span>
                  {snapshot.shipping.address}, {snapshot.shipping.city}{' '}
                  {snapshot.shipping.postalCode}
                </span>
              </div>
            </div>

            <div className="confirmation-items">
              <h2 className="h5 mb-3">Order summary</h2>
              <ul>
                {snapshot.items.map((item) => (
                  <li key={item.id}>
                    <span>
                      {item.name} <span className="checkout-lines__qty">× {item.quantity}</span>
                    </span>
                    <span>{formatCurrency(item.lineTotal)}</span>
                  </li>
                ))}
              </ul>
              <div className="summary-row">
                <span>Subtotal</span>
                <span>{formatCurrency(snapshot.subtotal)}</span>
              </div>
              <div className="summary-row">
                <span>Shipping</span>
                <span>{formatCurrency(snapshot.shippingCost)}</span>
              </div>
              <div className="summary-row summary-row--total">
                <span>Total</span>
                <span>{formatCurrency(snapshot.total)}</span>
              </div>
            </div>

            <p className="confirmation-note">
              This confirmation is stored in this browser because the demo API does not expose
              an order-history endpoint.
            </p>
          </>
        ) : (
          <div className="alert alert-info text-start" role="status">
            <div className="d-flex gap-2">
              <InfoIcon className="icon-sm flex-shrink-0" />
              <div>
                <strong>Order details are not available in this browser.</strong>
                <p className="mb-0 mt-1">
                  The order was still submitted if you saw this page after checkout. Order
                  history is stored by the API but it is not exposed through a public
                  endpoint in this demo.
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="d-flex flex-wrap justify-content-center gap-2 mt-4">
          <Link className="btn btn-ink" to="/">
            Continue shopping
          </Link>
          <Link className="btn btn-outline-ink" to="/cart">
            View cart
          </Link>
        </div>
      </div>
    </div>
  );
}
