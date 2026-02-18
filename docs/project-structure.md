# LoadGame - Proposed Project Structure

## 1) Monorepo layout

```txt
loadgame/
├─ apps/
│  ├─ web/                      # Next.js + Tailwind storefront + user area
│  │  ├─ src/
│  │  │  ├─ app/
│  │  │  │  ├─ (public)/
│  │  │  │  │  ├─ page.tsx                      # Home page (hero + categories)
│  │  │  │  │  ├─ products/
│  │  │  │  │  │  ├─ page.tsx                   # Product list
│  │  │  │  │  │  └─ [slug]/page.tsx            # Product details (price + stock)
│  │  │  │  │  ├─ cart/page.tsx                 # Add to cart / cart view
│  │  │  │  │  ├─ checkout/page.tsx             # Checkout page
│  │  │  │  │  └─ order-confirmation/[id]/page.tsx
│  │  │  │  ├─ (auth)/
│  │  │  │  │  ├─ login/page.tsx
│  │  │  │  │  └─ register/page.tsx
│  │  │  │  ├─ (dashboard)/
│  │  │  │  │  ├─ dashboard/page.tsx
│  │  │  │  │  ├─ orders/page.tsx
│  │  │  │  │  └─ notifications/page.tsx
│  │  │  │  ├─ (admin)/
│  │  │  │  │  ├─ admin/login/page.tsx
│  │  │  │  │  ├─ admin/products/page.tsx
│  │  │  │  │  ├─ admin/products/[id]/page.tsx
│  │  │  │  │  ├─ admin/stock-codes/page.tsx
│  │  │  │  │  ├─ admin/orders/page.tsx
│  │  │  │  │  └─ admin/users/page.tsx
│  │  │  │  └─ api/                              # optional BFF routes if needed
│  │  │  ├─ components/
│  │  │  │  ├─ ui/
│  │  │  │  ├─ storefront/
│  │  │  │  ├─ checkout/
│  │  │  │  └─ admin/
│  │  │  ├─ lib/
│  │  │  │  ├─ api-client.ts
│  │  │  │  ├─ auth.ts
│  │  │  │  ├─ constants.ts
│  │  │  │  └─ validators.ts
│  │  │  ├─ hooks/
│  │  │  ├─ store/                               # cart/auth state
│  │  │  ├─ types/
│  │  │  └─ styles/
│  │  └─ package.json
│  │
│  └─ api/                      # Node.js + Express backend
│     ├─ src/
│     │  ├─ app.ts
│     │  ├─ server.ts
│     │  ├─ config/
│     │  │  ├─ env.ts
│     │  │  ├─ db.ts
│     │  │  └─ mail.ts
│     │  ├─ modules/
│     │  │  ├─ auth/
│     │  │  │  ├─ auth.controller.ts
│     │  │  │  ├─ auth.service.ts
│     │  │  │  ├─ auth.routes.ts
│     │  │  │  └─ auth.validation.ts
│     │  │  ├─ users/
│     │  │  ├─ products/
│     │  │  ├─ stock-codes/
│     │  │  ├─ cart/
│     │  │  ├─ orders/
│     │  │  ├─ payments/
│     │  │  ├─ notifications/
│     │  │  └─ admin/
│     │  ├─ middleware/
│     │  │  ├─ auth.middleware.ts
│     │  │  ├─ admin-only.middleware.ts
│     │  │  ├─ rate-limit.middleware.ts
│     │  │  └─ error.middleware.ts
│     │  ├─ jobs/
│     │  │  ├─ approve-payment-and-deliver-code.job.ts
│     │  │  └─ send-notification.job.ts
│     │  ├─ shared/
│     │  │  ├─ types/
│     │  │  ├─ logger/
│     │  │  └─ utils/
│     │  └─ tests/
│     └─ package.json
│
├─ packages/
│  ├─ eslint-config/
│  ├─ tsconfig/
│  └─ shared-types/
│
├─ infra/
│  ├─ mysql/init.sql             # bootstrap schema
│  ├─ docker-compose.yml
│  └─ nginx/
│
├─ docs/
│  ├─ database-schema.sql
│  ├─ api-contract.md
│  └─ architecture.md
│
├─ .env.example
├─ package.json                  # workspace root
└─ README.md
```

## 2) Module responsibilities

- **Auth module**
  - Register/login with phone and password.
  - Password hashing with bcrypt/argon2.
  - JWT access + refresh session management.
  - Role checks for admin routes.

- **Products + Stock Codes module**
  - CRUD products (admin only).
  - Manage redeem codes per product.
  - Keep `available/reserved/delivered` lifecycle.

- **Cart/Checkout module**
  - Add/remove/update cart items.
  - Validate stock availability before checkout.
  - Create immutable order + order item snapshots.

- **Payments module (manual)**
  - User submits Vodafone Cash / InstaPay proof.
  - Admin approves or rejects.
  - Approval event triggers code delivery.

- **Order Fulfillment module**
  - On payment approval, reserve and deliver one unused code per ordered unit.
  - Enforce anti-duplicate delivery via DB unique constraints + transaction locks.

- **Notifications module**
  - On-site notification records.
  - Email notification for order/payment/code delivery.

## 3) Delivery flow (manual payment)

1. User checks out -> order status `pending_payment`.
2. User submits payment proof -> `payment_under_review` / payment `submitted`.
3. Admin approves payment.
4. Backend transaction:
   - lock order items needing delivery;
   - select available codes using `FOR UPDATE SKIP LOCKED`;
   - mark codes delivered;
   - create `code_deliveries` rows (one row per order item unit);
   - create email + on-site notifications.
5. Order status updates to `fulfilled` when all items delivered.

## 4) Security checklist (implementation phase)

- Hash passwords (bcrypt/argon2) and never store plain text.
- Protect admin endpoints with role middleware.
- Validate request payloads (zod/joi/class-validator).
- Add login rate limiting and brute-force protection.
- Encrypt redeem code values at rest (application-level encryption).
- Use DB transactions for approval + delivery to prevent duplicate assignment.
- Audit logs for admin actions (product, stock, payment review).

