import React from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

export default function AuthLayout({ title, subtitle, footer, children }) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#f2f7f3] via-white to-white flex flex-col">
      {/* Formal brand header */}
      <header className="border-b border-border/60 bg-white/85 backdrop-blur-xl">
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

          <Link
            to="/landing"
            className="h-11 px-2 inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-primary transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Home
          </Link>
        </div>
      </header>

      <main className="flex-1 w-full max-w-md mx-auto px-4 py-8 sm:py-12">
        <div className="text-center mb-6">
          {title && (
            <h1 className="text-2xl font-display font-bold text-foreground tracking-tight">{title}</h1>
          )}
          <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed">
            {subtitle || "Smart Traceability for the Modern Farming Community"}
          </p>
        </div>

        <div className="bg-white rounded-3xl border border-border/60 shadow-premium p-6 sm:p-7">
          {children}
        </div>

        {footer && <div className="text-center text-sm text-muted-foreground mt-5">{footer}</div>}
      </main>

      <p className="text-center text-[11px] text-muted-foreground pb-6">
        PineGrow AgriTech · Farm-to-fork traceability
      </p>
    </div>
  );
}