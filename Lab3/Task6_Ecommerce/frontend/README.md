# ShopEase React frontend

React + TypeScript storefront for the `Task6_Ecommerce` NestJS API.

## Requirements

- Node.js 20.19+ (Node 24 is installed here)
- The NestJS backend running on `http://localhost:3000`

## Development

From `Task6_Ecommerce/`, run the backend in one terminal:

```bash
cd nestjs-backend
npm install
npm run start:dev
```

In a second terminal, still from `Task6_Ecommerce/`, run the frontend:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`. Vite proxies `/api` to `http://localhost:3000`, so no CORS
setup is needed during development. The NestJS backend also enables CORS if you want to
point the frontend at it directly.

## Production build (served by NestJS)

```bash
# in frontend/
npm run build

# in ../nestjs-backend/
npm run build
npm run start:prod
```

NestJS serves `frontend/dist` and falls back to `index.html` for SPA routes such as
`/cart`. Open `http://localhost:3000`.

To call a different API origin, create `.env.local` in `frontend/`:

```bash
VITE_API_BASE_URL=http://localhost:3000/api
```

## Pages

- `/` — catalog, search/sort, reviews
- `/products/:id` — product detail and add to cart
- `/cart` — quantities, removal, totals
- `/checkout` — shipping form and demo payment fields
- `/order-confirmation/:orderId` — client-side order snapshot
- `/login`, `/signup` — account flows
- `*` — 404 page

## API calls

| Method | Endpoint | Used for |
| --- | --- | --- |
| GET | `/api/index` | Product catalog |
| GET | `/api/cart` | Cart contents and header badge |
| POST | `/api/cart` | Add one unit of a product |
| PATCH | `/api/cart` | Set a line quantity |
| DELETE | `/api/cart/:productId` | Remove a line |
| POST | `/api/checkout` | Place an order |
| POST | `/api/login` | Sign in |
| POST | `/api/signup` | Create an account |

## Demo limitations

- The API does not issue auth tokens. The frontend keeps a small session object in
  `localStorage` after a successful login; it is not a security boundary.
- There is one shared cart (`carts.default`) in the backend, so it is not per user.
- The checkout API accepts shipping details only. Card fields are validated locally and
  never sent to the server.
- There is no order-read endpoint, so the confirmation page uses a `sessionStorage`
  snapshot. If storage is unavailable, it shows a generic success message.
- Retries use TanStack Query for reads (network/5xx errors only) and manual "Try again"
  controls on each error state. Mutations are never retried automatically.

## Structure

```text
src/
  api/          fetch client, query keys, mutations, query client
  components/   layout, product, cart, auth, ui, system
  data/         local display copy for the six API products
  hooks/        form, cart summary, document title, online status, add to cart
  lib/          errors, formatting, order snapshots, redirects
  pages/        route components
  providers/    auth and toast contexts
  types/        API and order snapshot types
```
