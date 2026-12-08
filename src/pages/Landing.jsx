import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight, ShieldCheck, Layers, QrCode, Sprout, ShoppingBag,
  BadgeCheck, Droplets, Weight, MapPin
} from 'lucide-react';

const MISSION =
  'Empowering pineapple farmers with automated Quality Gate verification, multi-farm management, and transparent farm-to-fork QR traceability for buyers.';

const FEATURES = [
  {
    icon: ShieldCheck,
    title: 'Automated Quality Gate',
    body: 'Brix and weight rules verify every harvest instantly — Grade A approved or rejected, with no manual paperwork.',
  },
  {
    icon: Layers,
    title: 'Multi-Farm Management',
    body: 'Register each farm with its own photo, then manage plots, batches and virtual tours from a single dashboard.',
  },
  {
    icon: QrCode,
    title: 'Farm-to-Fork Traceability',
    body: 'Every approved batch receives a scannable QR passport that buyers can verify in seconds — no login required.',
  },
];

const ROLES = [
  {
    icon: Sprout,
    title: 'For Farmers',
    points: ['Record harvests and plots per farm', 'Instant Grade A quality gate', 'Share batch QR passports with buyers'],
  },
  {
    icon: ShoppingBag,
    title: 'For Buyers',
    points: ['Browse verified Grade A batches', 'Scan any passport for full origin detail', 'Explore partner farms and virtual tours'],
  },
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#f2f7f3] via-white to-white">
      {/* ── Header ─────────────────────────────────────────────── */}
      <header className="sticky top-0 z-40 bg-white/85 backdrop-blur-xl border-b border-border/60">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <Link to="/landing" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl gradient-pine flex items-center justify-center shadow-glow-green">
              <span className="text-white text-sm font-bold">P</span>
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-base font-display font-bold tracking-tight">PineGrow</span>
              <span className="text-[10px] font-semibold text-primary/70 bg-primary/10 px-1.5 py-0.5 rounded-md">
                AgriTech
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-2">
            <Link
              to="/login"
              className="h-11 px-4 inline-flex items-center rounded-xl text-sm font-semibold text-foreground hover:bg-secondary transition-colors"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="h-11 px-4 inline-flex items-center rounded-xl text-sm font-semibold gradient-green text-white shadow-sm hover:opacity-95 transition-opacity"
            >
              Create Account
            </Link>
          </div>
        </div>
      </header>

      <main>
        {/* ── Hero ─────────────────────────────────────────────── */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-10 pb-12 md:pt-16 md:pb-16">
          <div className="grid gap-10 md:grid-cols-2 md:items-center">
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
              <p className="text-[11px] font-bold tracking-[0.16em] uppercase text-primary">
                Pineapple Traceability Platform
              </p>
              <h1 className="mt-3 text-3xl sm:text-4xl md:text-[2.75rem] font-display font-bold leading-[1.12] text-foreground">
                Smart Traceability for the Modern Farming Community
              </h1>
              <p className="mt-4 text-sm sm:text-base text-muted-foreground leading-relaxed max-w-xl">
                {MISSION}
              </p>

              <div className="mt-7 flex flex-col sm:flex-row gap-3">
                <Link
                  to="/register"
                  className="h-12 px-6 inline-flex items-center justify-center gap-2 rounded-xl text-sm font-semibold gradient-green text-white shadow-glow-green"
                >
                  Create Account <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/login"
                  className="h-12 px-6 inline-flex items-center justify-center gap-2 rounded-xl text-sm font-semibold bg-white border border-border text-foreground hover:bg-secondary transition-colors"
                >
                  Sign In
                </Link>
              </div>

              <p className="mt-5 text-[11px] text-muted-foreground leading-relaxed max-w-md">
                One email holds one permanent role — Farmer or Buyer. Choose the right one when you create your account.
              </p>
            </motion.div>

            {/* Passport preview */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.08 }}
              className="mx-auto w-full max-w-sm"
            >
              <div className="bg-white rounded-3xl border border-border/60 shadow-premium overflow-hidden">
                <div className="gradient-pine px-5 py-5 text-center">
                  <div className="w-11 h-11 mx-auto rounded-2xl bg-white/15 flex items-center justify-center">
                    <BadgeCheck className="w-5 h-5 text-white" />
                  </div>
                  <p className="text-white font-display font-bold text-base mt-2.5">
                    Pineapple Traceability Passport
                  </p>
                  <span className="inline-flex items-center gap-1 mt-2.5 bg-emerald-500/95 text-white text-[10px] font-bold px-3 py-1 rounded-full">
                    <BadgeCheck className="w-3 h-3" /> Grade A (Verified)
                  </span>
                </div>

                <div className="px-5 py-4">
                  <p className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground font-semibold text-center">
                    Batch Code
                  </p>
                  <p className="font-mono text-sm font-bold text-center mt-1 break-all">PG-MD2-261020-A12-001</p>

                  <div className="grid grid-cols-2 gap-2 mt-4">
                    {[
                      { icon: MapPin, label: 'Origin', value: 'Farm • Plot A12' },
                      { icon: Droplets, label: 'Brix', value: '14.2 °Brix' },
                      { icon: Weight, label: 'Weight', value: '2.10 kg' },
                      { icon: ShieldCheck, label: 'Price', value: 'RM 3.00 / kg' },
                    ].map((f) => (
                      <div key={f.label} className="rounded-xl bg-muted/50 px-2.5 py-2">
                        <p className="text-[9px] uppercase tracking-wide text-muted-foreground font-semibold flex items-center gap-1">
                          <f.icon className="w-2.5 h-2.5" /> {f.label}
                        </p>
                        <p className="text-[11px] font-semibold text-foreground truncate mt-0.5">{f.value}</p>
                      </div>
                    ))}
                  </div>

                  <div className="mt-4 rounded-xl border border-dashed border-border/70 py-2.5 text-center">
                    <QrCode className="w-6 h-6 mx-auto text-primary/70" />
                    <p className="text-[9px] text-muted-foreground mt-1">Scan to verify — public, no login</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* ── Features ─────────────────────────────────────────── */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-12 md:pb-16">
          <div className="grid gap-3 sm:gap-4 md:grid-cols-3">
            {FEATURES.map((f) => (
              <div key={f.title} className="bg-white rounded-2xl border border-border/60 shadow-premium p-5">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                  <f.icon className="w-5 h-5 text-primary" />
                </div>
                <h3 className="font-display font-bold text-sm mt-3.5">{f.title}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed mt-1.5">{f.body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ── Roles ────────────────────────────────────────────── */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-14 md:pb-20">
          <div className="grid gap-3 sm:gap-4 md:grid-cols-2">
            {ROLES.map((r) => (
              <div key={r.title} className="bg-white rounded-2xl border border-border/60 shadow-premium p-5">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl gradient-green flex items-center justify-center">
                    <r.icon className="w-4 h-4 text-white" />
                  </div>
                  <h3 className="font-display font-bold text-sm">{r.title}</h3>
                </div>
                <ul className="mt-3.5 space-y-2">
                  {r.points.map((p) => (
                    <li key={p} className="flex items-start gap-2 text-xs text-muted-foreground">
                      <BadgeCheck className="w-3.5 h-3.5 text-primary flex-shrink-0 mt-0.5" />
                      <span>{p}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-border/60 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-[11px] text-muted-foreground text-center sm:text-left">
            PineGrow AgriTech · Supporting Malaysia's pineapple farming community
          </p>
          <div className="flex items-center gap-3">
            <Link to="/login" className="text-xs font-semibold text-primary h-11 inline-flex items-center px-2">
              Sign In
            </Link>
            <Link to="/register" className="text-xs font-semibold text-primary h-11 inline-flex items-center px-2">
              Create Account
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}