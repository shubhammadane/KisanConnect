# KisanConnect — React Prototype

**Direct Farm-to-Institutional Bulk Buying Platform for Maharashtra**
*"Connecting Farmers Directly with Bulk Buyers"*
  
Team FEMORA · Government College of Engineering, Chhatrapati Sambhajinagar

KisanConnect connects Maharashtra farmers directly with hotels, restaurants, messes, canteens, hostels, hospital kitchens, wedding caterers and food-service contractors. It is a B2B bulk-procurement platform, not a consumer grocery app. Its main idea is **Ready Stock + Upcoming Harvest + Pre-Harvest Buyer Discovery**: buyers can find and book produce while it is still in the field.

This is a frontend prototype. It has no backend; all data lives in the browser (LocalStorage), so you can demo the whole farmer-to-buyer journey offline.

---

## Quick start

Requirements: Node.js 18+ (tested on Node 22) and npm.

```bash
npm install
npm run dev
```

Open http://localhost:5173.

Other scripts:

| Command | What it does |
|---|---|
| `npm run build` | Type-checks (`tsc -b`) and builds to `dist/` |
| `npm run typecheck` | TypeScript check only |
| `npm run preview` | Serves the production build locally |

Fonts are bundled with `@fontsource`, so the app needs no internet connection after `npm install`.

## Demo accounts

The login page shows these accounts. Click one to fill the form.

| Role | Name | Email | Password |
|---|---|---|---|
| Farmer | **Sanket Dhumal** (Dhumal Agro Farms, Paithan) | `sanket@kisanconnect.in` | `farmer123` |
| Institutional buyer | Amit Kulkarni (Hotel Rama International) | `amit@hotelrama.in` | `buyer123` |
| Administrator | Platform Administrator | `admin@kisanconnect.in` | `admin123` |

You can also log in with a mobile number, for example `9876543210` for Sanket. Every other seeded farmer uses `farmer123`, and every other seeded buyer uses `buyer123`.

## Suggested live demo (about 5 minutes)

1. **Home**: switch the language between English, मराठी and हिन्दी in the navbar. Your choice is kept after a refresh.
2. **Marketplace**: search "onion" and filter by *Upcoming Harvest*, district, taluka, grade, price and quantity. Open the *District map* and click a district.
3. **Log in as the buyer (Amit)** and open **Messages**, then the conversation with Sanket about onions. Sanket has countered at ₹19/kg. Click **Accept**, then **Confirm Deal**. An order such as `KC-2026-0116` is created with Total = 3,000 × ₹19 = ₹57,000. Click **Print** to get the printable summary.
4. As the buyer, open any listing and click **Send Bulk Order Enquiry**, including a price offer. You can also post a requirement from **Bulk Requirements → Post requirement**.
5. **Log in as the farmer (Sanket)**. Check the dashboard counters and notifications, then accept or reply to the hostel canteen's enquiry. Counter-offer from the chat. Add a new **Upcoming Harvest** listing with photos, expected date and crop stage. Under **Manage Listings** you can edit, deactivate, mark as Ready Stock or delete. Move an order through *Preparing → Ready for Dispatch → Delivered*, then **Rate & review** the buyer.
6. **Log in as admin**. Approve or reject pending farmers and buyers, moderate reported listings, resolve complaints, monitor deals, view the district activity map and use **Reset demo data**.
7. **Analytics**: the Recharts dashboards recalculate from the current data.

## Feature checklist

- **Three roles with role-based routing**: Farmer, Institutional Buyer and Admin. Protected routes block access by role, and there is a logout.
- **Registration**: a 3-step form with validation (react-hook-form). It collects name, mobile, email, password, role, farm or business name and type, district, taluka, village, address, profile photo and a verification document placeholder. Verification is simulated: new accounts start as *pending* until an admin approves them.
- **Maharashtra location system**: all **36 districts** and **359 taluka entries** (`src/data/maharashtra.ts`), with dependent district → taluka dropdowns, district and taluka filters, and a district-wise activity map.
- **Listings**: Ready Stock (harvested quantity, dispatch date, selling price) and Upcoming Harvest (expected quantity, harvest date, expected grade, crop stage, field photos). Photos are compressed and stored locally. Listings from unverified farmers wait for admin approval.
- **Marketplace**: search; filters for category, district, taluka, price (₹/kg, normalised across kg, quintal and ton), minimum quantity, availability and grade; sorting by price, newest or soonest harvest. Filters are kept in the URL.
- **Product details**: image gallery, farmer profile and verification status, farm location, harvest or dispatch date, crop stage, reviews and ratings, past deals, simulated Call, a WhatsApp deep link, chat, an enquiry modal with a price offer, and listing reporting.
- **Chat and negotiation**: conversation list, unread badges, timestamps and persisted history. Offer cards support **Accept / Counter / Reject**. The negotiation status bar shows the agreed price, quantity and delivery date, and **Confirm Deal** turns the agreement into an order.
- **Orders**: order ID, parties, product, quantity, final price, an auto-calculated total, delivery date and status flow (Pending → Negotiation → Confirmed → Preparing → Ready for Dispatch → Delivered / Cancelled). Includes a timeline, order history for both sides and a printable summary.
- **Bulk requirements**: buyers post requirements; farmers see the ones matching their products highlighted and can respond with a listing and an offer.
- **Notifications**: bell with unread count, dropdown panel, a full page, mark read, mark all read and clear. They are triggered by enquiries, replies, counter-offers, acceptances, deal confirmations, listing approvals, verification changes, order status changes and reviews.
- **Reviews**: after delivery, buyer and farmer rate each other (1–5 stars plus text). Average ratings and the distribution are shown.
- **Admin**: statistics, district activity map, recent registrations and listings, verification queues, user search and details, reported listings, listing moderation, complaints, contact messages, deal monitoring and **Reset Demo Data**.
- **Analytics** (Recharts): monthly listings, category distribution, district-wise farmers, Ready vs Upcoming, enquiry conversion funnel, deals per month and monthly transaction value. Farmers and buyers can switch between *My data* and *Whole platform*.
- **Multilingual**: every interface string comes from `src/i18n/{en,mr,hi}`. The Marathi and Hindi dictionaries are type-checked against English, so a missing key fails the build. Produce names are translated (कांदा / प्याज). Proper nouns, people's names, districts and talukas stay as written. Text typed by users (chat messages, descriptions, reviews) is shown as entered.

## Project structure

```
src/
  components/
    common/        Avatar, Badges, Modal, Stars, LocationSelect, ImageUploader, ProductImage, UI helpers
    layout/        Navbar, Footer, Layouts (public + app shell with sidebar), LanguageSwitcher, NotificationBell
    marketplace/   ProductCard, MaharashtraMap (schematic district tile map)
  context/         LanguageContext (t(), product names), ToastContext
  data/            maharashtra.ts (36 districts / talukas), catalog.ts (produce catalogue), seed.ts (demo dataset)
  hooks/           useCurrentUser, useDatabase
  i18n/            en/, mr/, hi/ dictionaries
  pages/
    public/        Home, Login, Register, Marketplace, ProductDetails, FarmerProfile, About, Contact, NotFound
    farmer/        FarmerDashboard, ListingFormPage (add/edit), ManageListingsPage
    buyer/         BuyerDashboard
    admin/         AdminDashboard
    shared/        Messages, Enquiries, Negotiations, Orders, OrderDetails, Requirements, Reviews, Notifications, Profile, Analytics
  routes/          AppRoutes, ProtectedRoute (role-based)
  services/        auth, user, product, chat, order, review, requirement, notification, admin
  store/           useDB.ts — Zustand store persisted to LocalStorage
  types/           domain types (mirror the future PostgreSQL schema)
  utils/           formatting, image compression, notification text
```

The empty `src/components/{dashboard,forms,charts,chat}` folders are reserved for future extraction, matching the planned structure.

## Data and persistence

- All data sits in one Zustand store, `src/store/useDB.ts`, persisted under the LocalStorage key `kisanconnect-db`. The session is stored under `kisanconnect-session` and the language under `kisanconnect-lang`.
- Seed data (`src/data/seed.ts`) has 15 farmers from 15 districts, 8 institutional buyers, 26 listings across all 7 categories, sample chats and negotiations, 15 orders spread over 6 months, reviews, requirements, complaints and reports. Seed dates are generated relative to today, so the demo never looks stale.
- **Reset**: Admin → **Reset demo data**, or clear the site's LocalStorage. Raising `DB_VERSION` in `seed.ts` also re-seeds every browser automatically.
- Uploaded images are resized to at most 640 px as JPEG. LocalStorage holds about 5 MB; if it fills up, the app keeps running and logs a warning.

## Connecting a backend later (FastAPI + PostgreSQL)

Components never touch LocalStorage directly. Every change goes through `src/services/*`:

| Service | Future endpoint idea |
|---|---|
| `authService` | `POST /auth/login`, `POST /auth/register` (JWT) |
| `userService` | `GET/PATCH /users/:id`, saved items, complaints, reports |
| `productService` | `GET/POST/PATCH/DELETE /listings`, `GET /listings?filters` |
| `chatService` | `/conversations`, `/conversations/:id/messages`, `/offers/:id/accept` (WebSocket for live chat) |
| `orderService` | `/orders`, `PATCH /orders/:id/status` |
| `reviewService`, `requirementService`, `notificationService`, `adminService` | matching REST resources |

To switch, replace the service function bodies with `fetch` calls and update the store from the responses, or move to React Query. The types in `src/types/index.ts` map directly to database tables.

## What is simulated

- Verification (an admin approves accounts manually), phone calls (a toast shows the number), WhatsApp (opens a `wa.me` link), SMS, payments and logistics. None of these are processed.
- The district map is a **schematic tile map**: districts are placed roughly by position and labelled as not to scale. No geographic boundaries were invented.
- Analytics are calculated from demonstration data.

## Tech stack

React 18 · TypeScript · Vite 5 · Tailwind CSS 3 · React Router 6 · Zustand (persist) · React Hook Form · Recharts · Lucide icons · Fontsource fonts.

---

*Think Bold. Create Fearlessly. Inspire Always.* — Team FEMORA
