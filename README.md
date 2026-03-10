# 🍽️ Ember & Oak — Frontend

> Next.js 14 customer-facing app and kitchen dashboard for the Ember & Oak real-time restaurant ordering system.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript |
| State (client) | Zustand with persist middleware |
| State (server) | TanStack React Query v5 |
| Real-time | Socket.IO client |
| HTTP Client | Axios |
| Styling | Custom CSS design system (CSS variables) |
| Notifications | react-hot-toast |
| Testing | Jest + React Testing Library |

---

## Prerequisites

- Node.js ≥ 18.x
- npm ≥ 9.x
- Backend server running on port 4000

---

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/ember-oak-frontend.git
cd ember-oak-frontend
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment

```bash
cp .env.example .env.local
```

Edit `.env.local` with your values (see [Environment Variables](#environment-variables) below).

### 4. Run the development server

```bash
npm run dev
```

The app will be available at: **http://localhost:3000**

### 5. Build for production

```bash
npm run build
npm start
```

---

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NEXT_PUBLIC_API_URL` | Backend API base URL | `http://localhost:4000/api` |
| `NEXT_PUBLIC_WS_URL` | WebSocket server URL | `http://localhost:4000` |

> Variables prefixed with `NEXT_PUBLIC_` are exposed to the browser.

---

## Project Structure

```
src/
├── app/                          # Next.js App Router pages
│   ├── layout.tsx                # Root layout (fonts, providers, toaster)
│   ├── globals.css               # Design system (CSS variables, components)
│   ├── page.tsx                  # Home / landing page
│   ├── auth/
│   │   └── page.tsx              # Login & register with welcome animation
│   ├── menu/
│   │   └── page.tsx              # Menu browser with search & filters
│   ├── cart/
│   │   └── page.tsx              # Cart review + payment modal
│   ├── orders/
│   │   ├── page.tsx              # Order history list
│   │   └── [id]/
│   │       └── page.tsx          # Live order detail & status tracker
│   └── kitchen/
│       └── page.tsx              # Admin kitchen dashboard (Admin only)
├── components/
│   ├── layout/
│   │   ├── Header.tsx            # Sticky nav with cart badge
│   │   └── Providers.tsx         # React Query provider wrapper
│   ├── menu/
│   │   └── MenuItemCard.tsx      # Item card with customization panel
│   └── orders/
│       └── OrderStatusTracker.tsx # 4-step animated progress tracker
├── lib/
│   ├── api.ts                    # Axios client + auth interceptor + API calls
│   └── socket.ts                 # Socket.IO hooks (useSocket, useOrderTracking, useKitchenSocket)
├── store/
│   ├── authStore.ts              # Zustand auth store (persisted)
│   └── cartStore.ts              # Zustand cart store (persisted, stale price check)
└── types/
    └── index.ts                  # TypeScript types (mirrors backend shared types)
```

---

## Pages & Features

### `/` — Home
Landing page with restaurant overview, feature highlights, and call-to-action.

### `/auth` — Authentication
- Login / Register tabs
- Role-based animated welcome splash on login
  - 🔵 Customer → blue welcome animation → redirects to `/menu`
  - 🟡 Admin → gold welcome animation → redirects to `/kitchen`
- Demo account quick-fill buttons

### `/menu` — Menu Browser
- Search by name/description
- Filter by category, dietary preferences, max price
- Items grouped by category
- Expandable customization panel per item
- Add to cart with quantity selector + special instructions

### `/cart` — Cart
- Item list with quantity controls
- Real-time total calculation (subtotal + 10% tax)
- Stale price detection (warns if menu price changed since item was added)
- Mock payment modal (any card works except cards ending in `0000`)

### `/orders` — Order History
- All past orders with status badges
- Click through to live order tracking

### `/orders/[id]` — Order Detail
- Live 4-step status tracker (WebSocket powered)
- Full item breakdown with customisations
- Payment status

### `/kitchen` — Kitchen Dashboard *(Admin only)*
- Live order cards colour-coded by status
- Stats bar (New / Preparing / Ready / Completed)
- One-click status progression buttons
- Real-time new order notifications via WebSocket
- Protected route — non-admins redirected to `/menu`

---

## State Management

```
┌─────────────────────────────────────────────┐
│  Zustand (persisted to localStorage)        │
│  ├── authStore  →  user, token, isAuth      │
│  └── cartStore  →  items, quantities        │
└─────────────────────────────────────────────┘
┌─────────────────────────────────────────────┐
│  React Query (server state cache)           │
│  ├── ['menu']        →  menu items          │
│  ├── ['my-orders']   →  customer orders     │
│  ├── ['order', id]   →  single order        │
│  └── ['kitchen-orders'] →  all orders       │
└─────────────────────────────────────────────┘
┌─────────────────────────────────────────────┐
│  Socket.IO (real-time updates)              │
│  ├── useOrderTracking(id) → patches React Query cache  │
│  └── useKitchenSocket()   → patches React Query cache  │
└─────────────────────────────────────────────┘
```

---

## Running Tests

```bash
# All tests
npm test

# Watch mode
npm run test:watch

# Coverage
npm run test:cov
```

Test files:
- `src/store/cartStore.test.ts` — 12 test cases
- `src/components/orders/OrderStatusTracker.test.tsx`

---

## Design System

The app uses a custom CSS design system defined in `globals.css` with CSS custom properties:

- **Colors:** `--espresso-*`, `--cream-*`, `--gold-*`, `--sage-*`
- **Shadows:** `--shadow-sm`, `--shadow-md`, `--shadow-lg`, `--shadow-xl`
- **Components:** `.btn-primary`, `.btn-secondary`, `.btn-gold`, `.card`, `.input`, `.status-badge`
- **Animations:** `slideUp`, `fadeIn`, `pulseDot`, `float`, `shimmer`

---

## License

MIT
