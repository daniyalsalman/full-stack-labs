const SKELETON_CARDS = [0, 1, 2, 3, 4, 5];

export function ProductGridSkeleton() {
  return (
    <div className="row g-4" aria-hidden="true">
      {SKELETON_CARDS.map((index) => (
        <div className="col-12 col-sm-6 col-lg-4" key={index}>
          <div className="product-card h-100">
            <div className="product-card__media">
              <div className="skeleton skeleton--art" />
            </div>
            <div className="card-body">
              <div className="skeleton skeleton--line skeleton--line-lg" />
              <div className="skeleton skeleton--line" />
              <div className="skeleton skeleton--line skeleton--line-sm" />
              <div className="d-flex justify-content-between align-items-center mt-4">
                <div className="skeleton skeleton--price" />
                <div className="skeleton skeleton--button" />
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function ProductPageSkeleton() {
  return (
    <div className="container page-section" aria-hidden="true">
      <div className="skeleton skeleton--line skeleton--crumb mb-4" />
      <div className="row g-5 align-items-start">
        <div className="col-lg-6">
          <div className="skeleton skeleton--art skeleton--hero" />
        </div>
        <div className="col-lg-6">
          <div className="skeleton skeleton--line skeleton--line-sm mb-3" />
          <div className="skeleton skeleton--line skeleton--title mb-3" />
          <div className="skeleton skeleton--line" />
          <div className="skeleton skeleton--line mb-4" />
          <div className="skeleton skeleton--price mb-4" />
          <div className="skeleton skeleton--button skeleton--button-lg" />
        </div>
      </div>
    </div>
  );
}

export function CartPageSkeleton() {
  return (
    <div className="container page-section" aria-hidden="true">
      <div className="skeleton skeleton--line skeleton--title mb-4" />
      <div className="row g-4">
        <div className="col-lg-8">
          {[0, 1, 2].map((index) => (
            <div className="cart-line mb-3" key={index}>
              <div className="skeleton skeleton--thumb" />
              <div>
                <div className="skeleton skeleton--line skeleton--line-lg" />
                <div className="skeleton skeleton--line skeleton--line-sm" />
              </div>
              <div className="skeleton skeleton--button" />
            </div>
          ))}
        </div>
        <div className="col-lg-4">
          <div className="summary-card">
            <div className="skeleton skeleton--line skeleton--line-lg mb-3" />
            <div className="skeleton skeleton--line mb-2" />
            <div className="skeleton skeleton--line mb-2" />
            <div className="skeleton skeleton--line skeleton--line-lg" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function CheckoutSkeleton() {
  return (
    <div className="container page-section" aria-hidden="true">
      <div className="skeleton skeleton--line skeleton--title mb-4" />
      <div className="row g-4">
        <div className="col-lg-7">
          <div className="summary-card">
            <div className="skeleton skeleton--line skeleton--line-lg mb-4" />
            <div className="skeleton skeleton--line mb-3" />
            <div className="skeleton skeleton--line mb-3" />
            <div className="row g-3">
              <div className="col-sm-6">
                <div className="skeleton skeleton--line mb-3" />
              </div>
              <div className="col-sm-6">
                <div className="skeleton skeleton--line mb-3" />
              </div>
            </div>
            <div className="skeleton skeleton--button skeleton--button-lg" />
          </div>
        </div>
        <div className="col-lg-5">
          <div className="summary-card">
            <div className="skeleton skeleton--line skeleton--line-lg mb-3" />
            <div className="skeleton skeleton--line mb-2" />
            <div className="skeleton skeleton--line mb-2" />
            <div className="skeleton skeleton--line skeleton--line-lg" />
          </div>
        </div>
      </div>
    </div>
  );
}
