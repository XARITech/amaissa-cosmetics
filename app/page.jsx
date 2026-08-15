"use client";

import React, { useEffect, useRef, useState, createContext, useContext } from "react";
import {
  Sun, Moon, ShoppingBag, Heart, Search, Menu, X, Star,
  Instagram, ChevronDown, ChevronRight, Sparkles,
  Truck, Zap, Leaf, ShieldCheck, Plus, Minus, Check
} from "lucide-react";
import { supabase } from "../lib/supabaseClient";

/* ====================================================================
   STORAGE — backed by Supabase (shared across every visitor).
   Falls back to localStorage automatically if Supabase isn't
   configured yet (missing env vars), so the site still works while
   you're setting it up — see README.md for the setup steps.
==================================================================== */
const storage = {
  async get(key) {
    if (supabase) {
      const { data, error } = await supabase.from("kv_store").select("value").eq("key", key).single();
      if (error || !data) throw new Error("not found");
      return { key, value: data.value };
    }
    if (typeof window === "undefined") throw new Error("no window");
    const raw = window.localStorage.getItem("amaissa:" + key);
    if (raw === null) throw new Error("not found");
    return { key, value: raw };
  },
  async set(key, value) {
    if (supabase) {
      const { error } = await supabase.from("kv_store").upsert({ key, value, updated_at: new Date().toISOString() });
      if (error) throw error;
      return { key, value };
    }
    if (typeof window === "undefined") return null;
    window.localStorage.setItem("amaissa:" + key, value);
    return { key, value };
  },
};

/* ====================== IMAGES (embedded, always render) ====================== */


/* ====================== DATA ====================== */
const PRODUCTS = [
  { id: 1, name: "Gamme Corps Teint Marron", tag: "Fruits Rouges & Huiles Essentielles", desc: "Un soin naturel et éclatant qui nourrit, adoucit et révèle un teint marron clair lumineux et uniforme.", price: 23000, cat: "Corps", img: "/images/p1-gamme-teint-marron.jpg" },
  { id: 2, name: "Kit Visage Éclat Vitamine C", tag: "Savon · Sérum · Crème", desc: "Un rituel complet à base de Vitamine C et fruits rouges pour illuminer le teint et révéler une peau douce et fraîche.", price: 10500, cat: "Visage", img: "/images/p2-kit-visage-eclat.jpg" },
  { id: 3, name: "Gamme Teint Clair Éclaircissante", tag: "Vitamine C, Fruits Rouges & Huiles Essentielles", desc: "Une gamme naturelle qui unifie, illumine et sublime la peau tout en lui apportant douceur et fraîcheur.", price: 25000, cat: "Visage", img: "/images/p3-gamme-teint-clair.jpg" },
  { id: 4, name: "Savon Banane Éclaircissant", tag: "350 ml — Huiles Essentielles", desc: "Un savon doux qui nettoie en douceur, aide à uniformiser le teint et laisse la peau lumineuse.", price: 7000, cat: "Corps", img: "/images/p4-savon-banane.jpg" },
  { id: 5, name: "Lait de Corps Éclaircissant", tag: "Fruits Rouges & Huiles Essentielles", desc: "Un lait riche qui illumine le teint, nourrit intensément la peau et lui redonne souplesse et éclat.", price: 8000, cat: "Corps", img: "/images/p5-lait-corps-eclaircissant.jpg" },
  { id: 6, name: "Lait de Corps Teint Marron", tag: "Fruits Rouges & Huiles Essentielles", desc: "Une formule gourmande qui nourrit, hydrate et sublime la peau tout en révélant un teint marron éclatant.", price: 8000, cat: "Corps", img: "/images/p6-lait-corps-teint-marron.jpg" },
  { id: 7, name: "Lait de Corps Teint Marron Clair", tag: "Fruits Rouges & Huiles Essentielles", desc: "Un soin gourmand qui nourrit, hydrate et sublime la peau tout en révélant un teint marron clair lumineux.", price: 8000, cat: "Corps", img: "/images/p7-lait-corps-teint-marron-clair.jpg" },
  { id: 8, name: "Savon Collagène", tag: "Fruits Rouges & Huiles Essentielles", desc: "Un soin sans produits chimiques enrichi en collagène, pour une peau douce à l'éclat naturel.", price: 7000, cat: "Corps", img: "/images/p8-savon-collagene.jpg" },
  { id: 9, name: "Crème Visage", tag: "Fruits Rouges & Huiles Essentielles", desc: "Un soin éclatant enrichi en extraits de fruits rouges pour hydrater et sublimer le visage.", price: null, cat: "Visage", img: "/images/p9-creme-visage.jpg" },
  { id: 10, name: "Sérum Anti-Taches", tag: "Vitamine C & Huiles Essentielles", desc: "Un concentré d'éclat qui réduit l'apparence des taches et uniformise la peau, matin et/ou soir.", price: 3500, cat: "Visage", img: "/images/p10-serum-anti-taches.jpg" },
  { id: 11, name: "Savon Visage Fruits Rouges & Huile", tag: "Fruits Rouges & Huiles Essentielles", desc: "Un savon doux pour le visage, enrichi en fruits rouges et huiles essentielles, qui nettoie en douceur tout en préservant l'éclat de la peau.", price: 3500, cat: "Visage", img: "/images/p11-savon-visage.jpg" },
];

const fmt = (n) => (n == null ? "Sur devis" : `${n.toLocaleString("fr-FR")} FCFA`);

/* ====================== GLOBAL CSS (hand-rolled, no Tailwind dependency) ====================== */
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,500&family=Manrope:wght@300;400;500;600;700&display=swap');

.az-root{
  --bg:#FFFDFC; --text:#0B0A0C; --sub:#5b534f; --card:rgba(255,255,255,0.7);
  --border:rgba(11,10,12,0.12); --nav:rgba(255,255,255,0.85); --rose:#E2477E;
  --rose-light:#F7D3E1; --rose-deep:#B8265E; --black:#050505; --btnText:#ffffff;
  --btnBg:#0B0A0C; --overlay:rgba(0,0,0,0.4);
  background:var(--bg); color:var(--text); min-height:100vh; position:relative;
  font-family:'Manrope',sans-serif; transition:background .5s ease,color .5s ease; overflow-x:hidden;
}
.az-root.dark{
  --bg:#050505; --text:#F5EFEF; --sub:#b8afac; --card:rgba(255,255,255,0.045);
  --border:rgba(255,255,255,0.14); --nav:rgba(5,5,5,0.82); --btnBg:#F7D3E1; --btnText:#0B0A0C;
}
.az-serif{ font-family:'Cormorant Garamond', serif; }
.az-rose{ color:var(--rose) !important; }
.az-sub{ color:var(--sub); }
* { box-sizing:border-box; }
.az-root a{ color:inherit; text-decoration:none; }
.az-root button{ font-family:inherit; cursor:pointer; background:none; border:none; color:inherit; }
.az-root input{ font-family:inherit; color:inherit; }
.az-container{ max-width:1200px; margin:0 auto; padding:0 24px; }
@media(min-width:768px){ .az-container{ padding:0 40px; } }

/* NAV */
.az-nav{ position:fixed; top:0; left:0; right:0; z-index:50; transition:all .5s ease; }
.az-nav.scrolled{ background:var(--nav); backdrop-filter:blur(20px); box-shadow:0 1px 0 var(--border); }
.az-nav-inner{ display:flex; align-items:center; justify-content:space-between; height:80px; }
.az-logo{ font-size:26px; font-style:italic; }
.az-nav-links{ display:none; align-items:center; gap:40px; font-size:12px; letter-spacing:.15em; text-transform:uppercase; }
@media(min-width:1024px){ .az-nav-links{ display:flex; } }
.az-menu-btn{ display:block; }
@media(min-width:1024px){ .az-menu-btn{ display:none; } }
.az-nav-link{ position:relative; opacity:.85; transition:opacity .3s; }
.az-nav-link:hover{ opacity:1; }
.az-nav-link::after{ content:''; position:absolute; left:0; bottom:-4px; width:0; height:1px; background:var(--rose); transition:width .3s; }
.az-nav-link:hover::after{ width:100%; }
.az-icons{ display:flex; align-items:center; gap:16px; }
.az-icon-btn{ position:relative; opacity:.9; transition:opacity .2s,color .2s; }
.az-icon-btn:hover{ color:var(--rose); opacity:1; }
.az-badge{ position:absolute; top:-8px; right:-8px; font-size:10px; width:16px; height:16px; border-radius:50%; background:var(--rose); color:#fff; display:flex; align-items:center; justify-content:center; }
.az-theme-toggle{ position:relative; width:36px; height:36px; border-radius:50%; border:1px solid var(--border); display:flex; align-items:center; justify-content:center; overflow:hidden; }
.az-theme-toggle svg{ position:absolute; transition:all .4s ease; }
.az-search-wrap{ overflow:hidden; transition:max-height .4s ease; max-height:0; border-top:1px solid transparent; }
.az-search-wrap.open{ max-height:64px; border-top:1px solid var(--border); }
.az-search-input{ width:100%; background:transparent; outline:none; border:none; font-size:16px; padding:14px 0; }
.az-mobile-menu{ overflow:hidden; transition:max-height .4s ease; max-height:0; }
.az-mobile-menu.open{ max-height:320px; background:var(--nav); backdrop-filter:blur(20px); }
.az-mobile-menu ul{ list-style:none; margin:0; padding:16px 24px; display:flex; flex-direction:column; gap:16px; font-size:13px; text-transform:uppercase; letter-spacing:.1em; }

/* HERO */
.az-hero{ position:relative; min-height:100vh; display:flex; align-items:center; overflow:hidden; padding-top:80px; scroll-margin-top:0; }
.az-glow{ position:absolute; border-radius:50%; pointer-events:none; filter:blur(90px); }
.az-glow-1{ top:-160px; left:-160px; width:520px; height:520px; background:radial-gradient(circle,var(--rose-light),transparent 70%); opacity:.55; }
.az-glow-2{ top:30%; right:-100px; width:420px; height:420px; background:radial-gradient(circle,var(--rose),transparent 70%); opacity:.28; }
.az-hero-grid{ display:grid; grid-template-columns:1fr; gap:56px; align-items:center; width:100%; position:relative; }
@media(min-width:768px){ .az-hero-grid{ grid-template-columns:1fr 1fr; } }
.az-kicker{ display:inline-flex; align-items:center; gap:8px; font-size:11px; letter-spacing:.3em; text-transform:uppercase; opacity:.6; margin-bottom:24px; }
.az-h1{ font-size:44px; line-height:1.02; margin:0 0 24px; font-weight:500; }
@media(min-width:768px){ .az-h1{ font-size:60px; } }
@media(min-width:1024px){ .az-h1{ font-size:72px; } }
.az-hero-sub{ font-size:17px; opacity:.72; max-width:420px; margin:0 0 40px; font-weight:300; line-height:1.6; }
.az-btn-row{ display:flex; flex-wrap:wrap; gap:16px; }
.az-btn{ position:relative; padding:16px 32px; font-size:12px; letter-spacing:.15em; text-transform:uppercase; overflow:hidden; border-radius:2px; display:inline-block; }
.az-btn-primary{ background:var(--btnBg); color:var(--btnText) !important; }
.az-btn-primary .az-btn-fill{ position:absolute; inset:0; background:linear-gradient(120deg,var(--rose),var(--rose-light)); transform:translateY(100%); transition:transform .4s ease; z-index:0; }
.az-btn-primary:hover .az-btn-fill{ transform:translateY(0); }
.az-btn-primary span{ position:relative; z-index:1; }
.az-btn-outline{ border:1px solid var(--border); transition:border-color .3s,color .3s; }
.az-btn-outline:hover{ border-color:var(--rose); color:var(--rose); }
.az-hero-visual{ position:relative; }
.az-hero-visual-glow{ position:absolute; inset:-24px; border-radius:32px; background:linear-gradient(135deg,var(--rose-light),var(--rose)); opacity:.35; filter:blur(30px); }
.az-hero-frame{ position:relative; border-radius:32px; overflow:hidden; aspect-ratio:4/5; }
.az-hero-frame img{ width:100%; height:100%; object-fit:cover; object-position:top; transform:scale(1.04); transition:transform 1.2s ease; }
.az-hero-frame:hover img{ transform:scale(1.1); }
.az-hero-frame::after{ content:''; position:absolute; inset:0; background:linear-gradient(to top,rgba(184,38,94,.35),transparent 45%); pointer-events:none; }
.az-hero-chip{ position:absolute; left:24px; right:24px; bottom:24px; backdrop-filter:blur(10px); background:rgba(255,255,255,.22); border:1px solid rgba(255,255,255,.35); border-radius:18px; padding:16px 20px; display:flex; align-items:center; justify-content:space-between; color:#fff; }
.az-scroll-cue{ position:absolute; bottom:32px; left:50%; transform:translateX(-50%); opacity:.5; animation:az-bounce 2s infinite; }
@keyframes az-bounce{ 0%,100%{transform:translateX(-50%) translateY(0);} 50%{transform:translateX(-50%) translateY(8px);} }

/* SECTION HEADERS */
.az-section{ padding:110px 0; scroll-margin-top:90px; }
.az-eyebrow{ font-size:11px; letter-spacing:.3em; text-transform:uppercase; opacity:.5; }
.az-h2{ font-size:36px; margin:14px 0 0; font-weight:500; }
@media(min-width:768px){ .az-h2{ font-size:48px; } }

/* ABOUT */
.az-about-grid{ display:grid; grid-template-columns:1fr; gap:56px; align-items:center; margin-bottom:70px; }
@media(min-width:1024px){ .az-about-grid{ grid-template-columns:1fr 1fr; } }
.az-about-photo{ position:relative; border-radius:32px; overflow:hidden; aspect-ratio:4/5; max-width:360px; margin:0 auto; }
.az-about-photo img{ width:100%; height:100%; object-fit:cover; transition:transform .7s ease; }
.az-about-photo:hover img{ transform:scale(1.05); }
.az-values{ display:grid; grid-template-columns:1fr; gap:24px; }
@media(min-width:640px){ .az-values{ grid-template-columns:1fr 1fr; } }
@media(min-width:1024px){ .az-values{ grid-template-columns:repeat(4,1fr); } }
.az-value-card{ padding:32px; border-radius:20px; border:1px solid var(--border); transition:all .4s ease; height:100%; }
.az-value-card:hover{ border-color:var(--rose); transform:translateY(-6px); box-shadow:0 24px 50px -20px rgba(226,71,126,.35); }
.az-value-icon{ width:44px; height:44px; border-radius:50%; display:flex; align-items:center; justify-content:center; background:var(--rose-light); margin-bottom:22px; transition:background .4s; color:var(--black); }
.az-value-card:hover .az-value-icon{ background:var(--rose); color:#fff; }
.az-value-title{ font-size:19px; margin:0 0 8px; }
.az-value-text{ font-size:13.5px; opacity:.65; line-height:1.6; font-weight:300; margin:0; }

/* SHOP */
.az-shop-head{ display:flex; flex-direction:column; gap:20px; justify-content:space-between; margin-bottom:50px; }
@media(min-width:768px){ .az-shop-head{ flex-direction:row; align-items:flex-end; } }
.az-chip-row{ display:flex; gap:8px; flex-wrap:wrap; }
.az-chip{ padding:9px 20px; border-radius:999px; font-size:12px; letter-spacing:.1em; text-transform:uppercase; border:1px solid var(--border); opacity:.75; transition:all .25s; }
.az-chip:hover{ opacity:1; }
.az-chip.active{ background:var(--btnBg); color:var(--btnText); border-color:transparent; opacity:1; }
.az-grid-products{ display:grid; grid-template-columns:1fr; gap:32px; }
@media(min-width:640px){ .az-grid-products{ grid-template-columns:1fr 1fr; } }
@media(min-width:1024px){ .az-grid-products{ grid-template-columns:repeat(3,1fr); } }
.az-card{ position:relative; border-radius:24px; overflow:hidden; border:1px solid var(--border); background:var(--card); backdrop-filter:blur(6px); transition:all .45s ease; }
.az-card:hover{ transform:translateY(-10px); border-color:transparent; box-shadow:0 34px 70px -24px rgba(226,71,126,.45); }
.az-card-media{ position:relative; aspect-ratio:4/5; overflow:hidden; }
.az-card-media img{ width:100%; height:100%; object-fit:cover; transition:transform .7s ease; }
.az-card:hover .az-card-media img{ transform:scale(1.1); }
.az-card-media::after{ content:''; position:absolute; inset:0; background:linear-gradient(to top,rgba(184,38,94,.5),transparent 55%); opacity:0; transition:opacity .4s; }
.az-card:hover .az-card-media::after{ opacity:1; }
.az-wish-btn{ position:absolute; top:14px; right:14px; width:36px; height:36px; border-radius:50%; display:flex; align-items:center; justify-content:center; backdrop-filter:blur(8px); background:rgba(255,255,255,.75); color:#0B0A0C; transition:background .25s,color .25s; z-index:2; }
.az-wish-btn.active{ background:var(--rose); color:#fff; }
.az-add-btn-wrap{ position:absolute; left:14px; right:14px; bottom:14px; opacity:0; transform:translateY(10px); transition:all .35s ease; z-index:2; }
.az-card:hover .az-add-btn-wrap{ opacity:1; transform:translateY(0); }
.az-add-btn{ width:100%; display:flex; align-items:center; justify-content:center; gap:8px; background:#fff; color:#0B0A0C; font-size:12px; letter-spacing:.1em; text-transform:uppercase; padding:12px; border-radius:999px; transition:background .25s; }
.az-add-btn:hover{ background:var(--rose-light); }
.az-card-body{ padding:22px; }
.az-card-tag{ font-size:10px; letter-spacing:.15em; text-transform:uppercase; opacity:.5; margin:0 0 8px; }
.az-card-title{ font-size:20px; margin:0 0 8px; line-height:1.3; }
.az-card-desc{ font-size:13.5px; opacity:.6; line-height:1.55; font-weight:300; margin:0 0 16px; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden; }
.az-card-foot{ display:flex; align-items:center; justify-content:space-between; }
.az-price{ font-size:19px; }
.az-view-link{ font-size:11px; text-transform:uppercase; letter-spacing:.1em; display:inline-flex; align-items:center; gap:4px; opacity:.7; transition:all .25s; }
.az-view-link:hover{ opacity:1; gap:8px; }
.az-price-old{ font-size:13px; opacity:.4; text-decoration:line-through; margin-right:8px; }
.az-stock-badge{ position:absolute; top:14px; left:14px; z-index:2; background:rgba(5,5,5,.82); color:#fff; font-size:10.5px; text-transform:uppercase; letter-spacing:.06em; padding:6px 12px; border-radius:999px; }
.az-promo-badge{ position:absolute; top:14px; left:14px; z-index:2; background:var(--rose); color:#fff; font-size:10.5px; text-transform:uppercase; letter-spacing:.06em; padding:6px 12px; border-radius:999px; }

/* QUICK VIEW */
.az-quickview{ position:fixed; top:50%; left:50%; transform:translate(-50%,-50%); z-index:62; width:min(560px,92vw); max-height:86vh; overflow-y:auto; background:var(--bg); color:var(--text); border-radius:24px; box-shadow:0 40px 90px -20px rgba(0,0,0,.4); }
.az-qv-close{ position:absolute; top:16px; right:16px; z-index:2; width:34px; height:34px; border-radius:50%; background:rgba(255,255,255,.85); color:#050505; display:flex; align-items:center; justify-content:center; }
.az-qv-media{ position:relative; width:100%; aspect-ratio:1/1; }
.az-qv-media img{ width:100%; height:100%; object-fit:cover; }
.az-qv-body{ padding:26px; }
.az-wish-btn.static{ position:static; width:44px; height:44px; }

/* DELIVERY */
.az-delivery{ position:relative; }
.az-dot-bg{ position:absolute; inset:0; opacity:.05; background-image:radial-gradient(circle at 1px 1px, currentColor 1px, transparent 0); background-size:28px 28px; pointer-events:none; }
.az-delivery-grid{ display:grid; grid-template-columns:1fr; gap:28px; max-width:760px; margin:0 auto; }
@media(min-width:768px){ .az-delivery-grid{ grid-template-columns:1fr 1fr; } }
.az-deliv-card{ padding:40px; border-radius:24px; border:1px solid var(--border); text-align:center; transition:all .4s ease; position:relative; overflow:hidden; }
.az-deliv-card:hover{ border-color:var(--rose); transform:translateY(-6px); }
.az-deliv-icon{ margin:0 auto 18px; }
.az-deliv-title{ font-size:24px; margin:0 0 8px; }
.az-deliv-text{ font-size:13.5px; opacity:.6; font-weight:300; margin:0 0 20px; }
.az-deliv-price{ font-size:24px; }

/* REVIEWS */
.az-reviews-grid{ display:grid; grid-template-columns:1fr; gap:22px; }
@media(min-width:768px){ .az-reviews-grid{ grid-template-columns:repeat(3,1fr); } }
.az-review-card{ padding:30px; border-radius:20px; border:1px solid var(--border); height:100%; }
.az-stars{ display:flex; gap:3px; margin-bottom:16px; color:var(--rose); }
.az-review-text{ font-size:13.5px; opacity:.72; line-height:1.6; font-weight:300; margin:0 0 20px; }

.az-showcase{ padding:0 0 20px; }
.az-showcase-frame{ position:relative; border-radius:28px; overflow:hidden; max-width:480px; margin:0 auto; aspect-ratio:3/4; }
.az-showcase-frame img{ width:100%; height:100%; display:block; object-fit:cover; object-position:top; }
.az-showcase-frame::after{ content:''; position:absolute; inset:0; background:linear-gradient(to top,rgba(184,38,94,.45),transparent 40%); }
.az-showcase-caption{ position:absolute; left:22px; right:22px; bottom:20px; color:#fff; }
.az-showcase-caption p{ margin:0; }

/* FAQ */
.az-faq{ max-width:720px; margin:0 auto; }
.az-faq-list{ border-top:1px solid var(--border); border-bottom:1px solid var(--border); }
.az-faq-item{ border-bottom:1px solid var(--border); }
.az-faq-item:last-child{ border-bottom:none; }
.az-faq-q{ width:100%; display:flex; align-items:center; justify-content:space-between; padding:22px 0; text-align:left; font-size:17px; }
.az-faq-chev{ transition:transform .35s ease; flex-shrink:0; margin-left:16px; }
.az-faq-chev.open{ transform:rotate(180deg); }
.az-faq-a{ overflow:hidden; transition:max-height .4s ease; max-height:0; }
.az-faq-a.open{ max-height:140px; }
.az-faq-a p{ padding-bottom:22px; opacity:.6; font-size:13.5px; line-height:1.6; font-weight:300; margin:0; }

/* NEWSLETTER */
.az-newsletter{ text-align:center; max-width:560px; margin:0 auto; }
.az-newsletter-row{ display:flex; flex-direction:column; gap:12px; max-width:420px; margin:0 auto; }
@media(min-width:640px){ .az-newsletter-row{ flex-direction:row; } }
.az-newsletter-input{ flex:1; background:transparent; border:1px solid var(--border); border-radius:999px; padding:13px 20px; font-size:16px; outline:none; transition:border-color .25s; }
.az-newsletter-input:focus{ border-color:var(--rose); }
.az-newsletter-btn{ padding:13px 26px; border-radius:999px; background:var(--btnBg); color:var(--btnText); font-size:12px; text-transform:uppercase; letter-spacing:.1em; white-space:nowrap; transition:opacity .25s; }
.az-newsletter-btn:hover{ opacity:.85; }

/* FOOTER */
.az-footer{ padding-top:80px; padding-bottom:40px; border-top:1px solid var(--border); }
.az-footer-grid{ display:grid; grid-template-columns:1fr; gap:48px; margin-bottom:60px; }
@media(min-width:768px){ .az-footer-grid{ grid-template-columns:2fr 1fr 1fr; } }
.az-footer-title{ font-size:30px; font-style:italic; margin:0 0 16px; }
.az-footer-text{ font-size:13.5px; opacity:.6; max-width:280px; line-height:1.6; font-weight:300; margin:0 0 24px; }
.az-social-row{ display:flex; gap:12px; }
.az-social-btn{ width:40px; height:40px; border-radius:50%; border:1px solid var(--border); display:flex; align-items:center; justify-content:center; transition:all .25s; }
.az-social-btn:hover{ background:var(--rose); color:#fff; border-color:transparent; }
.az-footer-label{ font-size:11px; letter-spacing:.15em; text-transform:uppercase; opacity:.5; margin:0 0 16px; }
.az-footer-list{ list-style:none; margin:0; padding:0; display:flex; flex-direction:column; gap:12px; font-size:13.5px; opacity:.7; font-weight:300; }
.az-footer-list a:hover{ opacity:.6; }
.az-footer-bottom{ padding-top:30px; border-top:1px solid var(--border); display:flex; flex-direction:column; gap:8px; justify-content:space-between; font-size:12px; opacity:.4; }
@media(min-width:640px){ .az-footer-bottom{ flex-direction:row; } }

/* FLOATING WHATSAPP */
.az-whatsapp{ position:fixed; bottom:24px; right:24px; z-index:40; width:56px; height:56px; border-radius:50%; background:#25D366; color:#fff; display:flex; align-items:center; justify-content:center; box-shadow:0 10px 28px -8px rgba(37,211,102,.7); transition:transform .25s; }
.az-whatsapp:hover{ transform:scale(1.1); }

/* PROMO BANNER */
.az-promo{ position:fixed; top:0; left:0; right:0; z-index:55; background:linear-gradient(90deg,var(--rose),var(--rose-deep)); color:#fff; text-align:center; padding:10px 46px 10px 16px; font-size:12.5px; letter-spacing:.03em; }
.az-promo b{ font-weight:600; }
.az-promo-close{ position:absolute; right:12px; top:50%; transform:translateY(-50%); color:#fff; opacity:.85; }

/* ADMIN */
.az-admin-link{ font-size:11px; opacity:.35; margin-top:26px; display:inline-block; }
.az-admin-link:hover{ opacity:.7; }
.az-admin-tabs{ display:flex; gap:8px; margin-bottom:22px; }
.az-admin-tab{ padding:8px 16px; border-radius:999px; font-size:12px; border:1px solid var(--border); opacity:.7; }
.az-admin-tab.active{ background:var(--btnBg); color:var(--btnText); border-color:transparent; opacity:1; }
.az-field{ margin-bottom:14px; }
.az-field label{ display:block; font-size:11px; text-transform:uppercase; letter-spacing:.08em; opacity:.55; margin-bottom:6px; }
.az-field input, .az-field textarea, .az-field select{ width:100%; background:transparent; border:1px solid var(--border); border-radius:10px; padding:10px 12px; font-size:16px; outline:none; transition:border-color .2s; }
.az-field input:focus, .az-field textarea:focus, .az-field select:focus{ border-color:var(--rose); }
.az-field textarea{ resize:vertical; min-height:64px; }
.az-btn-solid{ width:100%; padding:12px; border-radius:999px; background:var(--btnBg); color:var(--btnText); font-size:12px; text-transform:uppercase; letter-spacing:.1em; transition:opacity .2s; }
.az-btn-solid:hover{ opacity:.85; }
.az-btn-ghost{ padding:8px 14px; border-radius:999px; border:1px solid var(--border); font-size:11.5px; transition:all .2s; }
.az-btn-ghost:hover{ border-color:var(--rose); color:var(--rose); }
.az-admin-row{ display:flex; gap:12px; align-items:center; padding:12px 0; border-bottom:1px solid var(--border); }
.az-admin-row img{ width:44px; height:44px; border-radius:8px; object-fit:cover; }
.az-manage-row{ border:1px solid var(--border); border-radius:16px; padding:16px; margin-bottom:14px; max-width:100%; overflow:hidden; }
.az-manage-head{ display:flex; gap:12px; align-items:center; margin-bottom:14px; }
.az-manage-head img{ width:52px; height:52px; border-radius:10px; object-fit:cover; object-position:center 20%; flex-shrink:0; border:1px solid var(--border); }
.az-manage-line{ margin-bottom:10px; }
.az-manage-line label{ display:block; font-size:10.5px; text-transform:uppercase; letter-spacing:.08em; opacity:.5; margin-bottom:5px; }
.az-manage-line input{ width:100%; max-width:100%; box-sizing:border-box; background:transparent; border:1px solid var(--border); border-radius:8px; padding:8px 10px; font-size:16px; outline:none; }
.az-manage-line input:focus{ border-color:var(--rose); }
.az-manage-toggle-line{ display:flex; align-items:center; justify-content:space-between; gap:12px; padding:10px 0; font-size:13px; }
.az-toggle{ position:relative; width:46px; height:26px; min-width:46px; border-radius:999px; background:#9c9c9c; border:1px solid var(--border); transition:background .25s; flex-shrink:0; cursor:pointer; }
.az-root.dark .az-toggle{ background:#5a5a5a; }
.az-toggle.on{ background:var(--rose); border-color:var(--rose); }
.az-toggle::after{ content:''; position:absolute; top:2px; left:2px; width:20px; height:20px; border-radius:50%; background:#fff; box-shadow:0 1px 3px rgba(0,0,0,.4); transition:transform .25s; }
.az-toggle.on::after{ transform:translateX(20px); }
.az-toggle-status{ font-size:11.5px; opacity:.55; min-width:28px; }
.az-error-text{ font-size:12px; color:#d94848; margin:8px 0 0; }
.az-muted-note{ font-size:11.5px; opacity:.45; line-height:1.5; margin-top:18px; }

/* DRAWER */
.az-overlay{ position:fixed; inset:0; background:rgba(0,0,0,.4); backdrop-filter:blur(4px); z-index:60; opacity:0; pointer-events:none; transition:opacity .4s ease; }
.az-overlay.open{ opacity:1; pointer-events:auto; }
.az-drawer{ position:fixed; top:0; right:0; height:100%; width:100%; max-width:400px; background:var(--bg); color:var(--text); z-index:61; transform:translateX(100%); transition:transform .45s cubic-bezier(.16,.84,.44,1); box-shadow:-20px 0 60px rgba(0,0,0,.2); display:flex; flex-direction:column; overflow-x:hidden; }
.az-drawer.open{ transform:translateX(0); }
.az-drawer-head{ padding:24px; display:flex; align-items:center; justify-content:space-between; border-bottom:1px solid var(--border); }
.az-drawer-body{ padding:24px; overflow-y:auto; overflow-x:hidden; flex:1; max-width:100%; }
.az-cart-item{ display:flex; gap:12px; margin-bottom:20px; }
.az-cart-item img{ width:64px; height:64px; border-radius:12px; object-fit:cover; }
.az-qty-btn{ width:24px; height:24px; border-radius:50%; border:1px solid var(--border); display:flex; align-items:center; justify-content:center; }
.az-checkout-btn{ width:100%; padding:14px; border-radius:999px; background:var(--btnBg); color:var(--btnText) !important; font-size:12px; text-transform:uppercase; letter-spacing:.1em; text-align:center; display:block; }
.az-checkout-btn-outline{ background:transparent; color:var(--text) !important; border:1px solid var(--border); margin-top:10px; }
.az-pay-grid{ display:grid; grid-template-columns:1fr 1fr; gap:12px; margin-bottom:14px; }
.az-pay-grid-3{ grid-template-columns:1fr 1fr 1fr; gap:8px; }
.az-pay-icon{ width:44px; height:44px; border-radius:10px; background:var(--rose-light); display:flex; align-items:center; justify-content:center; color:var(--rose); }
.az-root.dark .az-pay-icon{ background:rgba(226,71,126,.18); }
.az-pay-btn{ display:flex; flex-direction:column; align-items:center; gap:8px; padding:14px 10px; border:1px solid var(--border); border-radius:14px; transition:all .2s; }
.az-pay-btn:hover{ border-color:var(--rose); }
.az-pay-btn.active{ border-color:var(--rose); background:var(--rose-light); }
.az-root.dark .az-pay-btn.active{ background:rgba(226,71,126,.15); }
.az-pay-btn img{ width:44px; height:44px; border-radius:10px; object-fit:cover; }
.az-pay-btn span{ font-size:12px; }
.az-pay-instructions{ padding:16px; border:1px solid var(--border); border-radius:14px; background:var(--card); }

/* LOADER */
.az-loader{ position:fixed; inset:0; z-index:9999; display:flex; align-items:center; justify-content:center; background:#050505; transition:opacity .9s ease, transform .9s ease; }
.az-loader.done{ opacity:0; pointer-events:none; transform:translateY(-100%); }
.az-loader-bar{ margin:22px auto 0; width:160px; height:1px; background:rgba(255,255,255,.12); overflow:hidden; }
.az-loader-fill{ height:100%; width:0%; background:linear-gradient(90deg,var(--rose),var(--rose-light)); animation:az-load 1.4s ease-in-out forwards; }
@keyframes az-load{ from{width:0%;} to{width:100%;} }

/* CURSOR */
.az-cursor-dot{ position:fixed; width:6px; height:6px; border-radius:50%; background:currentColor; transform:translate(-50%,-50%); pointer-events:none; z-index:9998; }
.az-cursor-halo{ position:fixed; width:64px; height:64px; border-radius:50%; transform:translate(-50%,-50%); pointer-events:none; z-index:9997; filter:blur(18px); opacity:.35; background:radial-gradient(circle, var(--rose), transparent 70%); }
@media(max-width:767px){ .az-cursor-dot,.az-cursor-halo{ display:none; } }

/* REVEAL */
.az-reveal{ opacity:0; transform:translateY(28px); transition:opacity .9s cubic-bezier(.16,.84,.44,1), transform .9s cubic-bezier(.16,.84,.44,1); }
.az-reveal.shown{ opacity:1; transform:translateY(0); }

::-webkit-scrollbar{ width:8px; }
::-webkit-scrollbar-thumb{ background:rgba(226,71,126,.35); border-radius:4px; }
`;

/* ====================== THEME CONTEXT ====================== */
const ThemeCtx = createContext(null);

/* ====================== REVEAL ON SCROLL ====================== */
function Reveal({ children, delay = 0, style = {} }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    let fallback = setTimeout(() => setShown(true), 300 + delay);
    if (!el || typeof IntersectionObserver === "undefined") return () => clearTimeout(fallback);
    const io = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setShown(true); io.unobserve(el); clearTimeout(fallback); } },
      { threshold: 0.1 }
    );
    io.observe(el);
    return () => { io.disconnect(); clearTimeout(fallback); };
  }, [delay]);
  return (
    <div ref={ref} className={`az-reveal${shown ? " shown" : ""}`} style={{ transitionDelay: `${delay}ms`, ...style }}>
      {children}
    </div>
  );
}

/* ====================== CURSOR ====================== */
function LightVeilCursor() {
  const dot = useRef(null);
  const halo = useRef(null);
  useEffect(() => {
    let hx = 0, hy = 0, tx = 0, ty = 0, raf;
    const move = (e) => {
      tx = e.clientX; ty = e.clientY;
      if (dot.current) { dot.current.style.left = tx + "px"; dot.current.style.top = ty + "px"; }
    };
    const loop = () => {
      hx += (tx - hx) * 0.12; hy += (ty - hy) * 0.12;
      if (halo.current) { halo.current.style.left = hx + "px"; halo.current.style.top = hy + "px"; }
      raf = requestAnimationFrame(loop);
    };
    window.addEventListener("pointermove", move);
    raf = requestAnimationFrame(loop);
    return () => { window.removeEventListener("pointermove", move); cancelAnimationFrame(raf); };
  }, []);
  return (
    <>
      <div ref={halo} className="az-cursor-halo" />
      <div ref={dot} className="az-cursor-dot" />
    </>
  );
}

/* ====================== LOADER ====================== */
function OpeningLoader({ done }) {
  return (
    <div className={`az-loader${done ? " done" : ""}`}>
      <div style={{ textAlign: "center" }}>
        <p style={{ letterSpacing: ".5em", color: "#F7D3E1", fontSize: 11, marginBottom: 16 }}>ÉCLAT NATUREL</p>
        <h1 className="az-serif" style={{ color: "#fff", fontSize: 46, fontStyle: "italic", margin: 0 }}>Amaïssa</h1>
        <div className="az-loader-bar"><div className="az-loader-fill" /></div>
      </div>
    </div>
  );
}

/* ====================== NAV ====================== */
function Nav({ cartCount, wishCount, onCart, onWish, query, setQuery }) {
  const { dark, setDark } = useContext(ThemeCtx);
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  useEffect(() => {
    const f = () => setScrolled(window.scrollY > 30);
    window.addEventListener("scroll", f);
    return () => window.removeEventListener("scroll", f);
  }, []);
  const links = [
    { label: "Accueil", id: "home" },
    { label: "À propos", id: "a-propos" },
    { label: "Boutique", id: "boutique" },
    { label: "Livraison", id: "livraison" },
    { label: "Contact", id: "contact" },
  ];
  const goTo = (id) => (e) => {
    e.preventDefault();
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    setOpen(false);
  };
  return (
    <header className={`az-nav${scrolled ? " scrolled" : ""}`}>
      <div className="az-container az-nav-inner">
        <a href="#home" onClick={goTo("home")} className="az-logo az-serif">Amaïssa Cos</a>
        <nav className="az-nav-links">
          {links.map((l) => <a key={l.id} href={`#${l.id}`} onClick={goTo(l.id)} className="az-nav-link">{l.label}</a>)}
        </nav>
        <div className="az-icons">
          <button className="az-icon-btn" onClick={() => setSearchOpen((s) => !s)} aria-label="Rechercher" type="button"><Search size={19} /></button>
          <button className="az-theme-toggle" onClick={() => setDark(!dark)} aria-label="Thème" type="button">
            <Sun size={16} style={{ opacity: dark ? 0 : 1, transform: dark ? "rotate(90deg) scale(0)" : "rotate(0) scale(1)" }} />
            <Moon size={16} style={{ opacity: dark ? 1 : 0, transform: dark ? "rotate(0) scale(1)" : "rotate(-90deg) scale(0)" }} />
          </button>
          <button className="az-icon-btn" onClick={onWish} aria-label="Favoris" style={{ position: "relative" }} type="button">
            <Heart size={19} />
            {wishCount > 0 && <span className="az-badge">{wishCount}</span>}
          </button>
          <button className="az-icon-btn" onClick={onCart} aria-label="Panier" style={{ position: "relative" }} type="button">
            <ShoppingBag size={19} />
            {cartCount > 0 && <span className="az-badge">{cartCount}</span>}
          </button>
          <button className="az-icon-btn az-menu-btn" onClick={() => setOpen(!open)} type="button">{open ? <X size={22} /> : <Menu size={22} />}</button>
        </div>
      </div>
      <div className={`az-search-wrap${searchOpen ? " open" : ""}`}>
        <div className="az-container">
          <input className="az-search-input" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Rechercher un soin…" />
        </div>
      </div>
      <div className={`az-mobile-menu${open ? " open" : ""}`}>
        <ul>{links.map((l) => <li key={l.id}><a href={`#${l.id}`} onClick={goTo(l.id)}>{l.label}</a></li>)}</ul>
      </div>
    </header>
  );
}

/* ====================== HERO ====================== */
function Hero() {
  const [scrollY, setScrollY] = useState(0);
  useEffect(() => {
    const f = () => setScrollY(window.scrollY);
    window.addEventListener("scroll", f);
    return () => window.removeEventListener("scroll", f);
  }, []);
  return (
    <section id="home" className="az-hero">
      <div className="az-glow az-glow-1" style={{ transform: `translateY(${scrollY * 0.15}px)` }} />
      <div className="az-glow az-glow-2" style={{ transform: `translateY(${scrollY * -0.1}px)` }} />
      <div className="az-container az-hero-grid">
        <div>
          <Reveal><span className="az-kicker"><Sparkles size={13} /> Soins bio · Sénégal</span></Reveal>
          <Reveal delay={100}>
            <h1 className="az-h1 az-serif">Révélez votre <em className="az-rose" style={{ fontStyle: "italic" }}>beauté</em> naturelle.</h1>
          </Reveal>
          <Reveal delay={200}>
            <p className="az-hero-sub">Produits bio conçus pour révéler l'éclat naturel de toutes les peaux.</p>
          </Reveal>
          <Reveal delay={300}>
            <div className="az-btn-row">
              <a href="#boutique" className="az-btn az-btn-primary"><span className="az-btn-fill" /><span>Découvrir la collection</span></a>
              <a href="#boutique" className="az-btn az-btn-outline">Acheter maintenant</a>
            </div>
          </Reveal>
        </div>
        <Reveal delay={150}>
          <div className="az-hero-visual">
            <div className="az-hero-visual-glow" />
            <div className="az-hero-frame">
              <img src={"/images/hero.jpg"} alt="Mannequin Amaïssa Cosmetics" />
            </div>
          </div>
        </Reveal>
      </div>
      <div className="az-scroll-cue"><ChevronDown size={20} /></div>
    </section>
  );
}

/* ====================== ABOUT ====================== */
function About() {
  const values = [
    { icon: Leaf, title: "Produits naturels", text: "Formulés à base de fruits rouges, vitamine C et huiles essentielles." },
    { icon: ShieldCheck, title: "Sans produits chimiques agressifs", text: "Des soins doux, respectueux de chaque type de peau." },
    { icon: Sparkles, title: "Qualité premium", text: "Une exigence artisanale à chaque étape de fabrication." },
    { icon: Check, title: "Toutes les peaux", text: "Une gamme pensée pour convenir à chaque carnation." },
  ];
  return (
    <section id="a-propos" className="az-section">
      <div className="az-container">
        <div className="az-about-grid">
          <Reveal>
            <div style={{ maxWidth: 480 }}>
              <span className="az-eyebrow">Notre maison</span>
              <h2 className="az-h2 az-serif">Une beauté <em className="az-rose" style={{ fontStyle: "italic" }}>bio</em>, pensée pour le Sénégal.</h2>
              <p className="az-sub" style={{ marginTop: 22, lineHeight: 1.7, fontWeight: 300 }}>
                Amaïssa Cosmetics conçoit des soins naturels qui subliment chaque type de peau, sans compromis
                sur la qualité ni sur la douceur des formules.
              </p>
            </div>
          </Reveal>
          <Reveal delay={150}>
            <div className="az-about-photo"><img src={"/images/about.jpg"} alt="Amaïssa Cosmetics" /></div>
          </Reveal>
        </div>
        <div className="az-values">
          {values.map((v, i) => (
            <Reveal key={v.title} delay={i * 90}>
              <div className="az-value-card">
                <div className="az-value-icon"><v.icon size={18} /></div>
                <h3 className="az-value-title az-serif">{v.title}</h3>
                <p className="az-value-text">{v.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ====================== PRODUCT CARD ====================== */
function ProductCard({ p, onAdd, onWish, wished, index, onView }) {
  return (
    <Reveal delay={(index % 3) * 90}>
      <div className="az-card">
        <div className="az-card-media">
          <img src={p.img} alt={p.name} />
          {p.outOfStock && <span className="az-stock-badge">Rupture de stock</span>}
          {!p.outOfStock && p.onPromo && <span className="az-promo-badge">Promo</span>}
          <button className={`az-wish-btn${wished ? " active" : ""}`} onClick={() => onWish(p.id)} type="button">
            <Heart size={15} fill={wished ? "currentColor" : "none"} />
          </button>
          <div className="az-add-btn-wrap">
            <button className="az-add-btn" disabled={p.outOfStock} onClick={() => !p.outOfStock && onAdd(p)} type="button">
              <ShoppingBag size={14} /> {p.outOfStock ? "Indisponible" : "Ajouter au panier"}
            </button>
          </div>
        </div>
        <div className="az-card-body">
          <p className="az-card-tag">{p.tag}</p>
          <h3 className="az-card-title az-serif">{p.name}</h3>
          <p className="az-card-desc">{p.desc}</p>
          <div className="az-card-foot">
            <span>
              {p.onPromo && p.originalPrice != null && <span className="az-price-old">{fmt(p.originalPrice)}</span>}
              <span className="az-price az-serif az-rose">{fmt(p.price)}</span>
            </span>
            <button className="az-view-link" onClick={() => onView(p)} type="button">Voir <ChevronRight size={13} /></button>
          </div>
        </div>
      </div>
    </Reveal>
  );
}

/* ====================== QUICK VIEW ====================== */
function QuickView({ product, onClose, onAdd, wished, onWish }) {
  if (!product) return null;
  return (
    <>
      <div onClick={onClose} className="az-overlay open" />
      <div className="az-quickview">
        <button className="az-qv-close" onClick={onClose} type="button"><X size={20} /></button>
        <div className="az-qv-media">
          <img src={product.img} alt={product.name} />
          {product.outOfStock && <span className="az-stock-badge">Rupture de stock</span>}
          {!product.outOfStock && product.onPromo && <span className="az-promo-badge">Promo</span>}
        </div>
        <div className="az-qv-body">
          <p className="az-card-tag">{product.tag}</p>
          <h3 className="az-serif" style={{ fontSize: 26, margin: "8px 0 14px" }}>{product.name}</h3>
          <p className="az-sub" style={{ fontSize: 14, lineHeight: 1.7, fontWeight: 300, marginBottom: 22 }}>{product.desc}</p>
          <div style={{ display: "flex", alignItems: "baseline", gap: 10, marginBottom: 22 }}>
            {product.onPromo && product.originalPrice != null && <span className="az-price-old" style={{ fontSize: 16 }}>{fmt(product.originalPrice)}</span>}
            <span className="az-serif az-rose" style={{ fontSize: 26 }}>{fmt(product.price)}</span>
          </div>
          <div style={{ display: "flex", gap: 12 }}>
            <button className="az-btn-solid" disabled={product.outOfStock} onClick={() => !product.outOfStock && onAdd(product)} style={{ opacity: product.outOfStock ? .5 : 1 }} type="button">
              {product.outOfStock ? "Indisponible" : "Ajouter au panier"}
            </button>
            <button className={`az-wish-btn static${wished ? " active" : ""}`} onClick={() => onWish(product.id)} type="button">
              <Heart size={16} fill={wished ? "currentColor" : "none"} />
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

/* ====================== SHOP ====================== */
function Shop({ query, products, onAdd, wishlist, onWish, onView }) {
  const cats = ["Tous", "Visage", "Corps"];
  const [cat, setCat] = useState("Tous");
  const filtered = products.filter(
    (p) => (cat === "Tous" || p.cat === cat) && p.name.toLowerCase().includes(query.toLowerCase())
  );
  return (
    <section id="boutique" className="az-section">
      <div className="az-container">
        <Reveal>
          <div className="az-shop-head">
            <div>
              <span className="az-eyebrow">La boutique</span>
              <h2 className="az-h2 az-serif">Nos rituels de beauté</h2>
            </div>
            <div className="az-chip-row">
              {cats.map((c) => (
                <button key={c} className={`az-chip${cat === c ? " active" : ""}`} onClick={() => setCat(c)} type="button">{c}</button>
              ))}
            </div>
          </div>
        </Reveal>
        {filtered.length === 0 ? (
          <p className="az-sub" style={{ textAlign: "center", padding: "60px 0" }}>Aucun produit ne correspond à votre recherche.</p>
        ) : (
          <div className="az-grid-products">
            {filtered.map((p, i) => <ProductCard key={p.id} p={p} index={i} onAdd={onAdd} onWish={onWish} wished={wishlist.includes(p.id)} onView={onView} />)}
          </div>
        )}
      </div>
    </section>
  );
}

/* ====================== DELIVERY ====================== */
function Delivery() {
  const opts = [
    { icon: Truck, title: "Livraison Groupage", price: 2000, text: "L'option économique, idéale pour les commandes sans urgence." },
    { icon: Zap, title: "Livraison Express", price: 5000, text: "Recevez votre commande rapidement, en priorité." },
  ];
  return (
    <section id="livraison" className="az-section az-delivery">
      <div className="az-dot-bg" />
      <div className="az-container" style={{ position: "relative" }}>
        <Reveal>
          <div style={{ textAlign: "center", maxWidth: 480, margin: "0 auto 60px" }}>
            <span className="az-eyebrow">Livraison</span>
            <h2 className="az-h2 az-serif">Où que vous soyez.</h2>
          </div>
        </Reveal>
        <div className="az-delivery-grid">
          {opts.map((o, i) => (
            <Reveal key={o.title} delay={i * 120}>
              <div className="az-deliv-card">
                <o.icon className="az-deliv-icon az-rose" size={26} />
                <h3 className="az-deliv-title az-serif">{o.title}</h3>
                <p className="az-deliv-text">{o.text}</p>
                <p className="az-deliv-price az-serif az-rose">{fmt(o.price)}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ====================== REVIEWS ====================== */
function Reviews() {
  const list = [
    { name: "Aïcha D.", text: "Ma peau n'a jamais été aussi douce. Le kit visage est devenu un indispensable.", stars: 5 },
    { name: "Fatou S.", text: "Livraison rapide et produits d'une qualité incroyable, je recommande.", stars: 5 },
    { name: "Moussa K.", text: "Le savon banane a changé ma routine, un vrai coup de cœur.", stars: 4 },
  ];
  return (
    <section className="az-section">
      <div className="az-container">
        <Reveal>
          <div style={{ textAlign: "center", maxWidth: 480, margin: "0 auto 60px" }}>
            <span className="az-eyebrow">Avis clients</span>
            <h2 className="az-h2 az-serif">Ce qu'elles en pensent</h2>
          </div>
        </Reveal>
        <div className="az-reviews-grid">
          {list.map((r, i) => (
            <Reveal key={r.name} delay={i * 100}>
              <div className="az-review-card">
                <div className="az-stars">{Array.from({ length: 5 }).map((_, s) => <Star key={s} size={14} fill={s < r.stars ? "currentColor" : "none"} />)}</div>
                <p className="az-review-text">« {r.text} »</p>
                <p className="az-serif" style={{ margin: 0, fontSize: 15 }}>{r.name}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function Showcase() {
  return (
    <section className="az-section az-showcase">
      <div className="az-container">
        <Reveal>
          <div className="az-showcase-frame">
            <img src={"/images/showcase.jpg"} alt="Amaïssa Cos — gamme de soins" />
            <div className="az-showcase-caption">
              <p className="az-serif" style={{ fontSize: 22, fontStyle: "italic" }}>L'éclat naturel, signé Amaïssa Cos.</p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ====================== FAQ ====================== */
function FAQ() {
  const items = [
    { q: "Les produits conviennent-ils à toutes les peaux ?", a: "Oui, nos formules sont conçues pour convenir à différents types de peau, sans produits chimiques agressifs." },
    { q: "Quels sont les délais de livraison ?", a: "La livraison Groupage et la livraison Express sont disponibles ; le délai est communiqué lors du passage en caisse." },
    { q: "Comment passer commande ?", a: "Ajoutez vos produits au panier, choisissez votre mode de livraison, puis validez votre commande en toute sécurité." },
  ];
  const [open, setOpen] = useState(0);
  return (
    <section id="contact" className="az-section">
      <div className="az-container az-faq">
        <Reveal>
          <div style={{ textAlign: "center", marginBottom: 50 }}>
            <span className="az-eyebrow">FAQ</span>
            <h2 className="az-h2 az-serif">Questions fréquentes</h2>
          </div>
        </Reveal>
        <div className="az-faq-list">
          {items.map((it, i) => (
            <div key={it.q} className="az-faq-item">
              <button className="az-faq-q" onClick={() => setOpen(open === i ? -1 : i)} type="button">
                <span className="az-serif">{it.q}</span>
                <ChevronDown size={18} className={`az-faq-chev${open === i ? " open" : ""}`} />
              </button>
              <div className={`az-faq-a${open === i ? " open" : ""}`}><p>{it.a}</p></div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ====================== NEWSLETTER ====================== */
function Newsletter() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  return (
    <section className="az-section" style={{ paddingTop: 0 }}>
      <div className="az-container az-newsletter">
        <Reveal>
          <h2 className="az-h2 az-serif" style={{ fontSize: 32 }}>Restez informée de nos nouveautés</h2>
          <p className="az-sub" style={{ margin: "16px 0 32px", fontSize: 14 }}>Recevez en avant-première nos lancements et offres exclusives.</p>
          <div className="az-newsletter-row">
            <input className="az-newsletter-input" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Votre adresse email" />
            <button className="az-newsletter-btn" onClick={() => email && setSent(true)} type="button">{sent ? "Merci ✓" : "S'inscrire"}</button>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ====================== FOOTER ====================== */
function Footer({ onAdminClick }) {
  return (
    <footer className="az-footer">
      <div className="az-container">
        <div className="az-footer-grid">
          <div>
            <h3 className="az-footer-title az-serif">Amaïssa Cos</h3>
            <p className="az-footer-text">Produits bio pour tout type de peau.</p>
            <div className="az-social-row">
              <a href="https://www.instagram.com/amaissa.mb?igsh=MWd0azRjczRrcnF6eQ==" target="_blank" rel="noreferrer" className="az-social-btn" aria-label="Instagram"><Instagram size={16} /></a>
              <a href="https://www.tiktok.com/@amaissaaa?_r=1&_t=ZS-98hoP7e8GwL" target="_blank" rel="noreferrer" className="az-social-btn" aria-label="TikTok"><TikTokIcon size={16} /></a>
              <a href="https://snapchat.com/t/9IzkeYTf" target="_blank" rel="noreferrer" className="az-social-btn" aria-label="Snapchat"><SnapchatIcon size={16} /></a>
              <a href="https://wa.me/221774871923" target="_blank" rel="noreferrer" className="az-social-btn" aria-label="WhatsApp"><WhatsAppIcon size={16} /></a>
            </div>
          </div>
          <div>
            <p className="az-footer-label">Navigation</p>
            <ul className="az-footer-list">
              <li><a href="#a-propos">À propos</a></li>
              <li><a href="#boutique">Boutique</a></li>
              <li><a href="#livraison">Livraison</a></li>
              <li><a href="#">Politique de confidentialité</a></li>
              <li><a href="#">Conditions générales</a></li>
            </ul>
          </div>
          <div>
            <p className="az-footer-label">Contact</p>
            <ul className="az-footer-list">
              <li>+221 78 957 37 95</li>
              <li>+221 76 410 55 11</li>
              <li><a href="mailto:Contact.amaissacos@gmail.com">Contact.amaissacos@gmail.com</a></li>
              <li>www.amaissacosmetics.com</li>
            </ul>
          </div>
        </div>
        <div className="az-footer-bottom">
          <span>© 2026 Amaïssa Cosmetics. Tous droits réservés.</span>
          <span>Fait avec soin au Sénégal 🌸</span>
        </div>
        <button className="az-admin-link" onClick={onAdminClick} type="button">Accès admin</button>
      </div>
    </footer>
  );
}

function WhatsAppFloat() {
  return (
    <a href="https://wa.me/221774871923" target="_blank" rel="noreferrer" className="az-whatsapp">
      <WhatsAppIcon size={26} color="#ffffff" />
    </a>
  );
}

/* ====================== DRAWER ====================== */
/* ====================== PAYMENT CHOICE ====================== */
const WHATSAPP_PHONE = "221774871923"; // reçoit les messages/commandes sur WhatsApp
const PAY_PHONE_DISPLAY = "+221 77 487 19 23"; // numéro à qui envoyer l'argent via Wave / Orange Money

function orderText(cart, total, method, deliveryLabel) {
  return (
    `Bonjour Amaïssa Cos, je souhaite commander :\n\n` +
    cart.map((i) => `• ${i.name} x${i.qty} — ${fmt((i.price || 0) * i.qty)}`).join("\n") +
    (deliveryLabel ? `\n\nLivraison : ${deliveryLabel}` : "") +
    `\n\nTotal (livraison incluse) : ${fmt(total)}\n` +
    (method ? `Mode de paiement : ${method}\n` : "") +
    `\nJ'y ajoute la capture d'écran de la transaction.` +
    `\nMerci de confirmer ma commande.`
  );
}

function PaymentChoice({ cart, total, deliveryLabel }) {
  const [method, setMethod] = useState(null); // "wave" | "om" | "delivery" | null

  const waLink = (m) => `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(orderText(cart, total, m, deliveryLabel))}`;

  if (method === "wave" || method === "om") {
    const label = method === "wave" ? "Wave" : "Orange Money";
    return (
      <div>
        <div className="az-pay-instructions">
          <p style={{ margin: "0 0 8px", fontSize: 13.5 }}>
            Envoyez <b className="az-rose">{fmt(total)}</b> via <b>{label}</b> au numéro :
          </p>
          <p className="az-serif" style={{ fontSize: 20, margin: "0 0 10px" }}>{PAY_PHONE_DISPLAY}</p>
          <p className="az-sub" style={{ fontSize: 12.5, margin: "0 0 10px" }}>
            Une fois le paiement effectué, cliquez ci-dessous pour nous l'envoyer sur WhatsApp.
          </p>
          <p style={{ fontSize: 12.5, margin: 0, fontWeight: 600 }}>
            ⚠️ Merci de joindre impérativement une capture d'écran de la transaction — sans elle, la commande ne peut pas être validée.
          </p>
        </div>
        <a href={waLink(label)} target="_blank" rel="noreferrer" className="az-checkout-btn" style={{ marginTop: 14 }}>
          J'ai payé, envoyer la capture sur WhatsApp
        </a>
        <button className="az-btn-ghost" type="button" onClick={() => setMethod(null)} style={{ width: "100%", marginTop: 10, textAlign: "center" }}>
          ← Changer de mode de paiement
        </button>
      </div>
    );
  }

  return (
    <div>
      <p className="az-footer-label" style={{ marginBottom: 12 }}>Choisissez votre mode de paiement</p>
      <div className="az-pay-grid">
        <button className="az-pay-btn" type="button" onClick={() => setMethod("wave")}>
          <img src="/images/pay-wave.png" alt="Wave" />
          <span>Wave</span>
        </button>
        <button className="az-pay-btn" type="button" onClick={() => setMethod("om")}>
          <img src="/images/pay-orange-money.png" alt="Orange Money" />
          <span>Orange Money</span>
        </button>
      </div>
    </div>
  );
}

function Drawer({ open, onClose, title, children }) {
  return (
    <>
      <div onClick={onClose} className={`az-overlay${open ? " open" : ""}`} />
      <div className={`az-drawer${open ? " open" : ""}`}>
        <div className="az-drawer-head">
          <h3 className="az-serif" style={{ fontSize: 20, margin: 0 }}>{title}</h3>
          <button onClick={onClose} type="button"><X size={20} /></button>
        </div>
        <div className="az-drawer-body">{children}</div>
      </div>
    </>
  );
}

/* ====================== WHATSAPP ICON (brand SVG) ====================== */
function WhatsAppIcon({ size = 24, color = "currentColor" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill={color} xmlns="http://www.w3.org/2000/svg">
      <path d="M16.004 3C9.377 3 4 8.373 4 15c0 2.34.674 4.523 1.84 6.372L4 29l7.822-1.79A11.94 11.94 0 0 0 16.004 27C22.63 27 28 21.627 28 15S22.63 3 16.004 3Zm0 21.7c-1.98 0-3.83-.55-5.41-1.51l-.388-.23-4.64 1.062 1.09-4.52-.253-.4A9.66 9.66 0 0 1 5.3 15c0-5.906 4.8-10.7 10.704-10.7 5.905 0 10.7 4.794 10.7 10.7 0 5.906-4.795 10.7-10.7 10.7Zm5.88-8.02c-.322-.162-1.906-.94-2.202-1.047-.296-.108-.512-.162-.727.162-.216.323-.836 1.046-1.025 1.262-.188.216-.377.242-.699.081-.322-.162-1.36-.502-2.59-1.605-.957-.855-1.604-1.91-1.792-2.233-.188-.323-.02-.497.142-.658.145-.145.322-.377.484-.566.161-.19.215-.323.322-.539.108-.216.054-.404-.027-.566-.081-.162-.727-1.756-.997-2.405-.263-.63-.53-.546-.727-.556l-.62-.011c-.216 0-.566.081-.862.404-.296.323-1.132 1.106-1.132 2.699 0 1.593 1.16 3.132 1.321 3.348.162.216 2.284 3.49 5.535 4.893.773.334 1.376.534 1.846.683.775.246 1.48.211 2.038.128.622-.093 1.906-.78 2.175-1.533.269-.754.269-1.4.188-1.534-.08-.135-.296-.216-.618-.377Z" />
    </svg>
  );
}

/* ====================== TIKTOK ICON (brand SVG) ====================== */
function TikTokIcon({ size = 24, color = "currentColor" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill={color} xmlns="http://www.w3.org/2000/svg">
      <path d="M23.1 9.86a6.6 6.6 0 0 1-3.85-1.24 6.63 6.63 0 0 1-2.55-3.99h-3.58v17.5a3.05 3.05 0 0 1-3.05 3c-1.68 0-3.05-1.36-3.05-3.03 0-1.68 1.37-3.04 3.05-3.04.32 0 .62.05.91.14v-3.66a6.6 6.6 0 0 0-.91-.06 6.71 6.71 0 0 0-6.7 6.7 6.71 6.71 0 0 0 6.7 6.7 6.71 6.71 0 0 0 6.7-6.7v-8.83c1.66 1.28 3.7 2.03 5.93 2.03V9.98c-.22 0-.42-.01-.6-.12Z" />
    </svg>
  );
}

/* ====================== SNAPCHAT ICON (brand SVG) ====================== */
function SnapchatIcon({ size = 24, color = "currentColor" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill={color} xmlns="http://www.w3.org/2000/svg">
      <path d="M16 4.5c3.6 0 6.1 2.7 6.3 6.1l.06 1.8c.02.4.06.5.5.7.4.16 1.14.4 1.7.6.35.13.6.32.6.66 0 .5-.7.85-1.36 1.1-.36.14-.6.32-.5.7.1.4.5 1.66 1.06 2.2.35.34.9.5 1.5.62.32.06.5.24.5.5 0 .5-.86.8-1.5 1-.34.1-.5.24-.5.5 0 .2.06.4.1.6.06.34-.1.6-.5.6-.5 0-1.1-.14-1.7-.14-.4 0-.7.06-1 .2-.6.3-1.2 1.14-3.26 1.14s-2.66-.84-3.26-1.14c-.3-.14-.6-.2-1-.2-.6 0-1.2.14-1.7.14-.4 0-.56-.26-.5-.6.04-.2.1-.4.1-.6 0-.26-.16-.4-.5-.5-.64-.2-1.5-.5-1.5-1 0-.26.18-.44.5-.5.6-.12 1.15-.28 1.5-.62.56-.54.96-1.8 1.06-2.2.1-.38-.14-.56-.5-.7-.66-.25-1.36-.6-1.36-1.1 0-.34.25-.53.6-.66.56-.2 1.3-.44 1.7-.6.44-.2.48-.3.5-.7l.06-1.8c.2-3.4 2.7-6.1 6.3-6.1Z" />
    </svg>
  );
}

function PromoBanner({ promo, onClose }) {
  if (!promo || !promo.active || !promo.text) return null;
  return (
    <div className="az-promo">
      <b>{promo.title || "Promotion"}</b> — {promo.text}
      <button className="az-promo-close" onClick={onClose} type="button"><X size={15} /></button>
    </div>
  );
}

/* ====================== ADMIN PANEL ====================== */
const ADMIN_PASSCODE = "Mbaye0406";
const emptyForm = { name: "", tag: "", desc: "", price: "", cat: "Corps", img: "" };

function AdminProductRow({ p, override, onChange, onDelete, isCustom }) {
  const o = override || {};
  const [priceDraft, setPriceDraft] = useState(o.price ?? p.price ?? "");
  const [promoPrice, setPromoPrice] = useState(o.promoPrice ?? "");
  const [savedFlash, setSavedFlash] = useState(false);
  useEffect(() => { setPromoPrice(o.promoPrice ?? ""); }, [o.promoPrice]);
  useEffect(() => { setPriceDraft(o.price ?? p.price ?? ""); }, [o.price]);

  const flashSaved = () => { setSavedFlash(true); setTimeout(() => setSavedFlash(false), 1500); };
  const savePrice = () => { onChange({ price: priceDraft ? Number(priceDraft) : null }); flashSaved(); };
  const savePromoPrice = () => { onChange({ promoPrice: promoPrice ? Number(promoPrice) : null }); flashSaved(); };

  return (
    <div className="az-manage-row">
      <div className="az-manage-head">
        <img src={p.img} alt={p.name} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <p style={{ margin: 0, fontSize: 13.5, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{p.name}</p>
          <p className="az-sub" style={{ margin: 0, fontSize: 11.5 }}>{isCustom ? "Ajouté par admin" : "Catalogue de base"}</p>
        </div>
        {isCustom && <button className="az-btn-ghost" onClick={onDelete} type="button">Supprimer</button>}
      </div>

      <div className="az-manage-line">
        <label>Prix (FCFA)</label>
        <div style={{ display: "flex", gap: 8 }}>
          <input type="number" value={priceDraft} onChange={(e) => setPriceDraft(e.target.value)} placeholder="Sur devis" style={{ flex: 1 }} />
          <button className="az-btn-ghost" onClick={savePrice} type="button">Enregistrer</button>
        </div>
      </div>

      <div className="az-manage-toggle-line">
        <span>Rupture de stock</span>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span className="az-toggle-status">{o.outOfStock ? "Oui" : "Non"}</span>
          <button className={`az-toggle${o.outOfStock ? " on" : ""}`} onClick={() => { onChange({ outOfStock: !o.outOfStock }); flashSaved(); }} type="button" aria-label="Rupture de stock" />
        </div>
      </div>

      <div className="az-manage-toggle-line">
        <span>En promotion</span>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span className="az-toggle-status">{o.promoActive ? "Oui" : "Non"}</span>
          <button className={`az-toggle${o.promoActive ? " on" : ""}`} onClick={() => { onChange({ promoActive: !o.promoActive }); flashSaved(); }} type="button" aria-label="En promotion" />
        </div>
      </div>
      {o.promoActive && (
        <div className="az-manage-line">
          <label>Prix promo (FCFA)</label>
          <div style={{ display: "flex", gap: 8 }}>
            <input type="number" value={promoPrice} onChange={(e) => setPromoPrice(e.target.value)} placeholder="Ex : 6000" style={{ flex: 1 }} />
            <button className="az-btn-ghost" onClick={savePromoPrice} type="button">Enregistrer</button>
          </div>
        </div>
      )}

      <div className="az-manage-toggle-line">
        <span>Masquer du site</span>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span className="az-toggle-status">{o.hidden ? "Oui" : "Non"}</span>
          <button className={`az-toggle${o.hidden ? " on" : ""}`} onClick={() => { onChange({ hidden: !o.hidden }); flashSaved(); }} type="button" aria-label="Masquer du site" />
        </div>
      </div>

      {savedFlash && <p style={{ margin: "10px 0 0", fontSize: 12, color: "#2a9d5c" }}>✓ Enregistré</p>}
    </div>
  );
}

function AdminPanel({ allBaseProducts, customProducts, overrides, onAddProduct, onDeleteProduct, onUpdateOverride, promo, onSavePromo }) {
  const [authed, setAuthed] = useState(false);
  const [pass, setPass] = useState("");
  const [err, setErr] = useState(false);
  const [tab, setTab] = useState("gerer");
  const [form, setForm] = useState(emptyForm);
  const [promoForm, setPromoForm] = useState(promo || { active: false, title: "", text: "" });

  useEffect(() => { setPromoForm(promo || { active: false, title: "", text: "" }); }, [promo]);

  const tryLogin = () => {
    if (pass === ADMIN_PASSCODE) { setAuthed(true); setErr(false); }
    else setErr(true);
  };

  const submitProduct = () => {
    if (!form.name.trim()) return;
    onAddProduct({
      id: "custom-" + Date.now(),
      name: form.name.trim(),
      tag: form.tag.trim(),
      desc: form.desc.trim(),
      price: form.price ? Number(form.price) : null,
      cat: form.cat,
      img: form.img.trim() || "/images/p2-kit-visage-eclat.jpg",
    });
    setForm(emptyForm);
    setTab("gerer");
  };

  if (!authed) {
    return (
      <div>
        <p className="az-sub" style={{ fontSize: 13.5, marginBottom: 16 }}>Espace réservé à l'administration d'Amaïssa Cos.</p>
        <div className="az-field">
          <label>Mot de passe admin</label>
          <input type="password" value={pass} onChange={(e) => setPass(e.target.value)} onKeyDown={(e) => e.key === "Enter" && tryLogin()} placeholder="••••••••" />
        </div>
        {err && <p className="az-error-text">Mot de passe incorrect.</p>}
        <button className="az-btn-solid" onClick={tryLogin} type="button">Se connecter</button>
        <p className="az-muted-note">Accès de démonstration côté client. Pour la version en ligne définitive, ce mot de passe devra être remplacé par une vraie authentification côté serveur.</p>
      </div>
    );
  }

  return (
    <div>
      <div className="az-admin-tabs">
        <button className={`az-admin-tab${tab === "gerer" ? " active" : ""}`} onClick={() => setTab("gerer")} type="button">Gérer</button>
        <button className={`az-admin-tab${tab === "ajouter" ? " active" : ""}`} onClick={() => setTab("ajouter")} type="button">Ajouter</button>
        <button className={`az-admin-tab${tab === "promo" ? " active" : ""}`} onClick={() => setTab("promo")} type="button">Bannière</button>
      </div>

      {tab === "gerer" && (
        <>
          <p className="az-muted-note" style={{ marginTop: 0, marginBottom: 18 }}>Prix, rupture de stock, promotion et visibilité — les changements sont immédiats pour tous les visiteurs.</p>
          {allBaseProducts.map((p) => (
            <AdminProductRow
              key={p.id}
              p={p}
              override={overrides[p.id]}
              isCustom={String(p.id).startsWith("custom-")}
              onChange={(patch) => onUpdateOverride(p.id, patch)}
              onDelete={() => onDeleteProduct(p.id)}
            />
          ))}
        </>
      )}

      {tab === "ajouter" && (
        <>
          <div className="az-field"><label>Nom du produit</label><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Ex : Baume Fruits Rouges" /></div>
          <div className="az-field"><label>Sous-titre</label><input value={form.tag} onChange={(e) => setForm({ ...form, tag: e.target.value })} placeholder="Ex : Vitamine C & Huiles Essentielles" /></div>
          <div className="az-field"><label>Description</label><textarea value={form.desc} onChange={(e) => setForm({ ...form, desc: e.target.value })} placeholder="Description courte du produit" /></div>
          <div className="az-field"><label>Prix (FCFA, laisser vide si sur devis)</label><input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="8000" /></div>
          <div className="az-field">
            <label>Catégorie</label>
            <select value={form.cat} onChange={(e) => setForm({ ...form, cat: e.target.value })}>
              <option value="Corps">Corps</option>
              <option value="Visage">Visage</option>
            </select>
          </div>
          <div className="az-field">
            <label>Photo du produit</label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files && e.target.files[0];
                if (!file) return;
                const reader = new FileReader();
                reader.onload = () => setForm((f) => ({ ...f, img: reader.result }));
                reader.readAsDataURL(file);
              }}
            />
            {form.img && (
              <img src={form.img} alt="Aperçu" style={{ width: 72, height: 72, objectFit: "cover", borderRadius: 12, marginTop: 10 }} />
            )}
          </div>
          <button className="az-btn-solid" onClick={submitProduct} type="button">Ajouter le produit</button>
          <p className="az-muted-note">Visible immédiatement dans la boutique, pour vous et pour tous les visiteurs du site.</p>
        </>
      )}

      {tab === "promo" && (
        <>
          <div className="az-admin-row" style={{ border: "none", padding: "0 0 18px" }}>
            <div style={{ flex: 1 }}>
              <p style={{ margin: 0, fontSize: 14 }}>Bannière active</p>
              <p className="az-sub" style={{ margin: 0, fontSize: 11.5 }}>Affichée en haut du site pour tous les visiteurs</p>
            </div>
            <button className={`az-toggle${promoForm.active ? " on" : ""}`} onClick={() => setPromoForm({ ...promoForm, active: !promoForm.active })} type="button" />
          </div>
          <div className="az-field"><label>Titre court</label><input value={promoForm.title} onChange={(e) => setPromoForm({ ...promoForm, title: e.target.value })} placeholder="Ex : Promo weekend" /></div>
          <div className="az-field"><label>Message</label><input value={promoForm.text} onChange={(e) => setPromoForm({ ...promoForm, text: e.target.value })} placeholder="Ex : -15% sur toute la gamme visage jusqu'à dimanche" /></div>
          <button className="az-btn-solid" onClick={() => onSavePromo(promoForm)} type="button">Enregistrer la promotion</button>
          <p className="az-muted-note">Pour une promo sur un produit précis plutôt qu'une bannière générale, utilisez l'onglet « Gérer ».</p>
        </>
      )}
    </div>
  );
}


export default function App() {
  const [dark, setDark] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [query, setQuery] = useState("");
  const [cart, setCart] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [delivery, setDelivery] = useState(null); // "groupage" | "express" | null
  const [wishOpen, setWishOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [customProducts, setCustomProducts] = useState([]);
  const [overrides, setOverrides] = useState({});
  const [promo, setPromo] = useState(null);
  const [promoDismissed, setPromoDismissed] = useState(false);
  const [viewProduct, setViewProduct] = useState(null);

  useEffect(() => { const t = setTimeout(() => setLoaded(true), 1500); return () => clearTimeout(t); }, []);

  useEffect(() => {
    (async () => {
      try {
        const res = await storage.get("admin-products", true);
        if (res && res.value) setCustomProducts(JSON.parse(res.value));
      } catch (e) { /* no custom products yet */ }
      try {
        const res = await storage.get("promo", true);
        if (res && res.value) setPromo(JSON.parse(res.value));
      } catch (e) { /* no promo yet */ }
      try {
        const res = await storage.get("product-overrides", true);
        if (res && res.value) setOverrides(JSON.parse(res.value));
      } catch (e) { /* no overrides yet */ }
    })();
  }, []);

  const allBaseProducts = [...PRODUCTS, ...customProducts];

  // Merge overrides (price / stock / promo / visibility) into the base catalogue
  const allProducts = allBaseProducts
    .map((p) => {
      const o = overrides[p.id];
      if (!o) return p;
      const merged = { ...p, hidden: !!o.hidden, outOfStock: !!o.outOfStock };
      if (o.price !== undefined && o.price !== null) merged.price = o.price;
      if (o.promoActive && o.promoPrice != null) {
        merged.originalPrice = merged.price;
        merged.price = o.promoPrice;
        merged.onPromo = true;
      }
      return merged;
    })
    .filter((p) => !p.hidden);

  const addCustomProduct = async (p) => {
    const updated = [...customProducts, p];
    setCustomProducts(updated);
    try { await storage.set("admin-products", JSON.stringify(updated), true); } catch (e) {}
  };
  const deleteCustomProduct = async (id) => {
    const updated = customProducts.filter((p) => p.id !== id);
    setCustomProducts(updated);
    try { await storage.set("admin-products", JSON.stringify(updated), true); } catch (e) {}
    const updatedOverrides = { ...overrides };
    delete updatedOverrides[id];
    setOverrides(updatedOverrides);
    try { await storage.set("product-overrides", JSON.stringify(updatedOverrides), true); } catch (e) {}
  };
  const updateOverride = async (id, patch) => {
    const updated = { ...overrides, [id]: { ...(overrides[id] || {}), ...patch } };
    setOverrides(updated);
    try { await storage.set("product-overrides", JSON.stringify(updated), true); } catch (e) {}
  };
  const savePromo = async (p) => {
    setPromo(p);
    setPromoDismissed(false);
    try { await storage.set("promo", JSON.stringify(p), true); } catch (e) {}
  };

  const addToCart = (p) => setCart((c) => {
    const found = c.find((i) => i.id === p.id);
    if (found) return c.map((i) => (i.id === p.id ? { ...i, qty: i.qty + 1 } : i));
    return [...c, { ...p, qty: 1 }];
  });
  const changeQty = (id, d) => setCart((c) => c.map((i) => i.id === id ? { ...i, qty: Math.max(1, i.qty + d) } : i));
  const removeItem = (id) => setCart((c) => c.filter((i) => i.id !== id));
  const toggleWish = (id) => setWishlist((w) => w.includes(id) ? w.filter((x) => x !== id) : [...w, id]);
  const wishedProducts = allProducts.filter((p) => wishlist.includes(p.id));
  const DELIVERY_OPTIONS = { groupage: { label: "Livraison Groupage", fee: 2000 }, express: { label: "Livraison Express", fee: 5000 } };
  const subtotal = cart.reduce((s, i) => s + (i.price || 0) * i.qty, 0);
  const deliveryFee = delivery ? DELIVERY_OPTIONS[delivery].fee : 0;
  const total = subtotal + deliveryFee;
  const showPromo = promo && promo.active && promo.text && !promoDismissed;

  return (
    <ThemeCtx.Provider value={{ dark, setDark }}>
      <div className={`az-root${dark ? " dark" : ""}`}>
        <style>{CSS}</style>

        <OpeningLoader done={loaded} />
        <LightVeilCursor />
        {showPromo && <PromoBanner promo={promo} onClose={() => setPromoDismissed(true)} />}
        <div style={{ paddingTop: showPromo ? 38 : 0, transition: "padding-top .3s ease" }}>
          <Nav
            cartCount={cart.reduce((s, i) => s + i.qty, 0)}
            wishCount={wishlist.length}
            onCart={() => setCartOpen(true)}
            onWish={() => setWishOpen(true)}
            query={query}
            setQuery={setQuery}
          />
        </div>

        <Hero />
        <About />
        <Shop query={query} products={allProducts} onAdd={addToCart} wishlist={wishlist} onWish={toggleWish} onView={setViewProduct} />
        <Delivery />
        <Reviews />
        <Showcase />
        <FAQ />
        <Newsletter />
        <Footer onAdminClick={() => setAdminOpen(true)} />
        <WhatsAppFloat />

        <QuickView product={viewProduct} onClose={() => setViewProduct(null)} onAdd={(p) => { addToCart(p); setViewProduct(null); }} wished={viewProduct ? wishlist.includes(viewProduct.id) : false} onWish={toggleWish} />


        <Drawer open={cartOpen} onClose={() => setCartOpen(false)} title="Votre panier">
          {cart.length === 0 ? (
            <p className="az-sub" style={{ fontSize: 14 }}>Votre panier est vide.</p>
          ) : (
            <>
              {cart.map((i) => (
                <div key={i.id} className="az-cart-item">
                  <img src={i.img} alt={i.name} />
                  <div style={{ flex: 1 }}>
                    <p className="az-serif" style={{ fontSize: 14, margin: "0 0 4px" }}>{i.name}</p>
                    <p className="az-sub" style={{ fontSize: 12, margin: "0 0 8px" }}>{fmt(i.price)}</p>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <button className="az-qty-btn" onClick={() => changeQty(i.id, -1)} type="button"><Minus size={11} /></button>
                      <span style={{ fontSize: 12, width: 16, textAlign: "center" }}>{i.qty}</span>
                      <button className="az-qty-btn" onClick={() => changeQty(i.id, 1)} type="button"><Plus size={11} /></button>
                      <button style={{ marginLeft: "auto", opacity: .4 }} onClick={() => removeItem(i.id)} type="button"><X size={13} /></button>
                    </div>
                  </div>
                </div>
              ))}
              <div style={{ marginTop: 24, paddingTop: 20, borderTop: "1px solid var(--border)" }}>
                <p className="az-footer-label" style={{ marginBottom: 12 }}>Mode de livraison</p>
                <div className="az-pay-grid">
                  <button
                    className={`az-pay-btn az-delivery-btn${delivery === "groupage" ? " active" : ""}`}
                    type="button"
                    onClick={() => setDelivery("groupage")}
                  >
                    <span className="az-serif" style={{ fontSize: 14 }}>Groupage</span>
                    <span className="az-sub" style={{ fontSize: 11.5 }}>2 000 FCFA</span>
                  </button>
                  <button
                    className={`az-pay-btn az-delivery-btn${delivery === "express" ? " active" : ""}`}
                    type="button"
                    onClick={() => setDelivery("express")}
                  >
                    <span className="az-serif" style={{ fontSize: 14 }}>Express</span>
                    <span className="az-sub" style={{ fontSize: 11.5 }}>5 000 FCFA</span>
                  </button>
                </div>

                <div style={{ marginBottom: 8, display: "flex", justifyContent: "space-between", fontSize: 13, opacity: .7 }}>
                  <span>Sous-total</span><span>{fmt(subtotal)}</span>
                </div>
                {delivery && (
                  <div style={{ marginBottom: 12, display: "flex", justifyContent: "space-between", fontSize: 13, opacity: .7 }}>
                    <span>{DELIVERY_OPTIONS[delivery].label}</span><span>{fmt(deliveryFee)}</span>
                  </div>
                )}
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 20, fontSize: 16, paddingTop: 12, borderTop: "1px solid var(--border)" }}>
                  <span>Total</span><span className="az-rose az-serif">{fmt(total)}</span>
                </div>

                {delivery ? (
                  <PaymentChoice cart={cart} total={total} deliveryLabel={DELIVERY_OPTIONS[delivery].label} />
                ) : (
                  <p className="az-sub" style={{ fontSize: 12.5, textAlign: "center" }}>Choisissez un mode de livraison pour continuer.</p>
                )}
              </div>
            </>
          )}
        </Drawer>

        <Drawer open={wishOpen} onClose={() => setWishOpen(false)} title="Vos favoris">
          {wishedProducts.length === 0 ? (
            <p className="az-sub" style={{ fontSize: 14 }}>Aucun favori pour le moment.</p>
          ) : (
            wishedProducts.map((p) => (
              <div key={p.id} className="az-cart-item" style={{ alignItems: "center" }}>
                <img src={p.img} alt={p.name} />
                <div style={{ flex: 1 }}>
                  <p className="az-serif" style={{ fontSize: 14, margin: "0 0 4px" }}>{p.name}</p>
                  <p className="az-sub" style={{ fontSize: 12, margin: 0 }}>{fmt(p.price)}</p>
                </div>
                <button onClick={() => addToCart(p)} style={{ fontSize: 11, padding: "6px 12px", borderRadius: 999, border: "1px solid var(--border)" }} type="button">Ajouter</button>
              </div>
            ))
          )}
        </Drawer>
        <Drawer open={adminOpen} onClose={() => setAdminOpen(false)} title="Espace admin">
          <AdminPanel
            allBaseProducts={allBaseProducts}
            customProducts={customProducts}
            overrides={overrides}
            onAddProduct={addCustomProduct}
            onDeleteProduct={deleteCustomProduct}
            onUpdateOverride={updateOverride}
            promo={promo}
            onSavePromo={savePromo}
          />
        </Drawer>
      </div>
    </ThemeCtx.Provider>
  );
}
