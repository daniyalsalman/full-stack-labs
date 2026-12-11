import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useProductsQuery } from '../api/queries';
import { ProductArt } from '../components/product/ProductArt';
import { ProductCard } from '../components/product/ProductCard';
import { EmptyState } from '../components/ui/EmptyState';
import { ErrorState } from '../components/ui/ErrorState';
import { ProductGridSkeleton } from '../components/ui/Skeletons';
import {
  ArrowRightIcon,
  CheckIcon,
  SearchIcon,
  ShieldIcon,
  SparklesIcon,
  TruckIcon,
} from '../components/ui/Icons';
import { getProductContent } from '../data/productContent';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { formatCurrency } from '../lib/format';

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'name';

const REVIEWS = [
  {
    quote: 'Fast delivery and the headphones sound amazing. Will order again.',
    name: 'Ayesha K.',
    initials: 'AK',
    rating: 5,
  },
  {
    quote: 'Good quality for the price. Checkout was smooth and simple.',
    name: 'Bilal R.',
    initials: 'BR',
    rating: 4,
  },
  {
    quote: 'Best online store I have used this year. Support team is great too.',
    name: 'Sara M.',
    initials: 'SM',
    rating: 5,
  },
];

const BENEFITS = [
  {
    icon: <TruckIcon />,
    title: 'Flat $5 shipping',
    description: 'One simple shipping rate on every order.',
  },
  {
    icon: <ShieldIcon />,
    title: 'No-surprise checkout',
    description: 'Clear totals and no account required to order.',
  },
  {
    icon: <SparklesIcon />,
    title: 'A small, useful edit',
    description: 'Six considered products instead of endless scrolling.',
  },
];

export function HomePage() {
  useDocumentTitle();
  const productsQuery = useProductsQuery();
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<SortOption>('featured');

  const products = productsQuery.data ?? [];
  const normalizedSearch = search.trim().toLowerCase();

  const visibleProducts = useMemo(() => {
    if (!productsQuery.data) {
      return [];
    }
    const filtered = normalizedSearch
      ? productsQuery.data.filter((product) => {
          const content = getProductContent(product.id);
          const haystack = `${product.name} ${content.category} ${content.tagline}`.toLowerCase();
          return haystack.includes(normalizedSearch);
        })
      : [...productsQuery.data];

    switch (sort) {
      case 'price-asc':
        return filtered.sort((first, second) => first.price - second.price);
      case 'price-desc':
        return filtered.sort((first, second) => second.price - first.price);
      case 'name':
        return filtered.sort((first, second) => first.name.localeCompare(second.name));
      default:
        return filtered;
    }
  }, [normalizedSearch, productsQuery.data, sort]);

  return (
    <>
      <section className="hero">
        <div className="container">
          <div className="row align-items-center g-5">
            <div className="col-lg-6">
              <p className="eyebrow">
                <SparklesIcon className="icon-sm" />
                The everyday edit
              </p>
              <h1 className="hero-title">
                Everything you need.
                <span className="hero-title__accent"> Nothing you don&apos;t.</span>
              </h1>
              <p className="hero-lead">
                A short, deliberate collection of useful things for work, travel, and the
                days in between. Fair prices, flat shipping, no noise.
              </p>
              <div className="d-flex flex-wrap gap-3">
                <a className="btn btn-ink btn-lg" href="#products">
                  Shop the collection
                  <ArrowRightIcon className="btn-icon btn-icon--after" />
                </a>
                <Link className="btn btn-outline-ink btn-lg" to="/cart">
                  View cart
                </Link>
              </div>
              <ul className="hero-points">
                <li>
                  <CheckIcon /> Six curated essentials
                </li>
                <li>
                  <CheckIcon /> Flat $5 shipping
                </li>
                <li>
                  <CheckIcon /> Guest checkout
                </li>
              </ul>
            </div>

            <div className="col-lg-6">
              <div className="hero-visual">
                <div className="hero-art-card">
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <span className="eyebrow mb-0">Featured</span>
                    <span className="price">{formatCurrency(59.99)}</span>
                  </div>
                  <ProductArt kind="headphones" size="lg" />
                  <div className="hero-art-card__footer">
                    <div>
                      <strong>Wireless Headphones</strong>
                      <span>Clear sound, soft cushions</span>
                    </div>
                    <span className="hero-chip">Audio</span>
                  </div>
                </div>
                <div className="hero-float hero-float--top">
                  <TruckIcon />
                  <span>
                    <strong>Flat $5 shipping</strong>
                    <small>On every order</small>
                  </span>
                </div>
                <div className="hero-float hero-float--bottom">
                  <ShieldIcon />
                  <span>
                    <strong>Simple checkout</strong>
                    <small>No account required</small>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="trust-strip py-4" aria-label="Store benefits">
        <div className="container">
          <div className="row g-3">
            {BENEFITS.map((benefit) => (
              <div className="col-md-4" key={benefit.title}>
                <div className="trust-item">
                  <span className="trust-icon" aria-hidden="true">
                    {benefit.icon}
                  </span>
                  <div>
                    <strong>{benefit.title}</strong>
                    <p>{benefit.description}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="page-section" id="products">
        <div className="container">
          <div className="row align-items-end g-3 mb-4">
            <div className="col-lg-8">
              <p className="eyebrow">The collection</p>
              <h2 className="section-heading mb-2">Featured products</h2>
              <p className="section-lead mb-0">
                Practical pieces chosen for daily use. Prices and availability come straight
                from the ShopEase API.
              </p>
            </div>
            <div className="col-lg-4">
              <p className="catalog-count text-lg-end mb-0" aria-live="polite">
                {productsQuery.isSuccess
                  ? `Showing ${visibleProducts.length} of ${products.length} products`
                  : 'Loading the catalog…'}
              </p>
            </div>
          </div>

          <div className="catalog-toolbar mb-4">
            <div className="search-field">
              <SearchIcon />
              <label className="visually-hidden" htmlFor="product-search">
                Search products
              </label>
              <input
                id="product-search"
                type="search"
                className="form-control"
                placeholder="Search products or categories"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                disabled={productsQuery.isPending || productsQuery.isError}
              />
            </div>
            <div className="sort-field">
              <label className="visually-hidden" htmlFor="product-sort">
                Sort products
              </label>
              <select
                id="product-sort"
                className="form-select"
                value={sort}
                onChange={(event) => setSort(event.target.value as SortOption)}
                disabled={productsQuery.isPending || productsQuery.isError}
              >
                <option value="featured">Featured order</option>
                <option value="price-asc">Price: low to high</option>
                <option value="price-desc">Price: high to low</option>
                <option value="name">Name: A to Z</option>
              </select>
            </div>
          </div>

          {productsQuery.isPending && <ProductGridSkeleton />}

          {productsQuery.isError && (
            <ErrorState
              title="The catalog did not load"
              error={productsQuery.error}
              onRetry={() => void productsQuery.refetch()}
              isRetrying={productsQuery.isFetching}
            />
          )}

          {productsQuery.isSuccess && visibleProducts.length === 0 && (
            <EmptyState
              title="No products match that search"
              description="Try a shorter phrase, a different category, or clear the search to see the full collection."
            >
              <button type="button" className="btn btn-ink" onClick={() => setSearch('')}>
                Clear search
              </button>
            </EmptyState>
          )}

          {productsQuery.isSuccess && visibleProducts.length > 0 && (
            <div className="row g-4">
              {visibleProducts.map((product) => (
                <div className="col-12 col-sm-6 col-lg-4" key={product.id}>
                  <ProductCard product={product} />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="page-section reviews-section">
        <div className="container">
          <div className="row align-items-end g-3 mb-4">
            <div className="col-lg-8">
              <p className="eyebrow">Word of mouth</p>
              <h2 className="section-heading mb-0">What customers say</h2>
            </div>
          </div>
          <div className="row g-4">
            {REVIEWS.map((review) => (
              <div className="col-md-4" key={review.name}>
                <figure className="review-card h-100 mb-0">
                  <span
                    className="review-stars"
                    aria-label={`${review.rating} out of 5 stars`}
                  >
                    {'★'.repeat(review.rating)}
                    {'☆'.repeat(5 - review.rating)}
                  </span>
                  <blockquote className="review-quote">
                    <p>“{review.quote}”</p>
                  </blockquote>
                  <figcaption className="review-person">
                    <span className="avatar-initial" aria-hidden="true">
                      {review.initials}
                    </span>
                    <span>{review.name}</span>
                  </figcaption>
                </figure>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container pb-5">
        <div className="cta-band">
          <div className="row align-items-center g-4 position-relative">
            <div className="col-lg-8">
              <p className="eyebrow eyebrow--light mb-2">Ready when you are</p>
              <h2 className="cta-band__title">One cart. Six good choices.</h2>
              <p className="cta-band__lead mb-0">
                Add something useful, review the totals, and check out without creating an
                account.
              </p>
            </div>
            <div className="col-lg-4 text-lg-end">
              <a className="btn btn-light btn-lg" href="#products">
                Browse products
                <ArrowRightIcon className="btn-icon btn-icon--after" />
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
