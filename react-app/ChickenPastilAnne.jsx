import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { useState, useEffect, useRef, useCallback, useMemo } from "react";

// ─── DESIGN TOKENS ────────────────────────────────────────────────────────────
const style = document.createElement("style");
style.textContent = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;900&family=DM+Sans:wght@300;400;500;600;700&family=Bebas+Neue&display=swap');
  :root {
    --red:     #C0392B;
    --red2:    #E74C3C;
    --gold:    #F39C12;
    --gold2:   #F1C40F;
    --dark:    #1a0a00;
    --dark2:   #2d1200;
    --cream:   #FFF8F0;
    --warm:    #FDF0E0;
    --muted:   #8B6F5E;
    --border:  rgba(243,156,18,0.25);
    --shadow:  0 4px 24px rgba(0,0,0,0.18);
    --radius:  14px;
    --ff-head: 'Bebas Neue', cursive;
    --ff-disp: 'Playfair Display', serif;
    --ff-body: 'DM Sans', sans-serif;
  }
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  html { scroll-behavior: smooth; }
  body { font-family: var(--ff-body); background: var(--cream); color: var(--dark); }
  ::-webkit-scrollbar { width: 4px; height: 4px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: var(--gold); border-radius: 99px; }

  /* ANIMATIONS */
  @keyframes fadeUp   { from { opacity:0; transform:translateY(20px); } to { opacity:1; transform:translateY(0); } }
  @keyframes fadeIn   { from { opacity:0 } to { opacity:1 } }
  @keyframes slideUp  { from { transform:translateY(100%); } to { transform:translateY(0); } }
  @keyframes pop      { 0%{transform:scale(1)} 50%{transform:scale(1.18)} 100%{transform:scale(1)} }
  @keyframes shake    { 0%,100%{transform:translateX(0)} 25%{transform:translateX(-4px)} 75%{transform:translateX(4px)} }
  @keyframes spin     { to { transform:rotate(360deg); } }
  @keyframes pulse    { 0%,100%{opacity:1} 50%{opacity:.5} }
  @keyframes badgePop { 0%{transform:scale(0) rotate(-20deg)} 80%{transform:scale(1.1) rotate(3deg)} 100%{transform:scale(1) rotate(0)} }
  @keyframes shimmer  { 0%{background-position:-200% 0} 100%{background-position:200% 0} }
  @keyframes toastIn  { from{transform:translateX(110%);opacity:0} to{transform:translateX(0);opacity:1} }
  @keyframes toastOut { from{transform:translateX(0);opacity:1} to{transform:translateX(110%);opacity:0} }
  @keyframes flicker  { 0%,100%{opacity:1} 50%{opacity:.85} 75%{opacity:.95} }

  .fade-up   { animation: fadeUp  0.4s ease both; }
  .fade-in   { animation: fadeIn  0.3s ease both; }
  .slide-up  { animation: slideUp 0.35s cubic-bezier(.16,1,.3,1) both; }
  .pop       { animation: pop     0.3s ease; }

  /* SKELETON */
  .skel { background: linear-gradient(90deg,#ece0d4 25%,#f7ede0 50%,#ece0d4 75%); background-size:200% 100%; animation:shimmer 1.4s infinite; border-radius:8px; }

  /* SCROLLBAR HIDDEN */
  .no-scroll { -ms-overflow-style:none; scrollbar-width:none; }
  .no-scroll::-webkit-scrollbar { display:none; }

  /* TOAST */
  .toast { position:fixed; top:16px; right:16px; z-index:9999; display:flex; flex-direction:column; gap:8px; pointer-events:none; }
  .toast-item { background:var(--dark); color:white; padding:12px 18px; border-radius:10px; font-size:14px; font-family:var(--ff-body); font-weight:500; display:flex; align-items:center; gap:8px; box-shadow:0 8px 24px rgba(0,0,0,.25); animation:toastIn .3s ease; min-width:220px; border-left:3px solid var(--gold); pointer-events:auto; }
  .toast-item.out { animation:toastOut .3s ease forwards; }
  .toast-item.success { border-left-color:#27ae60; }
  .toast-item.error   { border-left-color:var(--red); }
  .toast-item.info    { border-left-color:#3498db; }

  /* BADGE */
  .badge-best { background: linear-gradient(135deg,var(--gold),var(--red)); color:white; font-size:9px; font-weight:700; letter-spacing:.5px; padding:2px 7px; border-radius:99px; text-transform:uppercase; animation:badgePop .5s ease; display:inline-flex; align-items:center; gap:3px; }

  /* BTN */
  .btn { font-family:var(--ff-body); cursor:pointer; border:none; border-radius:10px; font-weight:600; transition:all .2s; display:inline-flex; align-items:center; justify-content:center; gap:6px; }
  .btn:active { transform:scale(.96); }
  .btn-primary { background:linear-gradient(135deg,var(--red),var(--red2)); color:white; padding:12px 24px; font-size:15px; box-shadow:0 4px 14px rgba(192,57,43,.4); }
  .btn-primary:hover { box-shadow:0 6px 20px rgba(192,57,43,.5); transform:translateY(-1px); }
  .btn-gold { background:linear-gradient(135deg,var(--gold),var(--gold2)); color:var(--dark); padding:12px 24px; font-size:15px; font-weight:700; box-shadow:0 4px 14px rgba(243,156,18,.35); }
  .btn-gold:hover { transform:translateY(-1px); box-shadow:0 6px 20px rgba(243,156,18,.45); }
  .btn-outline { background:transparent; border:2px solid var(--gold); color:var(--gold); padding:10px 20px; font-size:14px; }
  .btn-outline:hover { background:var(--gold); color:var(--dark); }
  .btn-ghost { background:rgba(255,255,255,.08); color:var(--cream); padding:8px 16px; font-size:13px; border:1px solid rgba(255,255,255,.15); }
  .btn-sm { padding:6px 14px; font-size:13px; }
  .btn-icon { padding:8px; border-radius:50%; min-width:36px; height:36px; }

  /* CARD */
  .card { background:white; border-radius:var(--radius); box-shadow:0 2px 12px rgba(0,0,0,.07); overflow:hidden; transition:box-shadow .2s, transform .2s; }
  .card:hover { box-shadow:0 6px 24px rgba(0,0,0,.12); }

  /* INPUT */
  .input { font-family:var(--ff-body); width:100%; padding:11px 14px; border:1.5px solid #e0d4c8; border-radius:10px; font-size:14px; background:white; transition:border .2s; outline:none; color:var(--dark); }
  .input:focus { border-color:var(--gold); box-shadow:0 0 0 3px rgba(243,156,18,.12); }
  .input::placeholder { color:#bbb; }
  .label { font-size:13px; font-weight:600; color:var(--dark2); margin-bottom:5px; display:block; }

  /* MODAL OVERLAY */
  .overlay { position:fixed; inset:0; background:rgba(20,6,0,.65); z-index:500; display:flex; align-items:flex-end; justify-content:center; animation:fadeIn .2s; backdrop-filter:blur(3px); }
  .overlay.center { align-items:center; }
  .modal-sheet { background:white; border-radius:20px 20px 0 0; width:100%; max-width:480px; max-height:92vh; overflow-y:auto; animation:slideUp .35s cubic-bezier(.16,1,.3,1); }
  .modal-center { background:white; border-radius:var(--radius); width:90%; max-width:460px; max-height:90vh; overflow-y:auto; animation:fadeUp .3s ease; }

  /* QTY CONTROL */
  .qty-ctrl { display:flex; align-items:center; gap:8px; }
  .qty-btn { width:30px; height:30px; border-radius:50%; border:none; cursor:pointer; font-size:18px; line-height:1; display:flex; align-items:center; justify-content:center; font-weight:700; transition:all .15s; }
  .qty-btn.minus { background:#fee2e2; color:var(--red); }
  .qty-btn.minus:hover { background:var(--red); color:white; }
  .qty-btn.plus  { background:#fef3c7; color:var(--gold); }
  .qty-btn.plus:hover  { background:var(--gold); color:white; }
  .qty-num { font-weight:700; font-size:16px; min-width:22px; text-align:center; }

  /* CATEGORY TABS */
  .cat-tabs { display:flex; gap:8px; overflow-x:auto; padding:12px 16px; background:white; border-bottom:1px solid var(--border); }
  .cat-tabs::-webkit-scrollbar { display:none; }
  .cat-tab { flex-shrink:0; padding:8px 16px; border-radius:99px; font-size:13px; font-weight:600; cursor:pointer; border:none; transition:all .2s; white-space:nowrap; }
  .cat-tab.active { background:linear-gradient(135deg,var(--red),var(--red2)); color:white; box-shadow:0 3px 12px rgba(192,57,43,.3); }
  .cat-tab:not(.active) { background:#f5ebe0; color:var(--muted); }
  .cat-tab:not(.active):hover { background:#eedcc8; color:var(--dark); }

  /* MENU GRID */
  .menu-grid { display:grid; grid-template-columns:1fr 1fr; gap:12px; padding:12px 12px 120px; }
  @media(min-width:640px) { .menu-grid { grid-template-columns:repeat(3,1fr); padding-bottom:24px; } }
  @media(min-width:1024px) { .menu-grid { grid-template-columns:repeat(4,1fr); } }

  /* MENU ITEM CARD */
  .menu-card { background:white; border-radius:14px; overflow:hidden; box-shadow:0 2px 10px rgba(0,0,0,.08); cursor:pointer; transition:transform .2s, box-shadow .2s; position:relative; }
  .menu-card:active { transform:scale(.97); }
  .menu-card:hover { transform:translateY(-3px); box-shadow:0 8px 24px rgba(0,0,0,.14); }
  .menu-card.unavailable { opacity:.55; pointer-events:none; }
  .menu-img-wrap { position:relative; padding-top:72%; overflow:hidden; background:linear-gradient(135deg,#f5ebe0,#eedcc8); }
  .menu-img { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; transition:transform .3s; }
  .menu-card:hover .menu-img { transform:scale(1.06); }
  .menu-img-placeholder { position:absolute; inset:0; display:flex; align-items:center; justify-content:center; font-size:40px; }
  .menu-body { padding:10px; }
  .menu-name { font-size:13px; font-weight:700; color:var(--dark); line-height:1.3; margin-bottom:6px; }
  .menu-price { font-size:16px; font-weight:800; color:var(--red); font-family:var(--ff-head); letter-spacing:.5px; }
  .menu-desc { font-size:11px; color:var(--muted); margin-top:3px; line-height:1.4; }
  .add-btn { position:absolute; bottom:44px; right:8px; width:30px; height:30px; border-radius:50%; background:linear-gradient(135deg,var(--gold),var(--gold2)); border:none; cursor:pointer; display:flex; align-items:center; justify-content:center; font-size:18px; color:var(--dark); box-shadow:0 3px 10px rgba(243,156,18,.4); transition:transform .2s; }
  .add-btn:hover { transform:scale(1.15); }
  .unavail-tag { position:absolute; top:8px; left:8px; background:rgba(0,0,0,.65); color:white; font-size:10px; font-weight:600; padding:2px 8px; border-radius:99px; }

  /* CART DRAWER (mobile bottom) */
  .cart-bar { position:fixed; bottom:0; left:0; right:0; z-index:400; background:linear-gradient(135deg,var(--dark2),var(--dark)); border-top:2px solid var(--gold); padding:12px 16px; display:flex; align-items:center; gap:12px; cursor:pointer; transition:transform .3s; }
  .cart-bar:hover { background:linear-gradient(135deg,#3d1a00,var(--dark2)); }
  .cart-count { background:var(--red); color:white; border-radius:50%; width:24px; height:24px; display:flex; align-items:center; justify-content:center; font-size:12px; font-weight:700; flex-shrink:0; }
  .cart-bar-label { flex:1; color:white; font-weight:600; font-size:15px; }
  .cart-bar-total { color:var(--gold); font-weight:800; font-size:17px; font-family:var(--ff-head); letter-spacing:.5px; }

  /* CART DRAWER PANEL */
  .cart-drawer { position:fixed; inset:0; z-index:600; display:flex; flex-direction:column; }
  .cart-drawer-bg { position:absolute; inset:0; background:rgba(20,6,0,.7); backdrop-filter:blur(4px); animation:fadeIn .2s; }
  .cart-panel { position:absolute; bottom:0; left:0; right:0; background:white; border-radius:20px 20px 0 0; max-height:85vh; display:flex; flex-direction:column; animation:slideUp .35s cubic-bezier(.16,1,.3,1); }
  .cart-header { padding:16px 20px; border-bottom:1px solid #f0e0d0; display:flex; align-items:center; justify-content:space-between; flex-shrink:0; }
  .cart-items { flex:1; overflow-y:auto; padding:12px 16px; }
  .cart-item { display:flex; align-items:center; gap:12px; padding:10px 0; border-bottom:1px solid #f5ece2; }
  .cart-item-img { width:52px; height:52px; border-radius:10px; object-fit:cover; background:#f5ebe0; flex-shrink:0; display:flex; align-items:center; justify-content:center; font-size:22px; }
  .cart-item-info { flex:1; min-width:0; }
  .cart-item-name { font-size:14px; font-weight:600; color:var(--dark); }
  .cart-item-price { font-size:13px; color:var(--muted); margin-top:2px; }
  .cart-footer { padding:16px 20px; border-top:1px solid #f0e0d0; flex-shrink:0; background:white; }
  .cart-row { display:flex; justify-content:space-between; align-items:center; font-size:14px; margin-bottom:6px; color:var(--muted); }
  .cart-total-row { font-size:18px; font-weight:800; color:var(--dark); border-top:2px solid var(--border); padding-top:10px; margin-top:6px; }

  /* HEADER */
  .app-header { background:linear-gradient(135deg,var(--dark2) 0%,var(--dark) 60%,#3d0800 100%); padding:0 16px; display:flex; align-items:center; gap:12px; position:sticky; top:0; z-index:300; height:60px; border-bottom:2px solid var(--gold); }
  .header-logo { font-family:var(--ff-head); font-size:22px; color:var(--gold); letter-spacing:1px; line-height:1; }
  .header-tagline { font-size:10px; color:rgba(255,255,255,.6); font-style:italic; line-height:1.2; }
  .header-search { flex:1; max-width:280px; }
  .search-input { background:rgba(255,255,255,.1); border:1.5px solid rgba(255,255,255,.15); color:white; padding:8px 14px 8px 36px; border-radius:99px; font-size:13px; width:100%; outline:none; transition:all .2s; font-family:var(--ff-body); }
  .search-input::placeholder { color:rgba(255,255,255,.4); }
  .search-input:focus { background:rgba(255,255,255,.15); border-color:var(--gold); }
  .search-wrap { position:relative; }
  .search-icon { position:absolute; left:12px; top:50%; transform:translateY(-50%); opacity:.5; font-size:14px; pointer-events:none; }

  /* CHECKOUT */
  .checkout-section { padding:20px; border-bottom:1px solid #f0e0d0; }
  .checkout-title { font-size:11px; text-transform:uppercase; letter-spacing:1px; color:var(--muted); font-weight:600; margin-bottom:12px; }
  .radio-group { display:flex; gap:8px; flex-wrap:wrap; }
  .radio-btn { padding:8px 16px; border-radius:99px; border:2px solid #e0d4c8; background:white; font-size:13px; font-weight:600; cursor:pointer; transition:all .2s; color:var(--muted); }
  .radio-btn.active { border-color:var(--red); background:rgba(192,57,43,.08); color:var(--red); }

  /* ORDER SUMMARY */
  .order-item-row { display:flex; gap:10px; padding:8px 0; border-bottom:1px solid #f5ece2; align-items:center; }
  .order-item-emoji { width:36px; height:36px; border-radius:8px; background:#f5ebe0; display:flex; align-items:center; justify-content:center; font-size:18px; flex-shrink:0; }

  /* ADMIN */
  .admin-sidebar { width:240px; background:var(--dark); min-height:100vh; padding:24px 0; flex-shrink:0; }
  .admin-main { flex:1; padding:24px; background:#f8f0e8; min-height:100vh; overflow-y:auto; }
  .admin-nav-item { display:flex; align-items:center; gap:10px; padding:12px 20px; color:rgba(255,255,255,.65); font-size:14px; font-weight:500; cursor:pointer; transition:all .2s; }
  .admin-nav-item:hover { background:rgba(255,255,255,.07); color:white; }
  .admin-nav-item.active { background:rgba(243,156,18,.15); color:var(--gold); border-left:3px solid var(--gold); }
  .stat-card { background:white; border-radius:14px; padding:20px; box-shadow:0 2px 12px rgba(0,0,0,.07); }
  .stat-num { font-family:var(--ff-head); font-size:40px; color:var(--red); letter-spacing:1px; }
  .stat-label { font-size:13px; color:var(--muted); font-weight:500; }
  .admin-table { width:100%; border-collapse:collapse; font-size:14px; }
  .admin-table th { text-align:left; padding:10px 12px; background:#f0e4d8; font-size:12px; font-weight:700; text-transform:uppercase; letter-spacing:.5px; color:var(--muted); }
  .admin-table td { padding:11px 12px; border-bottom:1px solid #f0e4d8; vertical-align:middle; }
  .admin-table tr:hover td { background:#fdf7f0; }
  .status-badge { padding:3px 10px; border-radius:99px; font-size:11px; font-weight:700; text-transform:uppercase; }
  .status-pending  { background:#fef3c7; color:#d97706; }
  .status-preparing{ background:#dbeafe; color:#2563eb; }
  .status-completed{ background:#d1fae5; color:#059669; }
  .status-cancelled{ background:#fee2e2; color:#dc2626; }
  .toggle { position:relative; width:40px; height:22px; }
  .toggle input { opacity:0; width:0; height:0; }
  .toggle-slider { position:absolute; cursor:pointer; inset:0; background:#e0d4c8; border-radius:99px; transition:.2s; }
  .toggle-slider::before { content:''; position:absolute; width:16px; height:16px; left:3px; bottom:3px; background:white; border-radius:50%; transition:.2s; }
  .toggle input:checked + .toggle-slider { background:var(--gold); }
  .toggle input:checked + .toggle-slider::before { transform:translateX(18px); }

  /* HERO */
  .hero { background:linear-gradient(135deg,var(--dark2) 0%,#4a1500 50%,var(--dark) 100%); padding:32px 20px; position:relative; overflow:hidden; }
  .hero::before { content:''; position:absolute; inset:0; background:url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23F39C12' fill-opacity='0.04'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E"); }
  .hero-title { font-family:var(--ff-head); font-size:clamp(32px,8vw,54px); color:var(--gold); letter-spacing:2px; line-height:1; text-shadow:0 3px 20px rgba(243,156,18,.3); }
  .hero-sub { color:rgba(255,255,255,.8); font-size:14px; font-style:italic; margin-top:6px; }
  .hero-pills { display:flex; gap:8px; margin-top:16px; flex-wrap:wrap; }
  .hero-pill { background:rgba(255,255,255,.1); border:1px solid rgba(255,255,255,.2); color:rgba(255,255,255,.8); padding:5px 12px; border-radius:99px; font-size:12px; display:flex; align-items:center; gap:5px; }

  /* LOADING */
  .loading-screen { position:fixed; inset:0; background:var(--dark); display:flex; flex-direction:column; align-items:center; justify-content:center; z-index:9999; }
  .loading-logo { font-family:var(--ff-head); font-size:48px; color:var(--gold); letter-spacing:3px; animation:flicker 2s infinite; }
  .loading-sub { color:rgba(255,255,255,.5); font-size:14px; margin-top:8px; }
  .loading-spinner { width:32px; height:32px; border:3px solid rgba(243,156,18,.2); border-top-color:var(--gold); border-radius:50%; animation:spin .8s linear infinite; margin-top:20px; }

  /* QR */
  .qr-wrap { background:white; border-radius:16px; padding:24px; display:inline-flex; flex-direction:column; align-items:center; gap:12px; }
  .qr-title { font-family:var(--ff-disp); font-size:16px; font-weight:700; color:var(--dark); text-align:center; }

  /* LOGIN */
  .login-page { min-height:100vh; background:linear-gradient(135deg,var(--dark2),var(--dark),#3d0800); display:flex; align-items:center; justify-content:center; padding:20px; }
  .login-card { background:white; border-radius:20px; padding:40px 32px; width:100%; max-width:380px; box-shadow:0 20px 60px rgba(0,0,0,.4); }

  /* SECTION HEADING */
  .section-head { padding:16px 16px 8px; display:flex; align-items:center; gap:10px; }
  .section-title { font-family:var(--ff-head); font-size:22px; color:var(--dark2); letter-spacing:1px; }
  .section-line { flex:1; height:2px; background:linear-gradient(90deg,var(--gold),transparent); border-radius:99px; }

  /* PROMO BANNER */
  .promo-banner { margin:12px; border-radius:14px; background:linear-gradient(135deg,#7B2D00,var(--red2)); padding:14px 18px; display:flex; align-items:center; gap:12px; color:white; overflow:hidden; position:relative; }
  .promo-banner::after { content:'🍗'; position:absolute; right:-8px; top:-8px; font-size:60px; opacity:.18; transform:rotate(20deg); }
  .promo-title { font-family:var(--ff-head); font-size:18px; letter-spacing:1px; }
  .promo-text { font-size:12px; opacity:.85; margin-top:2px; }

  /* COMBO BOX */
  .combo-box { margin:0 12px 12px; border-radius:14px; border:2px dashed var(--gold); background:rgba(243,156,18,.06); padding:14px 18px; }
  .combo-title { font-family:var(--ff-head); font-size:16px; color:var(--gold); letter-spacing:1px; }
  .combo-desc { font-size:12px; color:var(--muted); margin-top:4px; }
  .combo-price { font-family:var(--ff-head); font-size:28px; color:var(--red); letter-spacing:1px; margin-top:6px; }

  /* DESKTOP LAYOUT */
  @media(min-width:1024px) {
    .page-wrap { display:flex; max-width:1280px; margin:0 auto; }
    .cart-sidebar { width:340px; flex-shrink:0; position:sticky; top:60px; height:calc(100vh - 60px); border-left:1px solid var(--border); display:flex; flex-direction:column; background:white; }
    .cart-bar { display:none; }
    .menu-area { flex:1; overflow-y:auto; max-height:calc(100vh - 60px); }
  }
  @media(max-width:1023px) {
    .cart-sidebar { display:none; }
  }

  /* FORM ERRORS */
  .field-error { color:var(--red); font-size:11px; margin-top:4px; display:block; }

  /* FLAVOR CHIPS */
  .flavor-chip { padding:6px 14px; border-radius:99px; border:1.5px solid #e0d4c8; font-size:12px; font-weight:600; cursor:pointer; transition:all .2s; white-space:nowrap; }
  .flavor-chip.active { border-color:var(--gold); background:var(--gold); color:var(--dark); }

  /* NOTE */
  textarea.input { resize:vertical; min-height:72px; }

  /* CONFIRM ORDER */
  .confirm-header { background:linear-gradient(135deg,var(--dark2),var(--dark)); padding:20px; color:white; }
  .confirm-id { font-family:var(--ff-head); font-size:13px; letter-spacing:1px; color:var(--gold); }
  .success-icon { width:64px; height:64px; background:linear-gradient(135deg,#27ae60,#2ecc71); border-radius:50%; display:flex; align-items:center; justify-content:center; font-size:28px; margin:0 auto 12px; }
`;
document.head.appendChild(style);

// ─── MENU DATA (from images) ──────────────────────────────────────────────────
const MENU_DATA = {
  categories: [
    { id: "paldo", name: "🌟 Paldo Meal", icon: "🌟" },
    { id: "budget", name: "💰 May Budget", icon: "💰" },
    { id: "petsa", name: "🍳 Petsa d Peligro", icon: "🍳" },
    { id: "pastil", name: "🍚 Pastil Corner", icon: "🍚" },
    { id: "boneless", name: "🍗 Boneless Chicken", icon: "🍗" },
    { id: "short", name: "⚡ Short Order", icon: "⚡" },
    { id: "solo", name: "🍟 Solo Orders", icon: "🍟" },
  ],
  items: [
    // PALDO MEAL (Unli rice + free softdrinks + soup)
    { id:"p1", cat:"paldo", name:"Chicken Silog",  price:139, emoji:"🍗", bestseller:true,  available:true, desc:"Unli rice + softdrinks + soup" },
    { id:"p2", cat:"paldo", name:"Liempo Silog",   price:139, emoji:"🥩", bestseller:true,  available:true, desc:"Unli rice + softdrinks + soup" },
    { id:"p3", cat:"paldo", name:"Bagnet",          price:139, emoji:"🥓", bestseller:true,  available:true, desc:"Unli rice + softdrinks + soup" },
    { id:"p4", cat:"paldo", name:"Beef Sisig",      price:139, emoji:"🍲", bestseller:true,  available:true, desc:"Unli rice + softdrinks + soup" },
    { id:"p5", cat:"paldo", name:"Beef Tapa",       price:139, emoji:"🥩", bestseller:true,  available:true, desc:"Unli rice + softdrinks + soup" },
    { id:"p6", cat:"paldo", name:"Smoked Bacon",    price:139, emoji:"🥓", bestseller:true,  available:true, desc:"Unli rice + softdrinks + soup" },
    { id:"p7", cat:"paldo", name:"Pork Chop",       price:139, emoji:"🍖", bestseller:true,  available:true, desc:"Unli rice + softdrinks + soup" },
    // MAY BUDGET
    { id:"b1", cat:"budget", name:"Pork Tapa",       price:139, emoji:"🥩", bestseller:false, available:true, desc:"Unli rice + softdrinks + soup" },
    { id:"b2", cat:"budget", name:"Pork Sisig",      price:139, emoji:"🍲", bestseller:false, available:true, desc:"Unli rice + softdrinks + soup" },
    { id:"b3", cat:"budget", name:"Bangus (Boneless)",price:139,emoji:"🐟", bestseller:false, available:true, desc:"Unli rice + softdrinks + soup" },
    { id:"b4", cat:"budget", name:"Dinakdakan",      price:139, emoji:"🍽️", bestseller:false, available:true, desc:"Unli rice + softdrinks + soup" },
    { id:"b5", cat:"budget", name:"Tocilog",         price:139, emoji:"🍳", bestseller:false, available:true, desc:"Unli rice + softdrinks + soup" },
    { id:"b6", cat:"budget", name:"Chicken Fillet",  price:139, emoji:"🍗", bestseller:false, available:true, desc:"Unli rice + softdrinks + soup" },
    { id:"b7", cat:"budget", name:"Cheesy Hungarian",price:139, emoji:"🌭", bestseller:false, available:true, desc:"Unli rice + softdrinks + soup" },
    { id:"b8", cat:"budget", name:"Tonkatsu",        price:139, emoji:"🥩", bestseller:false, available:true, desc:"Unli rice + softdrinks + soup" },
    // PETSA D PELIGRO (1 rice + soup)
    { id:"pd1", cat:"petsa", name:"Hotsilog",        price:139, emoji:"🌭", bestseller:false, available:true, desc:"1 rice + soup included" },
    { id:"pd2", cat:"petsa", name:"Shanghai",        price:139, emoji:"🥟", bestseller:false, available:true, desc:"1 rice + soup included" },
    { id:"pd3", cat:"petsa", name:"Longganisa",      price:139, emoji:"🌭", bestseller:false, available:true, desc:"1 rice + soup included" },
    { id:"pd4", cat:"petsa", name:"Luncheon",        price:139, emoji:"🍱", bestseller:false, available:true, desc:"1 rice + soup included" },
    { id:"pd5", cat:"petsa", name:"Nuggets",         price:139, emoji:"🍗", bestseller:false, available:true, desc:"1 rice + soup included" },
    { id:"pd6", cat:"petsa", name:"Chicken Poppers", price:139, emoji:"🍗", bestseller:false, available:true, desc:"1 rice + soup included" },
    // PASTIL CORNER (no unli rice)
    { id:"ps1", cat:"pastil", name:"Pastil w/ Rice (Regular)", price:35, emoji:"🍚", bestseller:false, available:true, desc:"Classic pastil with rice" },
    { id:"ps2", cat:"pastil", name:"2pcs Pastil w/ Rice",      price:65, emoji:"🍚", bestseller:false, available:true, desc:"Buy 1 Take 1 deal!" },
    { id:"ps3", cat:"pastil", name:"Pastil Classic",           price:59, emoji:"🍽️", bestseller:false, available:true, desc:"Pastil + Rice + Egg + Kamatis + Pipino" },
    { id:"ps4", cat:"pastil", name:"Pastil L1 (Garlic)",       price:99, emoji:"🍽️", bestseller:false, available:true, desc:"Special garlic longganisa + Egg + Kamatis + Talong + Pipino" },
    { id:"ps5", cat:"pastil", name:"Pastil L2 (Spicy)",        price:99, emoji:"🌶️", bestseller:false, available:true, desc:"Special spicy longganisa + Egg + Kamatis + Talong + Pipino" },
    { id:"ps6", cat:"pastil", name:"Pastil Combo 1",           price:79, emoji:"🍽️", bestseller:false, available:true, desc:"Maling + Pipino + Kamatis + Talong" },
    { id:"ps7", cat:"pastil", name:"Pastil Combo 2",           price:89, emoji:"🍽️", bestseller:false, available:true, desc:"Maling + Pipino + Egg + Kamatis + Talong" },
    { id:"ps8", cat:"pastil", name:"Pastil Overload",          price:119, emoji:"🔥",bestseller:false, available:true, desc:"Special longganisa + Maling + Egg + Talong + Kamatis + Talong" },
    // BONELESS CHICKEN
    { id:"bc1", cat:"boneless", name:"Boneless Chicken - Gravy",      price:129, emoji:"🍗", bestseller:false, available:true, desc:"Unli rice + softdrinks + soup • Flavored" },
    { id:"bc2", cat:"boneless", name:"Boneless Chicken - Korean BBQ", price:129, emoji:"🍗", bestseller:false, available:true, desc:"Unli rice + softdrinks + soup • Flavored" },
    { id:"bc3", cat:"boneless", name:"Boneless Chicken - Honey Butter",price:129,emoji:"🍯", bestseller:false, available:true, desc:"Unli rice + softdrinks + soup • Flavored" },
    { id:"bc4", cat:"boneless", name:"Boneless Chicken - Soy Garlic", price:129, emoji:"🧄", bestseller:false, available:true, desc:"Unli rice + softdrinks + soup • Flavored" },
    { id:"bc5", cat:"boneless", name:"Boneless Chicken - Cheese",     price:129, emoji:"🧀", bestseller:false, available:true, desc:"Unli rice + softdrinks + soup • Flavored" },
    { id:"bc6", cat:"boneless", name:"Boneless Chicken - Garlic Mayo",price:129, emoji:"🍗", bestseller:false, available:true, desc:"Unli rice + softdrinks + soup • Flavored" },
    // SAUCE JARS
    { id:"bc7", cat:"boneless", name:"Pastil-Anne Sauce (Spicy)",    price:119, emoji:"🫙", bestseller:false, available:true, desc:"Chicken Pastil-Anne signature spicy sauce jar" },
    { id:"bc8", cat:"boneless", name:"Pastil-Anne Sauce (Original)", price:109, emoji:"🫙", bestseller:false, available:true, desc:"Chicken Pastil-Anne signature original sauce jar" },
    // SHORT ORDER
    { id:"so1", cat:"short", name:"Beef Sisig",   price:150, emoji:"🍲", bestseller:false, available:true, desc:"Short order • No rice" },
    { id:"so2", cat:"short", name:"Beef Tapa",    price:150, emoji:"🥩", bestseller:false, available:true, desc:"Short order • No rice" },
    { id:"so3", cat:"short", name:"Dinakdakan",   price:150, emoji:"🍽️", bestseller:false, available:true, desc:"Short order • No rice" },
    { id:"so4", cat:"short", name:"Chicken",      price:130, emoji:"🍗", bestseller:false, available:true, desc:"Short order • No rice" },
    { id:"so5", cat:"short", name:"Liempo",       price:130, emoji:"🥩", bestseller:false, available:true, desc:"Short order • No rice" },
    { id:"so6", cat:"short", name:"Pork Bagnet",  price:130, emoji:"🥓", bestseller:false, available:true, desc:"Short order • No rice" },
    { id:"so7", cat:"short", name:"Pork Sisig",   price:95,  emoji:"🍲", bestseller:false, available:true, desc:"Short order • No rice" },
    { id:"so8", cat:"short", name:"Pork Tapa",    price:90,  emoji:"🥩", bestseller:false, available:true, desc:"Short order • No rice" },
    { id:"so9", cat:"short", name:"Porkchop",     price:85,  emoji:"🍖", bestseller:false, available:true, desc:"Short order • No rice" },
    // SOLO ORDERS (sides)
    { id:"sl1", cat:"solo", name:"Fries",                   price:68,  emoji:"🍟", bestseller:false, available:true, desc:"Cheese, BBQ, or Sour Cream" },
    { id:"sl2", cat:"solo", name:"Chicken Poppers",         price:68,  emoji:"🍗", bestseller:false, available:true, desc:"Honey, Butter, or Chilli Cheese" },
    { id:"sl3", cat:"solo", name:"Onion Rings",             price:68,  emoji:"🧅", bestseller:false, available:true, desc:"Crispy onion rings" },
    { id:"sl4", cat:"solo", name:"Nuggets (10 pcs)",        price:170, emoji:"🍗", bestseller:false, available:true, desc:"10 pieces chicken nuggets" },
    { id:"sl5", cat:"solo", name:"Shanghai (10 pcs)",       price:120, emoji:"🥟", bestseller:false, available:true, desc:"10 pieces shanghai" },
    { id:"sl6", cat:"solo", name:"Shanghai (20 pcs)",       price:220, emoji:"🥟", bestseller:false, available:true, desc:"20 pieces shanghai" },
    { id:"sl7", cat:"solo", name:"Shanghai (28 pcs)",       price:320, emoji:"🥟", bestseller:false, available:true, desc:"28 pieces shanghai" },
    { id:"sl8", cat:"solo", name:"Extra Longganisa",        price:40,  emoji:"🌭", bestseller:false, available:true, desc:"Add-on" },
    { id:"sl9", cat:"solo", name:"Extra Luncheon",          price:25,  emoji:"🍱", bestseller:false, available:true, desc:"Add-on" },
    { id:"sl10",cat:"solo", name:"Extra Rice",              price:20,  emoji:"🍚", bestseller:false, available:true, desc:"Add-on" },
    { id:"sl11",cat:"solo", name:"Fried Egg",               price:15,  emoji:"🍳", bestseller:false, available:true, desc:"Add-on" },
  ]
};

const DELIVERY_FEE = 50;
const RESTAURANT = {
  name: "Chicken Pastil-Anne",
  tagline: "Tulog kana nakangiti kapa!",
  address: "C. Mercado St (Cruz), Guiguinto, Philippines",
  phone: "0909 059 8491",
  fb: "AcentraTechSolution",
  messengerUrl: "https://m.me/AcentraTechSolution"
};

// ─── STORAGE HELPERS ─────────────────────────────────────────────────────────
const LS = {
  get: (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
};

// ─── ORDER DB (in-memory for demo, replace with Supabase) ────────────────────
let ORDERS_DB = LS.get("pastil_orders", []);
let MENU_STATE = LS.get("pastil_menu", MENU_DATA.items);

// ─── TOAST SYSTEM ─────────────────────────────────────────────────────────────
let toastId = 0;
const ToastContext = { listeners: [] };
function useToast() {
  const [toasts, setToasts] = useState([]);
  useEffect(() => {
    const handler = (t) => setToasts(p => [...p, t]);
    ToastContext.listeners.push(handler);
    return () => { ToastContext.listeners = ToastContext.listeners.filter(l => l !== handler); };
  }, []);
  const remove = (id) => setToasts(p => p.map(t => t.id === id ? { ...t, out: true } : t));
  useEffect(() => { toasts.filter(t => t.out).forEach(t => setTimeout(() => setToasts(p => p.filter(x => x.id !== t.id)), 300)); }, [toasts]);
  return { toasts, remove };
}
function toast(msg, type = "success") {
  const id = ++toastId;
  ToastContext.listeners.forEach(l => l({ id, msg, type }));
  setTimeout(() => { ToastContext.listeners.forEach(l => l({ id, out: true })); }, 3200);
}

function ToastContainer() {
  const { toasts, remove } = useToast();
  const icons = { success: "✓", error: "✕", info: "ℹ" };
  return (
    <div className="toast">
      {toasts.map(t => (
        <div key={t.id} className={`toast-item ${t.type || ""} ${t.out ? "out" : ""}`} onClick={() => remove(t.id)}>
          <span style={{ fontWeight: 800, fontSize: 16 }}>{icons[t.type] || "✓"}</span>
          {t.msg}
        </div>
      ))}
    </div>
  );
}

// ─── SKELETON ─────────────────────────────────────────────────────────────────
function SkeletonCard() {
  return (
    <div className="menu-card" style={{ pointerEvents: "none" }}>
      <div className="skel" style={{ paddingTop: "72%", borderRadius: "14px 14px 0 0" }} />
      <div style={{ padding: 10 }}>
        <div className="skel" style={{ height: 14, marginBottom: 6, borderRadius: 6 }} />
        <div className="skel" style={{ height: 20, width: "60%", borderRadius: 6 }} />
      </div>
    </div>
  );
}

// ─── QTY CONTROL ─────────────────────────────────────────────────────────────
function QtyCtrl({ qty, onMinus, onPlus }) {
  return (
    <div className="qty-ctrl">
      <button className="qty-btn minus" onClick={onMinus}>−</button>
      <span className="qty-num">{qty}</span>
      <button className="qty-btn plus" onClick={onPlus}>+</button>
    </div>
  );
}

// ─── MENU ITEM CARD ───────────────────────────────────────────────────────────
function MenuCard({ item, onAdd, cartQty }) {
  const [adding, setAdding] = useState(false);
  const handleAdd = (e) => {
    e.stopPropagation();
    setAdding(true);
    onAdd(item);
    setTimeout(() => setAdding(false), 300);
  };
  return (
    <div className={`menu-card fade-up ${!item.available ? "unavailable" : ""}`}>
      <div className="menu-img-wrap">
        <div className="menu-img-placeholder">{item.emoji}</div>
        {item.bestseller && <div style={{ position: "absolute", top: 8, left: 8 }}><span className="badge-best">⭐ Best</span></div>}
        {!item.available && <div className="unavail-tag">Unavailable</div>}
        {cartQty > 0 && (
          <div style={{ position: "absolute", top: 6, right: 6, background: "var(--red)", color: "white", borderRadius: "50%", width: 22, height: 22, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 800 }}>
            {cartQty}
          </div>
        )}
      </div>
      <div className="menu-body">
        <div className="menu-name">{item.name}</div>
        {item.desc && <div className="menu-desc">{item.desc}</div>}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 8 }}>
          <div className="menu-price">₱{item.price}</div>
          <button className={`btn btn-gold btn-sm ${adding ? "pop" : ""}`} onClick={handleAdd} style={{ padding: "5px 14px", fontSize: 12, borderRadius: 99, minWidth: 0 }}>
            + Add
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── CART STATE ───────────────────────────────────────────────────────────────
function useCart() {
  const [items, setItems] = useState(() => LS.get("pastil_cart", []));
  useEffect(() => { LS.set("pastil_cart", items); }, [items]);
  const add = (item) => setItems(p => {
    const ex = p.find(x => x.id === item.id);
    if (ex) return p.map(x => x.id === item.id ? { ...x, qty: x.qty + 1 } : x);
    return [...p, { ...item, qty: 1 }];
  });
  const remove = (id) => setItems(p => p.filter(x => x.id !== id));
  const update = (id, qty) => {
    if (qty < 1) { remove(id); return; }
    setItems(p => p.map(x => x.id === id ? { ...x, qty } : x));
  };
  const clear = () => setItems([]);
  const total = items.reduce((s, x) => s + x.price * x.qty, 0);
  const count = items.reduce((s, x) => s + x.qty, 0);
  return { items, add, remove, update, clear, total, count };
}

// ─── CART SIDEBAR (desktop) ───────────────────────────────────────────────────
function CartSidebar({ cart, onCheckout }) {
  return (
    <div className="cart-sidebar">
      <div className="cart-header" style={{ background: "var(--dark)", borderRadius: 0 }}>
        <div>
          <div style={{ fontFamily: "var(--ff-head)", fontSize: 22, color: "var(--gold)", letterSpacing: 1 }}>🛒 Your Order</div>
          <div style={{ fontSize: 12, color: "rgba(255,255,255,.5)", marginTop: 2 }}>{cart.count} item{cart.count !== 1 ? "s" : ""}</div>
        </div>
      </div>
      {cart.items.length === 0 ? (
        <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", color: "var(--muted)", gap: 8, padding: 24 }}>
          <div style={{ fontSize: 48 }}>🛒</div>
          <div style={{ fontWeight: 600 }}>Your cart is empty</div>
          <div style={{ fontSize: 13 }}>Add items to get started!</div>
        </div>
      ) : (
        <div className="cart-items" style={{ flex: 1 }}>
          {cart.items.map(item => (
            <div key={item.id} className="cart-item">
              <div className="cart-item-img">{item.emoji}</div>
              <div className="cart-item-info">
                <div className="cart-item-name">{item.name}</div>
                <div className="cart-item-price">₱{item.price} each</div>
              </div>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 4 }}>
                <QtyCtrl qty={item.qty} onMinus={() => cart.update(item.id, item.qty - 1)} onPlus={() => cart.update(item.id, item.qty + 1)} />
                <div style={{ fontWeight: 700, color: "var(--red)", fontSize: 14 }}>₱{item.price * item.qty}</div>
              </div>
            </div>
          ))}
        </div>
      )}
      <div className="cart-footer">
        <div className="cart-row"><span>Subtotal</span><span>₱{cart.total}</span></div>
        <div className="cart-row" style={{ fontSize: 12 }}><span>Delivery fee may apply</span><span>₱50</span></div>
        <div className="cart-row cart-total-row"><span>TOTAL</span><span style={{ color: "var(--red)" }}>₱{cart.total}</span></div>
        {cart.items.length > 0 && (
          <button className="btn btn-primary" style={{ width: "100%", marginTop: 14, fontSize: 15 }} onClick={onCheckout}>
            🛵 Place Order
          </button>
        )}
        {cart.items.length > 0 && (
          <button onClick={cart.clear} style={{ background: "none", border: "none", color: "var(--muted)", fontSize: 12, marginTop: 8, cursor: "pointer", width: "100%", textAlign: "center" }}>
            Clear cart
          </button>
        )}
      </div>
    </div>
  );
}

// ─── CART DRAWER (mobile) ─────────────────────────────────────────────────────
function CartDrawer({ cart, open, onClose, onCheckout }) {
  if (!open) return null;
  return (
    <div className="cart-drawer">
      <div className="cart-drawer-bg" onClick={onClose} />
      <div className="cart-panel">
        <div className="cart-header">
          <div style={{ fontFamily: "var(--ff-head)", fontSize: 22, color: "var(--dark2)", letterSpacing: 1 }}>🛒 Your Order</div>
          <button onClick={onClose} style={{ background: "#f0e4d8", border: "none", borderRadius: "50%", width: 32, height: 32, cursor: "pointer", fontSize: 16 }}>✕</button>
        </div>
        <div className="cart-items">
          {cart.items.length === 0 ? (
            <div style={{ textAlign: "center", padding: "40px 20px", color: "var(--muted)" }}>
              <div style={{ fontSize: 40, marginBottom: 8 }}>🛒</div>
              <div style={{ fontWeight: 600 }}>Empty cart</div>
              <div style={{ fontSize: 13 }}>Add items from the menu!</div>
            </div>
          ) : cart.items.map(item => (
            <div key={item.id} className="cart-item">
              <div className="cart-item-img">{item.emoji}</div>
              <div className="cart-item-info">
                <div className="cart-item-name">{item.name}</div>
                <div className="cart-item-price">₱{item.price} × {item.qty}</div>
              </div>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 4 }}>
                <QtyCtrl qty={item.qty} onMinus={() => cart.update(item.id, item.qty - 1)} onPlus={() => cart.update(item.id, item.qty + 1)} />
                <div style={{ fontWeight: 700, color: "var(--red)", fontSize: 14 }}>₱{item.price * item.qty}</div>
              </div>
            </div>
          ))}
        </div>
        <div className="cart-footer">
          <div className="cart-row"><span>Subtotal</span><span>₱{cart.total}</span></div>
          <div className="cart-row cart-total-row"><span>TOTAL</span><span style={{ color: "var(--red)" }}>₱{cart.total}</span></div>
          {cart.items.length > 0 && (
            <button className="btn btn-primary" style={{ width: "100%", marginTop: 14 }} onClick={() => { onClose(); onCheckout(); }}>
              🛵 Place Order
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── CHECKOUT MODAL ───────────────────────────────────────────────────────────
function CheckoutModal({ cart, onClose, onSuccess }) {
  const [form, setForm] = useState({ name: "", phone: "", address: "", orderType: "delivery", payment: "cod", notes: "" });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const deliveryFee = form.orderType === "delivery" ? DELIVERY_FEE : 0;
  const subtotal = cart.total;
  const total = subtotal + deliveryFee;

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Name is required";
    if (!form.phone.trim() || !/^[0-9]{10,11}$/.test(form.phone.replace(/\D/g, ""))) e.phone = "Valid phone required";
    if (form.orderType === "delivery" && !form.address.trim()) e.address = "Address required for delivery";
    return e;
  };

  const handleSubmit = async () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    setLoading(true);

    const orderId = `ORD-${Date.now()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
    const itemLines = cart.items.map(i => `• ${i.qty}x ${i.name} — ₱${i.price * i.qty}`).join("\n");
    const msg = `Hello! I would like to place an order.

📋 ITEMS:
${itemLines}

💰 Subtotal: ₱${subtotal}
🛵 Delivery Fee: ₱${deliveryFee}
💵 TOTAL: ₱${total}

👤 Name: ${form.name}
📱 Phone: ${form.phone}
📍 Address: ${form.orderType === "delivery" ? form.address : "N/A (Pickup/Dine-in)"}
🚀 Order Type: ${form.orderType.charAt(0).toUpperCase() + form.orderType.slice(1)}
💳 Payment: ${form.payment.toUpperCase()}
📝 Notes: ${form.notes || "None"}
🆔 Order ID: ${orderId}

Please confirm my order. Salamat!`;

    // Save to local DB
    const order = { id: orderId, ...form, items: cart.items, subtotal, deliveryFee, total, status: "pending", createdAt: new Date().toISOString() };
    ORDERS_DB = [order, ...ORDERS_DB];
    LS.set("pastil_orders", ORDERS_DB);

    setTimeout(() => {
      setLoading(false);
      const encoded = encodeURIComponent(msg);
      toast("Redirecting to Messenger...", "info");
      setTimeout(() => {
        window.open(`${RESTAURANT.messengerUrl}?text=${encoded}`, "_blank");
        onSuccess(orderId);
      }, 800);
    }, 1200);
  };

  const set = (k, v) => { setForm(p => ({ ...p, [k]: v })); setErrors(p => ({ ...p, [k]: "" })); };

  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal-sheet" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div style={{ background: "linear-gradient(135deg,var(--dark2),var(--dark))", padding: "20px 20px 16px", position: "sticky", top: 0, zIndex: 10 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ fontFamily: "var(--ff-head)", fontSize: 24, color: "var(--gold)", letterSpacing: 1 }}>PLACE ORDER</div>
            <button onClick={onClose} style={{ background: "rgba(255,255,255,.1)", border: "none", borderRadius: "50%", width: 32, height: 32, cursor: "pointer", color: "white", fontSize: 16 }}>✕</button>
          </div>
          <div style={{ color: "rgba(255,255,255,.6)", fontSize: 13, marginTop: 4 }}>{cart.count} item{cart.count !== 1 ? "s" : ""} • ₱{cart.total}</div>
        </div>

        {/* Order Summary */}
        <div className="checkout-section">
          <div className="checkout-title">Order Summary</div>
          {cart.items.map(item => (
            <div key={item.id} className="order-item-row">
              <div className="order-item-emoji">{item.emoji}</div>
              <div style={{ flex: 1 }}><div style={{ fontSize: 13, fontWeight: 600 }}>{item.name}</div><div style={{ fontSize: 12, color: "var(--muted)" }}>x{item.qty}</div></div>
              <div style={{ fontSize: 14, fontWeight: 700, color: "var(--red)" }}>₱{item.price * item.qty}</div>
            </div>
          ))}
        </div>

        {/* Order Type */}
        <div className="checkout-section">
          <div className="checkout-title">Order Type</div>
          <div className="radio-group">
            {["delivery", "pickup", "dine-in"].map(t => (
              <button key={t} className={`radio-btn ${form.orderType === t ? "active" : ""}`} onClick={() => set("orderType", t)}>
                {t === "delivery" ? "🛵" : t === "pickup" ? "🏪" : "🍽️"} {t.charAt(0).toUpperCase() + t.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Contact Info */}
        <div className="checkout-section">
          <div className="checkout-title">Your Details</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <div>
              <label className="label">Full Name *</label>
              <input className="input" placeholder="Juan dela Cruz" value={form.name} onChange={e => set("name", e.target.value)} />
              {errors.name && <span className="field-error">{errors.name}</span>}
            </div>
            <div>
              <label className="label">Phone *</label>
              <input className="input" placeholder="09XX XXX XXXX" value={form.phone} onChange={e => set("phone", e.target.value)} inputMode="numeric" />
              {errors.phone && <span className="field-error">{errors.phone}</span>}
            </div>
            {form.orderType === "delivery" && (
              <div>
                <label className="label">Delivery Address *</label>
                <input className="input" placeholder="House #, Street, Barangay, City" value={form.address} onChange={e => set("address", e.target.value)} />
                {errors.address && <span className="field-error">{errors.address}</span>}
              </div>
            )}
          </div>
        </div>

        {/* Payment */}
        <div className="checkout-section">
          <div className="checkout-title">Payment Method</div>
          <div className="radio-group">
            {[["gcash","💚 GCash"],["paymaya","💜 PayMaya"],["cod","💵 COD"],["cashier","🏪 Cashier"]].map(([v,l]) => (
              <button key={v} className={`radio-btn ${form.payment === v ? "active" : ""}`} onClick={() => set("payment", v)}>{l}</button>
            ))}
          </div>
        </div>

        {/* Notes */}
        <div className="checkout-section">
          <div className="checkout-title">Special Instructions</div>
          <textarea className="input" placeholder="Extra spicy? No onions? Let us know..." value={form.notes} onChange={e => set("notes", e.target.value)} style={{ minHeight: 72, resize: "vertical" }} />
        </div>

        {/* Total */}
        <div className="checkout-section" style={{ background: "#fdf7f0" }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6, fontSize: 14, color: "var(--muted)" }}>
            <span>Subtotal</span><span>₱{subtotal}</span>
          </div>
          {form.orderType === "delivery" && (
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6, fontSize: 14, color: "var(--muted)" }}>
              <span>Delivery Fee</span><span>₱{DELIVERY_FEE}</span>
            </div>
          )}
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 20, fontWeight: 800, color: "var(--dark)", borderTop: "2px solid var(--border)", paddingTop: 10, marginTop: 6 }}>
            <span>TOTAL</span><span style={{ color: "var(--red)", fontFamily: "var(--ff-head)", fontSize: 26, letterSpacing: 1 }}>₱{total}</span>
          </div>
        </div>

        {/* Submit */}
        <div style={{ padding: 20 }}>
          <button className="btn btn-primary" style={{ width: "100%", fontSize: 16, padding: "14px 24px", gap: 8 }} onClick={handleSubmit} disabled={loading}>
            {loading ? <><span style={{ display: "inline-block", width: 18, height: 18, border: "2px solid rgba(255,255,255,.4)", borderTopColor: "white", borderRadius: "50%", animation: "spin .7s linear infinite" }} /> Processing...</> : "💬 Send Order via Messenger"}
          </button>
          <div style={{ textAlign: "center", marginTop: 10, fontSize: 12, color: "var(--muted)" }}>
            You'll be redirected to Facebook Messenger to confirm your order
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── SUCCESS MODAL ────────────────────────────────────────────────────────────
function SuccessModal({ orderId, onClose }) {
  return (
    <div className="overlay center">
      <div className="modal-center" style={{ padding: 0, overflow: "hidden" }}>
        <div className="confirm-header" style={{ textAlign: "center" }}>
          <div className="success-icon">✓</div>
          <div style={{ fontFamily: "var(--ff-head)", fontSize: 24, color: "var(--gold)", letterSpacing: 1 }}>ORDER PLACED!</div>
          <div className="confirm-id">{orderId}</div>
        </div>
        <div style={{ padding: 24, textAlign: "center" }}>
          <div style={{ fontSize: 15, color: "var(--dark)", lineHeight: 1.6, marginBottom: 16 }}>
            Your order has been sent to Messenger.<br />
            <strong>Please wait for our confirmation!</strong>
          </div>
          <div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 20 }}>
            📱 {RESTAURANT.phone} • GCash accepted
          </div>
          <button className="btn btn-gold" style={{ width: "100%" }} onClick={onClose}>Done 🎉</button>
        </div>
      </div>
    </div>
  );
}

// ─── MAIN CUSTOMER PAGE ───────────────────────────────────────────────────────
function CustomerPage({ onAdmin }) {
  const [activeCat, setActiveCat] = useState("paldo");
  const [search, setSearch] = useState("");
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [successOrderId, setSuccessOrderId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [menuItems, setMenuItems] = useState(MENU_STATE);
  const cart = useCart();
  const searchRef = useRef(null);
  const [debSearch, setDebSearch] = useState("");

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 900);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const t = setTimeout(() => setDebSearch(search), 280);
    return () => clearTimeout(t);
  }, [search]);

  const filtered = useMemo(() => {
    if (debSearch) return menuItems.filter(i => i.name.toLowerCase().includes(debSearch.toLowerCase()));
    return menuItems.filter(i => i.cat === activeCat);
  }, [debSearch, activeCat, menuItems]);

  const handleAdd = useCallback((item) => {
    cart.add(item);
    toast(`Added ${item.name}! 🍗`, "success");
  }, [cart]);

  const handleSuccess = (id) => {
    setSuccessOrderId(id);
    setCheckoutOpen(false);
    cart.clear();
  };

  return (
    <div style={{ minHeight: "100vh", background: "var(--cream)" }}>
      {loading && (
        <div className="loading-screen">
          <div style={{ fontSize: 60 }}>🍗</div>
          <div className="loading-logo">PASTIL-ANNE</div>
          <div className="loading-sub">Tulog kana nakangiti kapa!</div>
          <div className="loading-spinner" />
        </div>
      )}

      {/* Header */}
      <header className="app-header">
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div className="header-logo">PASTIL-ANNE</div>
          <div className="header-tagline">Tulog kana nakangiti kapa!</div>
        </div>
        <div className="header-search" style={{ flex: 1, margin: "0 12px" }}>
          <div className="search-wrap">
            <span className="search-icon">🔍</span>
            <input ref={searchRef} className="search-input" placeholder="Search menu..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
        </div>
        <button className="btn btn-ghost btn-sm" onClick={onAdmin} style={{ fontSize: 12, flexShrink: 0 }}>
          Admin
        </button>
      </header>

      <div className="page-wrap">
        <div className="menu-area">
          {/* Hero */}
          <div className="hero">
            <div style={{ position: "relative", zIndex: 1 }}>
              <div className="hero-title">CHICKEN<br />PASTIL-ANNE</div>
              <div className="hero-sub">Tulog kana nakangiti kapa! 🍗</div>
              <div className="hero-pills">
                <span className="hero-pill">📍 Guiguinto, Bulacan</span>
                <span className="hero-pill">📱 0909 059 8491</span>
                <span className="hero-pill">🛵 ₱50 delivery</span>
              </div>
            </div>
          </div>

          {/* Promo Banner */}
          <div className="promo-banner">
            <div>
              <div className="promo-title">🌟 CREATE YOUR OWN COMBO</div>
              <div className="promo-text">Choose 1 main dish from Budget + Paldo Meal</div>
            </div>
            <div style={{ marginLeft: "auto", textAlign: "right" }}>
              <div style={{ fontFamily: "var(--ff-head)", fontSize: 28, color: "var(--gold2)" }}>₱199</div>
              <div style={{ fontSize: 11, opacity: .7 }}>Sample: Dinak + Chicken Silog</div>
            </div>
          </div>

          {/* Category Tabs */}
          {!debSearch && (
            <div className="cat-tabs no-scroll">
              {MENU_DATA.categories.map(c => (
                <button key={c.id} className={`cat-tab ${activeCat === c.id ? "active" : ""}`} onClick={() => setActiveCat(c.id)}>
                  {c.name}
                </button>
              ))}
            </div>
          )}

          {debSearch && (
            <div style={{ padding: "10px 16px", fontSize: 13, color: "var(--muted)", display: "flex", alignItems: "center", gap: 8 }}>
              <span>Search results for "<strong>{debSearch}</strong>"</span>
              <button onClick={() => setSearch("")} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--red)", fontWeight: 700 }}>✕</button>
            </div>
          )}

          {/* Menu Grid */}
          {loading ? (
            <div className="menu-grid">{Array(6).fill(0).map((_, i) => <SkeletonCard key={i} />)}</div>
          ) : (
            <>
              {filtered.length === 0 ? (
                <div style={{ textAlign: "center", padding: "60px 20px", color: "var(--muted)" }}>
                  <div style={{ fontSize: 48 }}>🔍</div>
                  <div style={{ fontWeight: 600, marginTop: 8 }}>No items found</div>
                </div>
              ) : (
                <div className="menu-grid">
                  {filtered.map(item => (
                    <MenuCard key={item.id} item={item} onAdd={handleAdd} cartQty={cart.items.find(x => x.id === item.id)?.qty || 0} />
                  ))}
                </div>
              )}
            </>
          )}

          {/* Footer */}
          <div style={{ background: "var(--dark)", padding: "32px 20px", marginTop: 16 }}>
            <div style={{ fontFamily: "var(--ff-head)", fontSize: 28, color: "var(--gold)", letterSpacing: 2, marginBottom: 8 }}>CHICKEN PASTIL-ANNE</div>
            <div style={{ color: "rgba(255,255,255,.6)", fontSize: 13, lineHeight: 1.8 }}>
              📍 {RESTAURANT.address}<br />
              📱 {RESTAURANT.phone}<br />
              <span style={{ fontStyle: "italic", color: "rgba(255,255,255,.4)" }}>Tulog kana nakangiti kapa!</span>
            </div>
            <div style={{ marginTop: 16, display: "flex", gap: 8 }}>
              <a href={`https://www.facebook.com/${RESTAURANT.fb}`} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm">
                📘 Facebook
              </a>
              <a href={`${RESTAURANT.messengerUrl}`} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm">
                💬 Messenger
              </a>
            </div>
          </div>
        </div>

        {/* Desktop cart */}
        <CartSidebar cart={cart} onCheckout={() => setCheckoutOpen(true)} />
      </div>

      {/* Mobile cart bar */}
      {cart.count > 0 && (
        <div className="cart-bar" onClick={() => setCartOpen(true)}>
          <div className="cart-count">{cart.count}</div>
          <div className="cart-bar-label">View Order</div>
          <div className="cart-bar-total">₱{cart.total}</div>
          <span style={{ color: "var(--gold)", fontSize: 18 }}>›</span>
        </div>
      )}

      {/* Mobile cart drawer */}
      <CartDrawer cart={cart} open={cartOpen} onClose={() => setCartOpen(false)} onCheckout={() => setCheckoutOpen(true)} />

      {/* Checkout */}
      {checkoutOpen && <CheckoutModal cart={cart} onClose={() => setCheckoutOpen(false)} onSuccess={handleSuccess} />}

      {/* Success */}
      {successOrderId && <SuccessModal orderId={successOrderId} onClose={() => setSuccessOrderId(null)} />}

      <ToastContainer />
    </div>
  );
}

// ─── ADMIN LOGIN ──────────────────────────────────────────────────────────────
function AdminLogin({ onLogin }) {
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  const handle = () => {
    if (!email || !pass) { setErr("Please fill all fields"); return; }
    setLoading(true);
    setTimeout(() => {
      // Demo credentials: admin@pastilanne.com / admin123
      if (email === "admin@pastilanne.com" && pass === "admin123") {
        LS.set("pastil_admin", true);
        onLogin();
      } else {
        setErr("Invalid credentials. Try admin@pastilanne.com / admin123");
        setLoading(false);
      }
    }, 800);
  };

  return (
    <div className="login-page">
      <div className="login-card fade-up">
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <div style={{ fontSize: 40, marginBottom: 8 }}>🍗</div>
          <div style={{ fontFamily: "var(--ff-head)", fontSize: 28, color: "var(--red)", letterSpacing: 2 }}>ADMIN LOGIN</div>
          <div style={{ fontSize: 13, color: "var(--muted)", marginTop: 4 }}>Chicken Pastil-Anne Dashboard</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div>
            <label className="label">Email</label>
            <input className="input" type="email" placeholder="admin@pastilanne.com" value={email} onChange={e => setEmail(e.target.value)} onKeyDown={e => e.key === "Enter" && handle()} />
          </div>
          <div>
            <label className="label">Password</label>
            <input className="input" type="password" placeholder="••••••••" value={pass} onChange={e => setPass(e.target.value)} onKeyDown={e => e.key === "Enter" && handle()} />
          </div>
          {err && <div style={{ color: "var(--red)", fontSize: 13, padding: "8px 12px", background: "#fee2e2", borderRadius: 8 }}>{err}</div>}
          <button className="btn btn-primary" style={{ marginTop: 8 }} onClick={handle} disabled={loading}>
            {loading ? "Signing in..." : "Sign In →"}
          </button>
          <div style={{ fontSize: 12, color: "var(--muted)", textAlign: "center", marginTop: 4 }}>
            Demo: admin@pastilanne.com / admin123
          </div>
        </div>
      </div>
      <ToastContainer />
    </div>
  );
}

// ─── ADMIN DASHBOARD ──────────────────────────────────────────────────────────
function AdminDashboard({ onLogout }) {
  const [view, setView] = useState("dashboard");
  const [orders, setOrders] = useState(() => LS.get("pastil_orders", []));
  const [menuItems, setMenuItems] = useState(() => LS.get("pastil_menu", MENU_DATA.items));
  const [editItem, setEditItem] = useState(null);
  const [mobileNav, setMobileNav] = useState(false);

  // Sync on focus
  useEffect(() => {
    const sync = () => {
      setOrders(LS.get("pastil_orders", []));
      setMenuItems(LS.get("pastil_menu", MENU_DATA.items));
    };
    window.addEventListener("focus", sync);
    const t = setInterval(sync, 4000);
    return () => { window.removeEventListener("focus", sync); clearInterval(t); };
  }, []);

  const saveMenu = (items) => { setMenuItems(items); LS.set("pastil_menu", items); MENU_STATE = items; };

  const toggleAvailable = (id) => saveMenu(menuItems.map(i => i.id === id ? { ...i, available: !i.available } : i));
  const toggleBestseller = (id) => saveMenu(menuItems.map(i => i.id === id ? { ...i, bestseller: !i.bestseller } : i));

  const updateOrderStatus = (id, status) => {
    const updated = orders.map(o => o.id === id ? { ...o, status } : o);
    setOrders(updated); LS.set("pastil_orders", updated); ORDERS_DB = updated;
    toast(`Order ${id} → ${status}`, "success");
  };

  const stats = {
    total: orders.length,
    revenue: orders.filter(o => o.status !== "cancelled").reduce((s, o) => s + (o.total || 0), 0),
    pending: orders.filter(o => o.status === "pending").length,
    today: orders.filter(o => o.createdAt && new Date(o.createdAt).toDateString() === new Date().toDateString()).length,
  };

  const navItems = [
    { id: "dashboard", icon: "📊", label: "Dashboard" },
    { id: "orders", icon: "📦", label: "Orders" },
    { id: "menu", icon: "🍽️", label: "Menu Items" },
    { id: "qr", icon: "📷", label: "QR Code" },
  ];

  const Nav = () => (
    <nav className="admin-sidebar">
      <div style={{ padding: "0 20px 24px", borderBottom: "1px solid rgba(255,255,255,.08)" }}>
        <div style={{ fontFamily: "var(--ff-head)", fontSize: 18, color: "var(--gold)", letterSpacing: 1 }}>🍗 PASTIL-ANNE</div>
        <div style={{ fontSize: 11, color: "rgba(255,255,255,.4)", marginTop: 2 }}>Admin Dashboard</div>
      </div>
      <div style={{ marginTop: 16 }}>
        {navItems.map(n => (
          <div key={n.id} className={`admin-nav-item ${view === n.id ? "active" : ""}`} onClick={() => { setView(n.id); setMobileNav(false); }}>
            <span style={{ fontSize: 18 }}>{n.icon}</span>
            <span>{n.label}</span>
          </div>
        ))}
      </div>
      <div style={{ marginTop: "auto", padding: "24px 20px 0", borderTop: "1px solid rgba(255,255,255,.08)", marginTop: 40 }}>
        <button className="btn btn-ghost btn-sm" style={{ width: "100%", justifyContent: "center" }} onClick={() => { LS.set("pastil_admin", false); onLogout(); }}>
          Sign Out
        </button>
      </div>
    </nav>
  );

  return (
    <div style={{ display: "flex", minHeight: "100vh", fontFamily: "var(--ff-body)" }}>
      {/* Sidebar */}
      <div style={{ display: window.innerWidth >= 768 ? "block" : "none" }}><Nav /></div>

      {/* Mobile nav */}
      <div style={{ position: "fixed", bottom: 0, left: 0, right: 0, background: "var(--dark)", display: window.innerWidth < 768 ? "flex" : "none", zIndex: 200, borderTop: "2px solid var(--gold)" }}>
        {navItems.map(n => (
          <button key={n.id} onClick={() => setView(n.id)} style={{ flex: 1, padding: "10px 0", background: "none", border: "none", cursor: "pointer", color: view === n.id ? "var(--gold)" : "rgba(255,255,255,.5)", fontSize: 10, display: "flex", flexDirection: "column", alignItems: "center", gap: 2, fontFamily: "var(--ff-body)", fontWeight: view === n.id ? 700 : 400 }}>
            <span style={{ fontSize: 20 }}>{n.icon}</span>
            {n.label.split(" ")[0]}
          </button>
        ))}
        <button onClick={() => { LS.set("pastil_admin", false); onLogout(); }} style={{ flex: 1, padding: "10px 0", background: "none", border: "none", cursor: "pointer", color: "rgba(255,255,255,.5)", fontSize: 10, display: "flex", flexDirection: "column", alignItems: "center", gap: 2, fontFamily: "var(--ff-body)" }}>
          <span style={{ fontSize: 20 }}>🚪</span>Out
        </button>
      </div>

      {/* Main */}
      <div className="admin-main" style={{ paddingBottom: window.innerWidth < 768 ? 80 : 24 }}>
        {view === "dashboard" && (
          <div>
            <div style={{ fontFamily: "var(--ff-head)", fontSize: 28, color: "var(--dark2)", letterSpacing: 1, marginBottom: 20 }}>DASHBOARD</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px,1fr))", gap: 16, marginBottom: 28 }}>
              {[
                { label: "Total Orders", val: stats.total, icon: "📦", color: "var(--red)" },
                { label: "Total Revenue", val: `₱${stats.revenue}`, icon: "💰", color: "#27ae60" },
                { label: "Pending", val: stats.pending, icon: "⏳", color: "#f39c12" },
                { label: "Today's Orders", val: stats.today, icon: "📅", color: "#3498db" },
              ].map(s => (
                <div key={s.label} className="stat-card">
                  <div style={{ fontSize: 28, marginBottom: 8 }}>{s.icon}</div>
                  <div className="stat-num" style={{ color: s.color, fontSize: 32 }}>{s.val}</div>
                  <div className="stat-label">{s.label}</div>
                </div>
              ))}
            </div>
            {/* Recent orders */}
            <div style={{ background: "white", borderRadius: 14, padding: "20px", boxShadow: "0 2px 12px rgba(0,0,0,.07)" }}>
              <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 14, color: "var(--dark2)" }}>Recent Orders</div>
              {orders.length === 0 ? (
                <div style={{ textAlign: "center", padding: "32px 0", color: "var(--muted)" }}>No orders yet. Share your QR code!</div>
              ) : orders.slice(0, 5).map(o => (
                <div key={o.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 0", borderBottom: "1px solid #f0e4d8" }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: 13 }}>{o.name}</div>
                    <div style={{ fontSize: 12, color: "var(--muted)" }}>{o.id} • {o.orderType}</div>
                  </div>
                  <div style={{ fontWeight: 700, color: "var(--red)", fontSize: 15 }}>₱{o.total}</div>
                  <span className={`status-badge status-${o.status}`}>{o.status}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {view === "orders" && (
          <div>
            <div style={{ fontFamily: "var(--ff-head)", fontSize: 28, color: "var(--dark2)", letterSpacing: 1, marginBottom: 20 }}>ORDERS ({orders.length})</div>
            {orders.length === 0 ? (
              <div style={{ background: "white", borderRadius: 14, padding: "60px 20px", textAlign: "center", color: "var(--muted)", boxShadow: "0 2px 12px rgba(0,0,0,.07)" }}>
                <div style={{ fontSize: 48, marginBottom: 12 }}>📦</div>
                <div style={{ fontWeight: 600 }}>No orders yet</div>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {orders.map(o => (
                  <div key={o.id} style={{ background: "white", borderRadius: 14, padding: "16px 20px", boxShadow: "0 2px 12px rgba(0,0,0,.07)" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
                      <div>
                        <div style={{ fontFamily: "var(--ff-head)", fontSize: 14, color: "var(--gold)", letterSpacing: 1 }}>{o.id}</div>
                        <div style={{ fontWeight: 700, fontSize: 16, color: "var(--dark)" }}>{o.name}</div>
                        <div style={{ fontSize: 13, color: "var(--muted)" }}>{o.phone} • {o.orderType} • {o.payment?.toUpperCase()}</div>
                      </div>
                      <div style={{ textAlign: "right" }}>
                        <div style={{ fontFamily: "var(--ff-head)", fontSize: 22, color: "var(--red)", letterSpacing: 1 }}>₱{o.total}</div>
                        <span className={`status-badge status-${o.status}`}>{o.status}</span>
                      </div>
                    </div>
                    {o.items && (
                      <div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 10, background: "#fdf7f0", padding: "8px 12px", borderRadius: 8 }}>
                        {o.items.map(i => `${i.qty}x ${i.name}`).join(" • ")}
                      </div>
                    )}
                    {o.address && <div style={{ fontSize: 12, color: "var(--muted)", marginBottom: 10 }}>📍 {o.address}</div>}
                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                      {["pending", "preparing", "completed", "cancelled"].map(s => (
                        <button key={s} onClick={() => updateOrderStatus(o.id, s)} className="btn btn-sm" style={{ background: o.status === s ? "var(--gold)" : "#f0e4d8", color: o.status === s ? "var(--dark)" : "var(--muted)", border: "none", borderRadius: 99, padding: "5px 12px", fontSize: 12, fontWeight: 600, cursor: "pointer", fontFamily: "var(--ff-body)" }}>
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {view === "menu" && (
          <div>
            <div style={{ fontFamily: "var(--ff-head)", fontSize: 28, color: "var(--dark2)", letterSpacing: 1, marginBottom: 20 }}>MENU MANAGEMENT</div>
            <div style={{ background: "white", borderRadius: 14, overflow: "hidden", boxShadow: "0 2px 12px rgba(0,0,0,.07)" }}>
              <div style={{ overflowX: "auto" }}>
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Item</th><th>Category</th><th>Price</th><th>Available</th><th>Bestseller</th>
                    </tr>
                  </thead>
                  <tbody>
                    {menuItems.map(item => (
                      <tr key={item.id}>
                        <td>
                          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                            <span style={{ fontSize: 24 }}>{item.emoji}</span>
                            <div>
                              <div style={{ fontWeight: 600, fontSize: 14 }}>{item.name}</div>
                              <div style={{ fontSize: 11, color: "var(--muted)" }}>{item.desc}</div>
                            </div>
                          </div>
                        </td>
                        <td><span style={{ background: "#f0e4d8", padding: "3px 10px", borderRadius: 99, fontSize: 11, fontWeight: 600, color: "var(--muted)" }}>{item.cat}</span></td>
                        <td><span style={{ fontWeight: 700, color: "var(--red)", fontFamily: "var(--ff-head)", fontSize: 16 }}>₱{item.price}</span></td>
                        <td>
                          <label className="toggle">
                            <input type="checkbox" checked={item.available} onChange={() => toggleAvailable(item.id)} />
                            <span className="toggle-slider" />
                          </label>
                        </td>
                        <td>
                          <label className="toggle">
                            <input type="checkbox" checked={item.bestseller} onChange={() => toggleBestseller(item.id)} />
                            <span className="toggle-slider" />
                          </label>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {view === "qr" && (
          <div>
            <div style={{ fontFamily: "var(--ff-head)", fontSize: 28, color: "var(--dark2)", letterSpacing: 1, marginBottom: 20 }}>QR CODE</div>
            <div style={{ display: "flex", flex: 1, gap: 20, flexWrap: "wrap" }}>
              <div style={{ background: "white", borderRadius: 14, padding: "28px", boxShadow: "0 2px 12px rgba(0,0,0,.07)", textAlign: "center", flex: "1 1 280px" }}>
                <div id="qr-container" style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", gap: 12, padding: 20, background: "white", border: "3px solid var(--dark)", borderRadius: 16 }}>
                  <div style={{ fontFamily: "var(--ff-head)", fontSize: 16, color: "var(--red)", letterSpacing: 2 }}>🍗 CHICKEN PASTIL-ANNE</div>
                  <QRCode value={window.location.href} size={180} />
                  <div style={{ fontFamily: "var(--ff-head)", fontSize: 11, color: "var(--muted)", letterSpacing: 1 }}>SCAN TO ORDER ONLINE</div>
                  <div style={{ fontSize: 10, color: "var(--muted)" }}>{RESTAURANT.address}</div>
                </div>
                <div style={{ marginTop: 20 }}>
                  <button className="btn btn-primary" onClick={() => {
                    toast("QR Code ready to print! Use browser print.", "info");
                    window.print();
                  }}>🖨️ Print QR Code</button>
                </div>
                <div style={{ marginTop: 10, fontSize: 12, color: "var(--muted)" }}>Share this QR for customers to scan and order</div>
              </div>
              <div style={{ background: "white", borderRadius: 14, padding: "28px", boxShadow: "0 2px 12px rgba(0,0,0,.07)", flex: "1 1 280px" }}>
                <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 16, color: "var(--dark2)" }}>Quick Links</div>
                {[
                  { label: "Ordering Page", url: window.location.href, icon: "🛒" },
                  { label: "Facebook Page", url: `https://facebook.com/${RESTAURANT.fb}`, icon: "📘" },
                  { label: "Messenger", url: RESTAURANT.messengerUrl, icon: "💬" },
                ].map(l => (
                  <a key={l.label} href={l.url} target="_blank" rel="noopener noreferrer" style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 16px", background: "#fdf7f0", borderRadius: 10, marginBottom: 10, textDecoration: "none", color: "var(--dark)", fontWeight: 500, fontSize: 14, border: "1px solid var(--border)" }}>
                    <span style={{ fontSize: 20 }}>{l.icon}</span>
                    <span style={{ flex: 1 }}>{l.label}</span>
                    <span style={{ color: "var(--muted)" }}>→</span>
                  </a>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
      <ToastContainer />
    </div>
  );
}

// ─── SIMPLE QR COMPONENT ──────────────────────────────────────────────────────
function QRCode({ value, size = 120 }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!ref.current) return;
    const s = size, m = 4, v = 7, total = s / (v + m * 2);
    const ctx = ref.current.getContext("2d");
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#1a0a00";
    // Generate a simple visual QR-like pattern based on value
    const hash = [...value].reduce((a, c) => (a * 31 + c.charCodeAt(0)) | 0, 0);
    const cell = Math.floor(s / 25);
    for (let r = 0; r < 25; r++) {
      for (let c = 0; c < 25; c++) {
        const bit = ((hash ^ (r * 17 + c * 13)) & 1) === 1;
        // Corner squares (finder patterns)
        const isCorner = (r < 7 && c < 7) || (r < 7 && c > 17) || (r > 17 && c < 7);
        if (isCorner) {
          const onBorder = r === 0 || r === 6 || c === 0 || c === 6 || (r >= 2 && r <= 4 && c >= 2 && c <= 4);
          const inTop7 = (r < 7 && c < 7);
          const inTopR = (r < 7 && c > 17);
          const inBotL = (r > 17 && c < 7);
          if (inTop7 && onBorder) { ctx.fillRect(c * cell, r * cell, cell, cell); }
          else if (inTopR) { const rr=r, cc=c-18; const ob=rr===0||rr===6||cc===0||cc===6||(rr>=2&&rr<=4&&cc>=2&&cc<=4); if(ob) ctx.fillRect(c*cell,r*cell,cell,cell); }
          else if (inBotL) { const rr=r-18, cc=c; const ob=rr===0||rr===6||cc===0||cc===6||(rr>=2&&rr<=4&&cc>=2&&cc<=4); if(ob) ctx.fillRect(c*cell,r*cell,cell,cell); }
        } else if (bit) {
          ctx.fillRect(c * cell, r * cell, cell, cell);
        }
      }
    }
    // Add URL text below
  }, [value, size]);
  return <canvas ref={ref} width={size} height={size} style={{ imageRendering: "pixelated", borderRadius: 4 }} />;
}

// ─── APP ROOT ─────────────────────────────────────────────────────────────────
export default function App() {
  const [page, setPage] = useState(() => {
    const isAdmin = LS.get("pastil_admin", false);
    const hash = window.location.hash;
    if (hash === "#admin" || hash === "#login") return "login";
    if (isAdmin && hash === "#admin") return "admin";
    return "customer";
  });

  const goAdmin = () => {
    const isAdmin = LS.get("pastil_admin", false);
    setPage(isAdmin ? "admin" : "login");
  };

  if (page === "login") return <AdminLogin onLogin={() => setPage("admin")} />;
  if (page === "admin") return <AdminDashboard onLogout={() => setPage("customer")} />;
  return <CustomerPage onAdmin={goAdmin} />;
}
