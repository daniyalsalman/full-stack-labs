import { Link, useParams } from 'react-router-dom';
import { useProductsQuery } from '../api/queries';
import { ProductArt } from '../components/product/ProductArt';
import { ProductCard } from '../components/product/ProductCard';
import { ErrorState } from '../components/ui/ErrorState';
import { ProductPageSkeleton } from '../components/ui/Skeletons';
import {
  CheckIcon,
  ChevronLeftIcon,
  SearchIcon,
  TruckIcon,
} from '../components/ui/Icons';
import { getProductContent } from '../data/productContent';
import { useAddToCart } from '../hooks/useAddToCart';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { formatCurrency } from '../lib/format';

export function ProductPage() {
  const { productId = '' } = useParams<{ productId: string }>();
  const productsQuery = useProductsQuery();
  const { addToCart, isPending, isAdding } = useAddToCart();

  const product = productsQuery.data?.find((entry) => entry.id === productId);
  const content = product ? getProductContent(product.id) : null;
  useDocumentTitle(product?.name ?? 'Product');

  if (productsQuery.isPending) {
    return <ProductPageSkeleton />;
  }

  if (productsQuery.isError) {
    return (
      <div className="container page-section">
        <ErrorState
          title="This product could not load"
          error={productsQuery.error}
          onRetry={() => void productsQuery.refetch()}
          isRetrying={productsQuery.isFetching}
        />
      </div>
    );
  }

  if (!product || !content) {
    return (
      <div className="container page-section">
        <div className="state-panel state-panel--empty text-center">
          <span className="state-panel__icon" aria-hidden="true">
            <SearchIcon />
          </span>
          <h1 className="h3 mb-2">We could not find that product</h1>
          <p className="text-muted mb-4">
            It may have been removed, or the link may be incorrect. The rest of the
            collection is still here.
          </p>
          <Link className="btn btn-ink" to="/">
            Back to the shop
          </Link>
        </div>
      </div>
    );
  }

  const relatedProducts = (productsQuery.data ?? [])
    .filter((entry) => entry.id !== product.id)
    .slice(0, 3);

  return (
    <div className="container page-section">
      <nav aria-label="Breadcrumb" className="mb-4">
        <ol className="breadcrumb site-breadcrumb mb-0">
          <li className="breadcrumb-item">
            <Link to="/">Shop</Link>
          </li>
          <li className="breadcrumb-item">
            <Link to="/#products">{content.category}</Link>
          </li>
          <li className="breadcrumb-item active" aria-current="page">
            {product.name}
          </li>
        </ol>
      </nav>

      <div className="row g-5 align-items-start">
        <div className="col-lg-6">
          <ProductArt kind={content.art} size="lg" />
        </div>

        <div className="col-lg-6">
          <p className="eyebrow">{content.category}</p>
          <h1 className="product-title">{product.name}</h1>
          <p className="product-lead">{content.description}</p>
          <p className="product-price">{formatCurrency(product.price)}</p>
          <p className="product-shipping">
            <TruckIcon className="icon-sm" />
            Flat $5 shipping. Added to the same cart as everything else.
          </p>

          <div className="d-flex flex-wrap gap-2 mt-4">
            <button
              type="button"
              className="btn btn-ink btn-lg"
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
            <Link className="btn btn-outline-ink btn-lg" to="/cart">
              View cart
            </Link>
          </div>

          <div className="product-highlights">
            <h2 className="h5 mb-3">What you get</h2>
            <ul className="check-list">
              {content.highlights.map((highlight) => (
                <li key={highlight}>
                  <CheckIcon className="icon-sm" />
                  {highlight}
                </li>
              ))}
            </ul>
          </div>

          <p className="product-sku mb-0">SKU {product.id.toUpperCase()}</p>
        </div>
      </div>

      {relatedProducts.length > 0 && (
        <section className="mt-5 pt-4 border-top" aria-labelledby="related-heading">
          <div className="d-flex align-items-end justify-content-between gap-3 mb-4">
            <div>
              <p className="eyebrow mb-1">Keep looking</p>
              <h2 className="section-heading h3 mb-0" id="related-heading">
                More from the collection
              </h2>
            </div>
            <Link className="btn btn-link-ink" to="/#products">
              <ChevronLeftIcon className="btn-icon" />
              All products
            </Link>
          </div>
          <div className="row g-4">
            {relatedProducts.map((relatedProduct) => (
              <div className="col-12 col-sm-6 col-lg-4" key={relatedProduct.id}>
                <ProductCard product={relatedProduct} />
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
