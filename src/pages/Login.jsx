import React, { useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Mail, Lock, Loader2, ArrowRight, ShieldCheck, Sprout, QrCode, Eye, EyeOff } from "lucide-react";
import AuthLayout from "@/components/AuthLayout";
import { t, getLang } from "@/lib/lang";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle
} from "@/components/ui/alert-dialog";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [noAccount, setNoAccount] = useState(null);

  const copy = {
    title: 'No Account Found',
    desc: 'There is no registered account for this email. Each email holds one permanent role (Farmer or Buyer) — please sign up to create your account.',
    cancel: 'Try Again',
    action: 'Sign Up',
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await base44.auth.loginViaEmailPassword(email, password);
      window.location.href = "/";
    } catch (err) {
      const msg = (err?.message || "").toLowerCase();
      const missingAccount =
        msg.includes("not found") || msg.includes("no user") ||
        msg.includes("does not exist") || msg.includes("unregistered") ||
        msg.includes("not registered") || msg.includes("no account");
      if (missingAccount) {
        setNoAccount(email);
      } else {
        setError(err.message || t('login.error'));
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title={t('login.title')}
      subtitle={t('auth.subtitle')}
      footer={
        <>
          {t('login.noAccount')}{" "}
          <Link to="/register" className="text-primary font-semibold hover:underline">
            {t('login.register')}
          </Link>
        </>
      }
    >
      {error && (
        <div className="mb-4 p-3 rounded-xl bg-destructive/10 text-destructive text-sm border border-destructive/20">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="email" className="text-sm font-medium">{t('login.email')}</Label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              id="email"
              type="email"
              autoComplete="email"
              autoFocus
              placeholder={t('login.emailPlaceholder')}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="pl-10 h-12 rounded-xl"
              required
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <Label htmlFor="password" className="text-sm font-medium">{t('login.password')}</Label>
            <Link to="/forgot-password" className="text-xs text-primary hover:underline font-medium">
              {t('login.forgotPassword')}
            </Link>
          </div>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="pl-10 pr-11 h-12 rounded-xl"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-1.5 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center rounded-lg text-muted-foreground hover:text-foreground"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>
        <Button type="submit" className="w-full h-12 rounded-xl font-semibold text-base" disabled={loading}>
          {loading ? (
            <><Loader2 className="w-4 h-4 mr-2 animate-spin" />{t('login.loading')}</>
          ) : (
            <><span>{t('login.submit')}</span><ArrowRight className="w-4 h-4 ml-1" /></>
          )}
        </Button>
      </form>

      <AlertDialog open={!!noAccount} onOpenChange={(open) => !open && setNoAccount(null)}>
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle>{copy.title}</AlertDialogTitle>
            <AlertDialogDescription>{copy.desc}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-xl">{copy.cancel}</AlertDialogCancel>
            <AlertDialogAction
              className="rounded-xl"
              onClick={() => { window.location.href = "/register"; }}
            >
              {copy.action}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <div className="mt-7 space-y-2.5 border-t border-border/50 pt-6">
        {[
          { icon: ShieldCheck, title: 'Automated Quality Gate', desc: 'Brix and weight verification on every harvest — only Grade A enters the catalog.' },
          { icon: Sprout, title: 'Built for Farmers', desc: 'Multi-farm management, batch records and virtual farm tours in one place.' },
          { icon: QrCode, title: 'Traceable for Buyers', desc: 'Scan any batch QR to open its public farm-to-fork traceability passport.' },
        ].map(f => (
          <div key={f.title} className="flex items-start gap-3 p-3 rounded-xl bg-muted/40">
            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
              <f.icon className="w-4 h-4 text-primary" />
            </div>
            <div>
              <p className="text-xs font-semibold text-foreground">{f.title}</p>
              <p className="text-[11px] text-muted-foreground mt-0.5">{f.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </AuthLayout>
  );
}