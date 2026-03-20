# 🍗 Chicken Pastil-Anne — Ordering System

> **Tulog kana nakangiti kapa!**  
> A mobile-first restaurant ordering system with Messenger integration, admin dashboard, and real-time capabilities.

---

## 📁 Project Structure

```
/src
  /components       → Reusable UI (MenuCard, CartDrawer, QtyCtrl, etc.)
  /pages            → CustomerPage, AdminDashboard, AdminLogin
  /hooks            → useCart, useToast, useMenu, useOrders
  /store            → Zustand stores (cart, admin, menu)
  /utils            → formatPrice, generateOrderId, sanitize
  /services         → supabase.js, messengerService.js
  App.jsx           → Root router
  main.jsx          → Entry point
```

---

## ⚙️ Tech Stack

| Layer     | Tech                    |
|-----------|-------------------------|
| Frontend  | React + Vite            |
| Styling   | Tailwind CSS            |
| State     | Zustand                 |
| Backend   | Supabase (PostgreSQL)   |
| Auth      | Supabase Auth           |
| Realtime  | Supabase Realtime       |
| Storage   | Supabase Storage        |
| Hosting   | Vercel (frontend)       |

---

## 🚀 Setup Guide

### 1. Clone & Install

```bash
git clone https://github.com/youruser/pastil-anne.git
cd pastil-anne
npm install
```

### 2. Supabase Setup

1. Go to [supabase.com](https://supabase.com) → New Project
2. Copy your **Project URL** and **anon key** from Settings → API
3. Run `supabase_schema.sql` in the SQL Editor
4. Enable Realtime in Database → Replication for `orders` and `menu_items`
5. Create storage bucket: `menu-images` (public, 5MB limit)

### 3. Environment Variables

Create `.env` in your project root:

```env
VITE_SUPABASE_URL=https://yourproject.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key_here
VITE_MESSENGER_PAGE=AcentraTechSolution
VITE_DELIVERY_FEE=50
```

> ⚠️ **NEVER** put your `service_role` key in frontend code.

### 4. Supabase Client Setup

```js
// src/services/supabase.js
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = createClient(supabaseUrl, supabaseKey)
```

### 5. Admin User Setup

In Supabase Dashboard → Authentication → Users:
1. Click **Add User**
2. Email: `admin@pastilanne.com`
3. Password: (choose a strong one)
4. Confirm email manually

---

## 🔐 Admin Access

- URL: `yoursite.com/#admin` or click **Admin** in the header
- Demo credentials: `admin@pastilanne.com` / `admin123`
- Change credentials in Supabase Auth after deployment

---

## 📱 Order Flow

```
Customer adds items → Cart → Checkout form
  → Save to Supabase orders table
  → Generate Messenger URL with encoded message
  → window.open('https://m.me/PageName?text=...', '_blank')
  → Admin sees order in real-time dashboard
  → Admin updates status (pending → preparing → completed)
```

### Messenger Message Format

```
Hello! I would like to place an order.

📋 ITEMS:
• 2x Chicken Silog — ₱278
• 1x Fries — ₱68

💰 Subtotal: ₱346
🛵 Delivery Fee: ₱50
💵 TOTAL: ₱396

👤 Name: Juan dela Cruz
📱 Phone: 09123456789
📍 Address: 123 Main St, Guiguinto
🚀 Order Type: Delivery
💳 Payment: GCASH
📝 Notes: Extra spicy please
🆔 Order ID: ORD-1716000000-AB12

Please confirm my order. Salamat!
```

---

## 🛒 Features

### Customer App
- ✅ Tab-based category navigation (no long scroll)
- ✅ 2-column mobile menu grid
- ✅ Search with debounce
- ✅ Bestseller badges
- ✅ Sticky cart bar (mobile) / sidebar (desktop)
- ✅ Full checkout with validation
- ✅ Order type: Delivery / Pickup / Dine-in
- ✅ Payment: GCash, PayMaya, COD, Cashier
- ✅ Messenger redirect with encoded order
- ✅ Order confirmation modal
- ✅ Toast notifications

### Admin Dashboard
- ✅ Protected login
- ✅ Dashboard stats (total orders, revenue, pending, today)
- ✅ Orders list with status updates
- ✅ Menu management (toggle available / bestseller)
- ✅ QR code generator
- ✅ Auto-sync (polling + focus event)

---

## 📡 Real-time (Supabase)

```js
// In admin dashboard
const subscription = supabase
  .channel('orders')
  .on('postgres_changes', {
    event: 'INSERT',
    schema: 'public',
    table: 'orders'
  }, (payload) => {
    setOrders(prev => [payload.new, ...prev])
    toast('New order received! 🎉', 'success')
  })
  .subscribe()

return () => supabase.removeChannel(subscription)
```

---

## 🗄️ Supabase Data Fetching

```js
// Fetch menu
const { data: items } = await supabase
  .from('menu_items')
  .select('*, categories(*)')
  .eq('available', true)
  .order('sort_order')

// Insert order
const { error } = await supabase
  .from('orders')
  .insert([{
    id: orderId,
    customer_name: form.name,
    phone: form.phone,
    address: form.address,
    order_type: form.orderType,
    payment: form.payment,
    notes: form.notes,
    subtotal, delivery_fee: deliveryFee, total,
    items: cart.items,
    status: 'pending'
  }])
```

---

## 🌐 Deploy to Vercel

```bash
npm run build
npx vercel deploy --prod
```

Set environment variables in Vercel Dashboard → Settings → Environment Variables.

---

## 🖨️ QR Code

The admin dashboard includes a built-in QR code that links to the ordering page. Use **Print** to create physical copies for tables, counters, or flyers.

---

## 📞 Restaurant Info

| Field   | Value |
|---------|-------|
| Name    | Chicken Pastil-Anne |
| Tagline | Tulog kana nakangiti kapa! |
| Address | C. Mercado St (Cruz), Guiguinto, Philippines |
| Phone   | 0909 059 8491 |
| GCash   | 0909 059 8491 |
| FB Page | AcentraTechSolution |
| Delivery Fee | ₱50 |

---

## 🔒 Security Checklist

- [x] RLS enabled on all tables
- [x] Anon key only in frontend (public read)
- [x] Service role key never exposed
- [x] Form validation (XSS prevention via React's escaping)
- [x] Input sanitization
- [x] Admin route protection
- [x] Env vars via `.env` (gitignored)

---

## 📄 License

MIT — Free to use and modify for Chicken Pastil-Anne.
