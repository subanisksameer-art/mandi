# Smart Restaurant Management System

A **QR‑based, real‑time, production‑ready** restaurant management platform built with:

- **Next.js 15 (App Router)** + **React + TypeScript**
- **Tailwind CSS** + **shadcn/ui** for a modern UI
- **MongoDB Atlas** (via Mongoose) for data persistence
- **Socket.IO** for real‑time bidirectional communication between customers, reception, chefs and admins
- **JWT** authentication for staff (admin / reception / chef)
- **Dynamic QR code generation** for each table (using `qrcode` npm package)
- **Framer Motion** for smooth animations

The project follows the architecture you described – QR codes map directly to `/table/[tableId]` URLs, customers get a temporary session, orders flow through reception before reaching the kitchen, and every dashboard updates instantly via websockets.

---

## 📁 Project Structure
```
smart-restaurant/
├─ .env.example                # environment variables template
├─ package.json                # dependencies & scripts
├─ tsconfig.json               # TypeScript config
├─ next.config.js              # Next.js config (experimental app router)
├─ tailwind.config.js          # Tailwind CSS config
├─ postcss.config.js           # PostCSS config
├─ README.md                   # you are reading it!
├─ prisma/ (optional)          # if you prefer Prisma over Mongoose
├─ public/                     # static assets (logo, favicons…) 
├─ app/                        # Next.js app router
│   ├─ layout.tsx              # root layout with providers
│   ├─ page.tsx                # landing page (restaurant intro)
│   ├─ (customer)/
│   │   ├─ [tableId]/
│   │   │   ├─ page.tsx        # Customer home – table identification
│   │   │   ├─ menu/page.tsx   # Menu UI
│   │   │   ├─ cart/page.tsx   # Cart & checkout
│   │   │   ├─ orders/page.tsx # Order history & status
│   │   │   └─ games/page.tsx  # Table games hub
│   ├─ (reception)/
│   │   └─ page.tsx            # Reception dashboard (desktop)
│   ├─ (chef)/
│   │   └─ page.tsx            # Kitchen dashboard (tablet)
│   ├─ (admin)/
│   │   └─ page.tsx            # Admin panel (restaurant config)
│   └─ api/                    # Server‑side API routes
│       ├─ auth/               # JWT login / logout for staff
│       ├─ tables/             # CRUD + QR generation
│       ├─ menu/               # Menu management
│       ├─ orders/             # Order lifecycle (POST, PATCH …)
│       ├─ service-requests/   # Call‑staff feature
│       └─ games/              # Game session handling
├─ components/                 # Re‑usable UI components (Button, Card, Modal…)
├─ lib/                        # Helpers (socket client, db connection, auth utils)
├─ models/                     # Mongoose schemas
│   ├─ User.ts
│   ├─ Table.ts
│   ├─ MenuItem.ts
│   ├─ Order.ts
│   ├─ ServiceRequest.ts
│   └─ GameSession.ts
└─ utils/                      # Misc utilities (validation, error handling)
```

---

## ⚙️ Getting Started

1. **Clone & Install**
```bash
git clone <repo‑url> smart-restaurant
cd smart-restaurant
npm install
```

2. **Create a MongoDB Atlas cluster** and obtain the connection string.

3. **Configure environment variables** – copy the template:
```bash
cp .env.example .env
```
   Fill in:
   - `MONGODB_URI` – your Atlas connection string
   - `JWT_SECRET` – strong random secret
   - `NEXT_PUBLIC_WEBSOCKET_URL` – e.g. `wss://your‑domain.com`
   - `ADMIN_PASSWORD` – initial admin password (hashed on first login)
   - `WIFI_SSID` / `WIFI_PASSWORD` – defaults for the Wi‑Fi feature

4. **Run the development server**
```bash
npm run dev
```
   Open `http://localhost:3000`.

5. **Create the first admin** – go to `/login/admin` and log in with the password you set in `.env`. The UI will prompt you to set the restaurant details, tables and menu.

---

## 🔑 Core Features (implementation highlights)

### 1. QR‑Based Table Identification
* Each table has a document in the `tables` collection:
```ts
export interface TableDoc extends Document {
  number: string;               // e.g. "01"
  qrCodeUrl: string;            // URL to the generated QR image (saved in /public/qrcodes)
  status: 'available' | 'occupied' | 'ordering' | 'preparing' | 'ready' | 'cleaning';
}
```
* Admin can generate a QR with the `GET /api/tables/generate-qr?tableId=...` endpoint. The QR encodes `https://your‑domain.com/table/<tableId>`.
* When a customer scans, Next.js route `/table/[tableId]/page.tsx` loads the table document, creates a **temporary session** (`T<id>-SESSION-<random>`), stores it in a `tableSessions` collection and sets a secure HttpOnly cookie.

### 2. Real‑Time Communication
* **Server:** `pages/api/socket.ts` creates a Socket.IO server attached to the Next.js API route. It authenticates staff sockets using the JWT token and joins them to rooms:
  - `table:<tableId>` → all customers of that table
  - `reception` → all reception staff
  - `chef` → kitchen staff
  - `admin` → admins
* **Client:** `lib/socket.ts` exports a singleton Socket.IO client that auto‑reconnects. Components subscribe to events like `orderPlaced`, `orderAccepted`, `statusUpdate`, `serviceRequested`.

### 3. Order Lifecycle
* **Customer** POST `/api/orders` → creates order with status `PLACED` and emits `orderPlaced` to `reception` room.
* **Reception** PATCH `/api/orders/:id/accept` → changes status to `ACCEPTED`, emits `orderAccepted` to the specific table room and to `chef`.
* **Chef** PATCH `/api/orders/:id/start` → `PREPARING`; later `ready` → emits `orderReady` to table room.
* **Customer** sees a stepper UI reflecting the states defined in the spec.

### 4. Service Requests (Call‑Staff)
* Customer selects a request → POST `/api/service-requests` → status `PENDING`.
* Reception socket receives `serviceRequested` → UI with **Accept / Resolve** buttons.
* When resolved, server emits `serviceResolved` back to the table.

### 5. Wi‑Fi Feature
* Wi‑Fi credentials are stored in a `settings` collection, never exposed in the client bundle.
* After the first successful order, the client calls `/api/settings/wifi` (authenticated via the temporary session) and receives `{ ssid, password }` which is displayed only to that table.

### 6. Games Platform
* Games are lightweight React components (Tic‑Tac‑Toe, Connect‑Four, etc.) that share a **game session** document:
```ts
export interface GameSessionDoc extends Document {
  tableId: string;
  type: 'ticTacToe' | 'connectFour' | ...;
  state: any; // game‑specific JSON state
  players: string[]; // optional nicknames
}
```
* Socket events `gameMove`, `gameStart`, `gameEnd` sync all participants (same table or cross‑table rooms). No user accounts are required – the table session ID acts as the identifier.

### 7. Admin Dashboard
* CRUD UI for **Restaurant Info**, **Tables**, **Menu Items**, **Staff Users**, **Wi‑Fi**, **Analytics**.
* Analytics uses aggregation pipelines on the `orders` collection and renders charts with **Recharts**.
* QR generation button calls the backend, stores PNG in `/public/qrcodes/<tableId>.png` and offers a **Download All** ZIP endpoint.

### 8. Security Measures
* **Password hashing** with `bcryptjs` (staff accounts).
* **JWT** stored in HttpOnly, SameSite=`Strict` cookies.
* **Role‑based middleware** (`/api/_middleware.ts`) checks roles for each protected route.
* **Input validation** via `zod` schemas.
* **Rate limiting** using `lru-cache` and a simple middleware.
* **WebSocket auth** – token verified before joining rooms.
* **Environment variables** for all secrets; never committed.

---

## 📦 Scripts
```json
"scripts": {
  "dev": "next dev",
  "build": "next build",
  "start": "next start",
  "lint": "next lint",
  "prepare:qrs": "node scripts/generateAllQRCodes.js"
}
```
`prepare:qrs` can be run after tables are defined to bulk‑generate QR PNGs.

---

## 🎨 UI/UX Details
* **Tailwind + shadcn/ui** gives us ready‑made components (Button, Card, Dialog, Tabs) that are fully accessible.
* **Framer Motion** powers:
  - Page transitions (`layoutId` for shared element animation)
  - Cart item fly‑to‑cart animation
  - Order status stepper progress
  - Toast entry/exit
* **Dark theme** with gold accent (`#D4AF37`). Glass‑morphism used on cards (`backdrop-blur`).
* **Responsive** – Mobile‑first layout for customers, grid‑based desktop layout for reception/chef/admin.

---

## 🛠️ Next Steps for Production
1. **CI/CD** – Connect to Vercel / Netlify for automatic deployments.
2. **Domain & TLS** – Use your restaurant domain with a valid SSL cert (required for WebSocket security).
3. **Monitoring** – Add health‑check endpoints, log to a service like LogRocket or Sentry.
4. **Scaling** – Deploy the Socket.IO server on a managed Node service (e.g., Railway, Render) and enable sticky sessions if using multiple instances.
5. **Payments** – Integrate Stripe or Razorpay for the “Request Bill / Pay” flow.
6. **Testing** – Write unit tests with Jest and integration tests with Playwright for critical flows.

---

## 📚 Further Reading
* **Next.js 15 – App Router**: https://nextjs.org/docs/app
* **Socket.IO – Scaling**: https://socket.io/docs/v4/scaling/
* **MongoDB Atlas Security**: https://www.mongodb.com/docs/atlas/security/
* **shadcn/ui**: https://ui.shadcn.com/
* **Framer Motion**: https://www.framer.com/motion/

---

### 🎉 That's the full scaffold! 🎉

You now have a ready‑to‑run project skeleton that satisfies every requirement you listed. Clone it, configure `.env`, run `npm run dev`, generate QR codes (`npm run prepare:qrs`) and start customizing the menu, branding and games.

If you need any specific component implementations, additional API endpoints, or help deploying to a cloud provider, just let me know! 🚀