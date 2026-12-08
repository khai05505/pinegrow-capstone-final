import React, { useState } from 'react';
import { useAuth } from '@/lib/AuthContext';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
  User, Mail, Phone, Building2, LogOut, Save, Sprout,
  MapPin, ChevronRight, ScanLine, Package, Leaf, ShieldCheck
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { toast } from 'sonner';

export default function Profile() {
  const { user } = useAuth();
  const effectiveRole = user?.user_role || (user?.role === 'admin' ? 'farmer' : user?.role);
  const isFarmer = effectiveRole === 'farmer';

  const [phone, setPhone] = useState(user?.phone || '');
  const [companyName, setCompanyName] = useState(user?.company_name || '');
  const [displayName, setDisplayName] = useState(user?.display_name || '');
  const [location, setLocation] = useState(user?.location || '');
  const [saving, setSaving] = useState(false);
  const [editingInfo, setEditingInfo] = useState(false);

  const { data: harvestRaw } = useQuery({
    queryKey: ['harvests', user?.id],
    queryFn: () => base44.entities.Harvest.filter({ farmer_id: user?.id }, { sort: '-created_date', limit: 200 }),
    enabled: !!user?.id && isFarmer,
  });
  const harvests = Array.isArray(harvestRaw) ? harvestRaw : (harvestRaw?.items ?? []);
  const approved = harvests.filter(h => h.status === 'Approved');
  const plots = [...new Set(harvests.map(h => h.plot_number).filter(Boolean))];
  const totalYield = approved.reduce((sum, h) => sum + (h.weight_kg || 0), 0);

  const { data: scanRaw } = useQuery({
    queryKey: ['scan-history', user?.id],
    queryFn: () => base44.entities.ScanHistory.filter({ user_id: user?.id }, { sort: '-created_date', limit: 100 }),
    enabled: !!user?.id && !isFarmer,
  });
  const scans = Array.isArray(scanRaw) ? scanRaw : (scanRaw?.items ?? []);
  const verifiedScans = scans.filter(s => s.verified).length;

  const handleSave = async () => {
    setSaving(true);
    await base44.auth.updateMe({ phone, company_name: companyName, display_name: displayName, location });
    toast.success('Profile updated');
    setSaving(false);
    setEditingInfo(false);
    setTimeout(() => window.location.reload(), 500);
  };

  const handleLogout = () => base44.auth.logout('/login');

  const profileName = user?.display_name || user?.full_name || 'User';
  const profileLocation = user?.location || user?.company_name || 'Malaysia';

  const farmerLinks = [
    { icon: Leaf, label: 'Harvest Entry', path: '/farmer/harvest?subtab=entry' },
    { icon: Package, label: 'My Batches', path: '/farmer/batches' },
  ];

  return (
    <div className="space-y-4 pb-6 max-w-2xl mx-auto">

      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
        <Card className="p-5 rounded-2xl glass-card text-center">
          <div className="w-20 h-20 mx-auto rounded-full gradient-green flex items-center justify-center mb-3 shadow-lg">
            <User className="w-9 h-9 text-white" />
          </div>
          <h2 className="font-display font-bold text-lg">{profileName}</h2>

          {isFarmer ? (
            <>
              <p className="text-xs text-primary font-semibold mt-1 flex items-center justify-center gap-1">
                <Sprout className="w-3 h-3" /> Farmer Account
              </p>
              <p className="text-xs text-muted-foreground flex items-center justify-center gap-1 mt-1">
                <MapPin className="w-3 h-3" />{profileLocation}
              </p>
              <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-border/40">
                <div className="text-center">
                  <p className="font-display font-bold text-primary text-base">{plots.length}</p>
                  <p className="text-[10px] text-muted-foreground">Plots</p>
                </div>
                <div className="text-center border-x border-border/30">
                  <p className="font-display font-bold text-emerald-600 text-base">{approved.length}</p>
                  <p className="text-[10px] text-muted-foreground">Grade A Batches</p>
                </div>
                <div className="text-center">
                  <p className="font-display font-bold text-purple-600 text-base">
                    {totalYield.toLocaleString('en-MY', { maximumFractionDigits: 1 })} kg
                  </p>
                  <p className="text-[10px] text-muted-foreground">Total Yield</p>
                </div>
              </div>
            </>
          ) : (
            <>
              <p className="text-xs text-primary font-semibold mt-1 flex items-center justify-center gap-1">
                <ShieldCheck className="w-3 h-3" /> Buyer Account
              </p>
              <p className="text-xs text-muted-foreground flex items-center justify-center gap-1 mt-1">
                <MapPin className="w-3 h-3" />{profileLocation}
              </p>
              <div className="grid grid-cols-2 gap-2 mt-4 pt-4 border-t border-border/40">
                <div className="text-center">
                  <p className="font-display font-bold text-primary text-base">{scans.length}</p>
                  <p className="text-[10px] text-muted-foreground">QR Scans</p>
                </div>
                <div className="text-center border-l border-border/30">
                  <p className="font-display font-bold text-emerald-600 text-base">{verifiedScans}</p>
                  <p className="text-[10px] text-muted-foreground">Verified Scans</p>
                </div>
              </div>
            </>
          )}
          <p className="text-[10px] text-muted-foreground mt-3">
            This account is permanently registered as a {isFarmer ? 'Farmer' : 'Buyer'}. A different role needs a different email address.
          </p>
        </Card>
      </motion.div>

      {isFarmer && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
          <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2 px-1">My Farm</h3>
          <Card className="rounded-2xl glass-card overflow-hidden divide-y divide-border/40">
            {farmerLinks.map((item) => (
              <Link key={item.label} to={item.path}>
                <div className="flex items-center gap-3 p-3.5 hover:bg-muted/30 transition-colors">
                  <div className="w-8 h-8 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <item.icon className="w-4 h-4 text-primary" />
                  </div>
                  <p className="text-sm font-medium flex-1">{item.label}</p>
                  <ChevronRight className="w-4 h-4 text-muted-foreground" />
                </div>
              </Link>
            ))}
          </Card>
        </motion.div>
      )}

      {!isFarmer && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
          <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2 px-1">Traceability</h3>
          <Card className="rounded-2xl glass-card overflow-hidden divide-y divide-border/40">
            <Link to="/scan">
              <div className="flex items-center gap-3 p-3.5 hover:bg-muted/30 transition-colors">
                <div className="w-8 h-8 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <ScanLine className="w-4 h-4 text-primary" />
                </div>
                <p className="text-sm font-medium flex-1">Scan a Batch QR</p>
                <ChevronRight className="w-4 h-4 text-muted-foreground" />
              </div>
            </Link>
            <Link to="/buyer/catalog">
              <div className="flex items-center gap-3 p-3.5 hover:bg-muted/30 transition-colors">
                <div className="w-8 h-8 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Package className="w-4 h-4 text-primary" />
                </div>
                <p className="text-sm font-medium flex-1">Grade A Catalog</p>
                <ChevronRight className="w-4 h-4 text-muted-foreground" />
              </div>
            </Link>
          </Card>
        </motion.div>
      )}

      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
        <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2 px-1">Account Settings</h3>
        <Card className="rounded-2xl glass-card overflow-hidden">
          <button
            className="w-full flex items-center gap-3 p-3.5 hover:bg-muted/30 transition-colors text-left"
            onClick={() => setEditingInfo(!editingInfo)}
          >
            <div className="w-8 h-8 rounded-xl bg-muted flex items-center justify-center flex-shrink-0">
              <User className="w-4 h-4 text-muted-foreground" />
            </div>
            <p className="text-sm font-medium flex-1">Personal Information</p>
            {user?.role === 'admin' && (
              <Badge className="text-[10px] bg-green-100 text-green-700 border-0">Admin</Badge>
            )}
            <ChevronRight className="w-4 h-4 text-muted-foreground" />
          </button>
        </Card>
      </motion.div>

      {editingInfo && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="p-4 rounded-2xl glass-card space-y-3.5">
            <div className="flex items-center justify-between mb-1">
              <p className="text-sm font-semibold">Edit Personal Info</p>
              <button onClick={() => setEditingInfo(false)} className="text-xs text-muted-foreground">Cancel</button>
            </div>
            <div>
              <Label className="text-xs text-muted-foreground flex items-center gap-1.5 mb-1"><User className="w-3 h-3" />Display Name</Label>
              <Input value={displayName} onChange={e => setDisplayName(e.target.value)} placeholder={user?.full_name || 'Your name'} className="rounded-xl h-11 text-sm" />
            </div>
            <div>
              <Label className="text-xs text-muted-foreground flex items-center gap-1.5 mb-1"><Mail className="w-3 h-3" />Email</Label>
              <Input value={user?.email || ''} disabled className="rounded-xl h-11 bg-muted text-sm" />
            </div>
            <div>
              <Label className="text-xs text-muted-foreground flex items-center gap-1.5 mb-1"><Phone className="w-3 h-3" />Phone Number</Label>
              <Input value={phone} onChange={e => setPhone(e.target.value)} placeholder="+60 12-XXX XXXX" className="rounded-xl h-11 text-sm" />
            </div>
            <div>
              <Label className="text-xs text-muted-foreground flex items-center gap-1.5 mb-1">
                <Building2 className="w-3 h-3" />{isFarmer ? 'Farm Name' : 'Company Name'}
              </Label>
              <Input value={companyName} onChange={e => setCompanyName(e.target.value)} placeholder={isFarmer ? 'Barkath Pineapple Farm' : 'Business Name Sdn Bhd'} className="rounded-xl h-11 text-sm" />
            </div>
            <div>
              <Label className="text-xs text-muted-foreground flex items-center gap-1.5 mb-1"><MapPin className="w-3 h-3" />Location</Label>
              <Input value={location} onChange={e => setLocation(e.target.value)} placeholder="e.g. Kubang Pasu, Kedah" className="rounded-xl h-11 text-sm" />
            </div>
            <Button onClick={handleSave} disabled={saving} className="w-full h-11 rounded-xl font-semibold">
              <Save className="w-4 h-4 mr-2" />
              {saving ? 'Saving...' : 'Save Changes'}
            </Button>
          </Card>
        </motion.div>
      )}

      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
        <Button
          variant="outline"
          onClick={handleLogout}
          className="w-full h-12 rounded-xl text-destructive hover:bg-destructive/5 border-destructive/20 font-semibold"
        >
          <LogOut className="w-4 h-4 mr-2" /> Sign Out
        </Button>
      </motion.div>
    </div>
  );
}