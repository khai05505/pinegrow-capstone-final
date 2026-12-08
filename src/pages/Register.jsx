import React, { useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Mail, Lock, Loader2, User, Phone, ArrowRight, Sprout, ShoppingBag, ShieldCheck, QrCode, Clock, BadgeCheck, ScanLine, Tag, Eye, EyeOff } from "lucide-react";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import AuthLayout from "@/components/AuthLayout";
import { toast } from "sonner";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle
} from "@/components/ui/alert-dialog";

// ── Translations ────────────────────────────────────────────────────
const T = {
  en: {
    title: 'Create New Account',
    subtitle: 'Smart Traceability for the Modern Farming Community',
    farmer: 'Farmer',
    buyer: 'Buyer',
    fullName: 'Full Name',
    namePlaceholderFarmer: 'Ahmad Ibrahim',
    namePlaceholderBuyer: 'Siti Aminah',
    email: 'Email',
    emailPlaceholderFarmer: 'ahmad@farm.my',
    emailPlaceholderBuyer: 'name@company.com',
    phone: 'Phone Number',
    phonePlaceholder: '+60 12-XXX XXXX',
    farmName: 'Farm Name',
    farmNamePlaceholder: 'Golden Farm Johor',
    companyName: 'Company / Organisation Name',
    companyPlaceholder: 'Business Name Sdn Bhd',
    password: 'Password',
    confirmPassword: 'Confirm Password',
    terms: 'By registering, you agree to our',
    termsLink: 'Terms of Service',
    and: 'and',
    privacyLink: 'Privacy Policy',
    termsEnd: 'regarding pineapple traceability data.',
    createAccount: 'Create Account',
    creating: 'Creating account...',
    haveAccount: 'Already have an account?',
    login: 'Log In',
    passwordMismatch: 'Passwords do not match',
    registerFailed: 'Registration failed',
    selectRole: 'Please select whether you are a Farmer or a Buyer',
    // OTP
    verifyTitle: 'Verify Your Email',
    verifySubtitle: 'Enter the OTP code sent to your email',
    codeSentTo: 'Code sent to',
    verify: 'Verify',
    verifying: 'Verifying...',
    noCode: "Didn't receive a code?",
    resend: 'Resend',
    resendSuccess: 'Code resent to your email',
    resendFailed: 'Failed to resend code',
    invalidOtp: 'Invalid verification code',
    // Trust signals
    dupTitle: 'Email Already Registered',
    dupDesc: 'This email address is already registered to a permanent role. One email can only hold a single role (Farmer or Buyer) — please sign in instead, or register with a different email address.',
    dupClose: 'Use a Different Email',
    dupSignIn: 'Sign In',
    farmerTrust: [
      { icon: ShieldCheck, title: 'Verified Farmer Account', desc: 'One email holds one permanent Farmer role for your farm business' },
      { icon: QrCode, title: 'Batch Traceability', desc: 'Every approved harvest becomes a scannable QR passport' },
      { icon: Clock, title: 'Field Support', desc: 'Technical assistance for farmers in the field and overseas buyers' },
    ],
    buyerTrust: [
      { icon: BadgeCheck, title: 'Verified Supply', desc: 'Direct access to Grade A verified Malaysian pineapple batches' },
      { icon: ScanLine, title: 'Full Traceability', desc: 'Scan any batch to open its public farm-to-fork passport' },
      { icon: Tag, title: 'Transparent Pricing', desc: 'Fixed RM 3.00/kg reference price on every verified batch' },
    ],
  },
};

export default function Register() {
  const t = T.en;

  const [role, setRole] = useState(() => localStorage.getItem('pg_role') || "");
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [farmName, setFarmName] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showOtp, setShowOtp] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [duplicateEmail, setDuplicateEmail] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!role) { setError(t.selectRole); return; }
    if (password !== confirmPassword) { setError(t.passwordMismatch); return; }
    setLoading(true);
    try {
      await base44.auth.register({ email, password, role, full_name: fullName });
      setShowOtp(true);
    } catch (err) {
      const msg = (err?.message || "").toLowerCase();
      const alreadyRegistered =
        msg.includes("already") || msg.includes("exist") ||
        msg.includes("registered") || msg.includes("duplicate");
      if (alreadyRegistered) {
        setDuplicateEmail(email);
      } else {
        setError(err.message || t.registerFailed);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async () => {
    setError("");
    setLoading(true);
    try {
      const result = await base44.auth.verifyOtp({ email, otpCode });
      if (result?.access_token) base44.auth.setToken(result.access_token);
      try {
        await base44.auth.updateMe({
          user_role: role,
          display_name: fullName,
          phone,
          company_name: role === 'farmer' ? farmName : companyName,
        });
      } catch (profileErr) {
        // Account is verified even if the extra profile fields fail to save
      }
      window.location.href = "/";
    } catch (err) {
      setError(err.message || t.invalidOtp);
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setError("");
    try {
      await base44.auth.resendOtp(email);
      toast.success(t.resendSuccess);
    } catch (err) {
      setError(err.message || t.resendFailed);
    }
  };

  if (showOtp) {
    return (
      <AuthLayout title={t.verifyTitle} subtitle={t.verifySubtitle}>
        {error && <div className="mb-4 p-3 rounded-xl bg-destructive/10 text-destructive text-sm">{error}</div>}
        <p className="text-sm text-muted-foreground mb-5">
          {t.codeSentTo} <span className="font-semibold text-foreground">{email}</span>
        </p>
        <div className="flex justify-center mb-6">
          <InputOTP maxLength={6} value={otpCode} onChange={setOtpCode} autoFocus autoComplete="one-time-code">
            <InputOTPGroup>
              {[0,1,2,3,4,5].map(i => <InputOTPSlot key={i} index={i} />)}
            </InputOTPGroup>
          </InputOTP>
        </div>
        <Button className="w-full h-12 rounded-xl font-semibold" onClick={handleVerify} disabled={loading || otpCode.length < 6}>
          {loading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />{t.verifying}</> : t.verify}
        </Button>
        <p className="text-center text-sm text-muted-foreground mt-4">
          {t.noCode}{" "}
          <button onClick={handleResend} className="text-primary font-semibold hover:underline">{t.resend}</button>
        </p>
      </AuthLayout>
    );
  }

  const trustItems = role === 'farmer' ? t.farmerTrust : t.buyerTrust;

  return (
    <AuthLayout
      title={t.title}
      subtitle={t.subtitle}
      footer={<>{t.haveAccount}{" "}<Link to="/login" className="text-primary font-semibold hover:underline">{t.login}</Link></>}
    >
      {/* Role tabs */}
      <div className="flex bg-muted rounded-xl p-1 mb-5 gap-1">
        {[
          { key: 'farmer', icon: <Sprout className="w-4 h-4" />, label: t.farmer },
          { key: 'buyer', icon: <ShoppingBag className="w-4 h-4" />, label: t.buyer },
        ].map(r => (
          <button
            key={r.key}
            type="button"
            onClick={() => setRole(r.key)}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition-all ${role === r.key ? 'bg-white shadow text-primary' : 'text-muted-foreground'}`}
          >
            {r.icon} {r.label}
          </button>
        ))}
      </div>

      {error && (
        <div className="mb-4 p-3 rounded-xl bg-destructive/10 text-destructive text-sm border border-destructive/20">{error}</div>
      )}

      <AlertDialog open={!!duplicateEmail} onOpenChange={(open) => !open && setDuplicateEmail(null)}>
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle>{t.dupTitle}</AlertDialogTitle>
            <AlertDialogDescription>{t.dupDesc}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-xl">{t.dupClose}</AlertDialogCancel>
            <AlertDialogAction
              className="rounded-xl"
              onClick={() => { setDuplicateEmail(null); window.location.href = "/login"; }}
            >
              {t.dupSignIn}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div className="space-y-1.5">
          <Label className="text-sm font-medium">{t.fullName}</Label>
          <div className="relative">
            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input placeholder={role === 'farmer' ? t.namePlaceholderFarmer : t.namePlaceholderBuyer} value={fullName} onChange={e => setFullName(e.target.value)} className="pl-10 h-11 rounded-xl" required />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label className="text-sm font-medium">{t.email}</Label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input type="email" placeholder={role === 'farmer' ? t.emailPlaceholderFarmer : t.emailPlaceholderBuyer} value={email} onChange={e => setEmail(e.target.value)} className="pl-10 h-11 rounded-xl" required />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label className="text-sm font-medium">{t.phone}</Label>
          <div className="relative">
            <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input type="tel" placeholder={t.phonePlaceholder} value={phone} onChange={e => setPhone(e.target.value)} className="pl-10 h-11 rounded-xl" />
          </div>
        </div>

        {role === 'farmer' && (
          <div className="space-y-1.5">
            <Label className="text-sm font-medium">{t.farmName}</Label>
            <Input placeholder={t.farmNamePlaceholder} value={farmName} onChange={e => setFarmName(e.target.value)} className="h-11 rounded-xl" />
          </div>
        )}

        {role === 'buyer' && (
          <div className="space-y-1.5">
            <Label className="text-sm font-medium">{t.companyName}</Label>
            <Input placeholder={t.companyPlaceholder} value={companyName} onChange={e => setCompanyName(e.target.value)} className="h-11 rounded-xl" />
          </div>
        )}

        <div className="space-y-1.5">
          <Label className="text-sm font-medium">{t.password}</Label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input type={showPassword ? "text" : "password"} placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} className="pl-10 pr-11 h-11 rounded-xl" required />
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

        <div className="space-y-1.5">
          <Label className="text-sm font-medium">{t.confirmPassword}</Label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input type={showConfirmPassword ? "text" : "password"} placeholder="••••••••" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} className="pl-10 pr-11 h-11 rounded-xl" required />
            <button
              type="button"
              onClick={() => setShowConfirmPassword((prev) => !prev)}
              aria-label={showConfirmPassword ? "Hide password" : "Show password"}
              className="absolute right-1.5 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center rounded-lg text-muted-foreground hover:text-foreground"
            >
              {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <p className="text-[11px] text-muted-foreground">
          {t.terms}{' '}<span className="text-primary font-medium">{t.termsLink}</span>{' '}{t.and}{' '}<span className="text-primary font-medium">{t.privacyLink}</span>{' '}{t.termsEnd}
        </p>

        <Button type="submit" className="w-full h-12 rounded-xl font-semibold text-base" disabled={loading || !role}>
          {loading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />{t.creating}</> : <><span>{t.createAccount}</span><ArrowRight className="w-4 h-4 ml-1" /></>}
        </Button>
      </form>

      <div className="mt-6 space-y-2.5 border-t border-border/50 pt-5">
        {trustItems.map(f => (
          <div key={f.title} className="flex items-start gap-3 p-3 rounded-xl bg-muted/40">
            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
              <f.icon className="w-4 h-4 text-primary" />
            </div>
            <div>
              <p className="text-xs font-semibold">{f.title}</p>
              <p className="text-[11px] text-muted-foreground">{f.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </AuthLayout>
  );
}