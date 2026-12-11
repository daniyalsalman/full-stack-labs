import { Link } from 'react-router-dom';
import { getProductContent } from '../../data/productContent';
import { useAddToCart } from '../../hooks/useAddToCart';
import { formatCurrency } from '../../lib/format';
import type { Product } from '../../types/api';
import { ProductArt } from './ProductArt';

export function ProductCard({ product }: { product: Product }) {
  const content = getProductContent(product.id);
  const { addToCart, isPending, isAdding } = useAddToCart();

  return (
    <article className="card product-card h-100">
      <Link
        to={`/products/${product.id}`}
        className="product-card__media"
        aria-label={`View ${product.name}`}
      >
        <ProductArt kind={content.art} size="md" />
        <span className="product-card__category">{content.category}</span>
      </Link>
      <div className="card-body d-flex flex-column">
        <h3 className="h5 product-card__title">
          <Link to={`/products/${product.id}`}>{product.name}</Link>
        </h3>
        <p className="product-card__tagline">{content.tagline}</p>
        <div className="d-flex align-items-center justify-content-between gap-2 mt-auto pt-3">
          <span className="price">{formatCurrency(product.price)}</span>
          <button
            type="button"
            className="btn btn-ink btn-sm"
            onClick={() => addToCart(product)}
            disabled={isPending}
          >
            {isAdding(product.id) ? (
              <>
                <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />
                Adding…
              </>
            ) : (
              'Add to cart'
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
