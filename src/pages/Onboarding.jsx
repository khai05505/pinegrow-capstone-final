import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { base44 } from '@/api/base44Client';
import { Sprout, ShoppingBag, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { t } from '@/lib/lang';

export default function Onboarding() {
  const savedRole = localStorage.getItem('pg_role') || '';
  const [step, setStep] = useState(savedRole ? 2 : 1);
  const [role, setRole] = useState(savedRole);
  const [phone, setPhone] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [saving, setSaving] = useState(false);

  const handleFinish = async () => {
    setSaving(true);
    await base44.auth.updateMe({ phone, company_name: companyName, onboarded: true, user_role: role });
    window.location.href = '/';
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 gradient-green-light">
      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 mb-3">
            <div className="w-10 h-10 rounded-xl gradient-green flex items-center justify-center">
              <Sprout className="w-5 h-5 text-white" />
            </div>
            <span className="text-2xl font-display font-bold text-gradient">PineGrow</span>
          </div>
          <p className="text-muted-foreground text-sm">{t('onboarding.subtitle')}</p>
        </div>

        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
              <Card className="p-6 rounded-2xl glass-card">
                <h2 className="text-lg font-heading font-semibold mb-1">{t('onboarding.step1title')}</h2>
                <p className="text-sm text-muted-foreground mb-6">{t('onboarding.step1desc')}</p>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => { setRole('farmer'); localStorage.setItem('pg_role', 'farmer'); setStep(2); }}
                    className={`p-5 rounded-xl border-2 transition-all text-left hover:shadow-md ${role === 'farmer' ? 'border-primary bg-accent' : 'border-border hover:border-primary/40'}`}
                  >
                    <div className="w-12 h-12 rounded-xl gradient-green flex items-center justify-center mb-3">
                      <Sprout className="w-6 h-6 text-white" />
                    </div>
                    <p className="font-semibold text-sm">{t('onboarding.farmer')}</p>
                    <p className="text-xs text-muted-foreground mt-1">{t('onboarding.farmerDesc')}</p>
                  </button>
                  <button
                    onClick={() => { setRole('buyer'); localStorage.setItem('pg_role', 'buyer'); setStep(2); }}
                    className={`p-5 rounded-xl border-2 transition-all text-left hover:shadow-md ${role === 'buyer' ? 'border-primary bg-accent' : 'border-border hover:border-primary/40'}`}
                  >
                    <div className="w-12 h-12 rounded-xl bg-amber-500 flex items-center justify-center mb-3">
                      <ShoppingBag className="w-6 h-6 text-white" />
                    </div>
                    <p className="font-semibold text-sm">{t('onboarding.buyer')}</p>
                    <p className="text-xs text-muted-foreground mt-1">{t('onboarding.buyerDesc')}</p>
                  </button>
                </div>
              </Card>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
              <Card className="p-6 rounded-2xl glass-card">
                <h2 className="text-lg font-heading font-semibold mb-1">{t('onboarding.step2title')}</h2>
                <p className="text-sm text-muted-foreground mb-6">{t('onboarding.step2desc')}</p>
                <div className="space-y-4">
                  <div>
                    <Label className="text-sm font-medium">{t('onboarding.phone')}</Label>
                    <Input
                      placeholder={t('onboarding.phonePlaceholder')}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="mt-1.5 rounded-xl h-11"
                    />
                  </div>
                  <div>
                    <Label className="text-sm font-medium">
                      {role === 'farmer' ? t('onboarding.farmName') : t('onboarding.companyName')}
                    </Label>
                    <Input
                      placeholder={role === 'farmer' ? t('onboarding.farmPlaceholder') : t('onboarding.companyPlaceholder')}
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      className="mt-1.5 rounded-xl h-11"
                    />
                  </div>
                  <Button onClick={handleFinish} disabled={saving} className="w-full h-11 rounded-xl gradient-green text-white border-0 font-semibold">
                    {saving ? t('onboarding.setting') : t('onboarding.getStarted')}
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex justify-center mt-6 gap-2">
          {[1, 2].map((s) => (
            <div key={s} className={`h-1.5 rounded-full transition-all ${s === step ? 'w-8 bg-primary' : 'w-3 bg-border'}`} />
          ))}
        </div>
      </motion.div>
    </div>
  );
}