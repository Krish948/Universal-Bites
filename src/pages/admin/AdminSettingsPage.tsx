import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { useApp, ThemePreset } from '@/context/AppContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Settings, CreditCard, Banknote, Timer, Users, RotateCcw, Wallet, Moon, Sun } from 'lucide-react';

const themeOptions: Array<{ value: ThemePreset; label: string }> = [
  { value: 'classic', label: 'Classic Warm' },
  { value: 'ocean', label: 'Ocean Blue' },
  { value: 'forest', label: 'Forest Fresh' },
  { value: 'sunset', label: 'Sunset Coral' },
];

const themePreviewMap: Record<ThemePreset, { chips: string[] }> = {
  classic: { chips: ['#ef4444', '#f97316', '#facc15'] },
  ocean: { chips: ['#0ea5e9', '#06b6d4', '#14b8a6'] },
  forest: { chips: ['#2f855a', '#65a30d', '#ca8a04'] },
  sunset: { chips: ['#f97316', '#f59e0b', '#db2777'] },
};

const AdminSettingsPage = () => {
  const {
    onlinePaymentEnabled,
    setOnlinePaymentEnabled,
    offlinePaymentEnabled,
    setOfflinePaymentEnabled,
    walletPaymentEnabled,
    setWalletPaymentEnabled,
    autoStageEnabled,
    setAutoStageEnabled,
    isDark,
    toggleTheme,
    themePreset,
    setThemePreset,
    stageDurations,
    setStageDurations,
    currentOccupancy,
    setCurrentOccupancy,
    canteenCapacity,
    setCanteenCapacity,
    registeredUsers,
    customOffers,
    addCustomOffer,
    toggleCustomOffer,
    removeCustomOffer,
  } = useApp();
  const [offerForm, setOfferForm] = useState({
    code: '',
    discountType: 'percent' as 'percent' | 'flat',
    discountValue: 10,
    minOrder: 100,
  });

  const userStats = useMemo(() => {
    const total = registeredUsers.length;
    const approved = registeredUsers.filter(u => u.approvalStatus === 'approved').length;
    const pending = registeredUsers.filter(u => u.approvalStatus === 'pending').length;
    const rejected = registeredUsers.filter(u => u.approvalStatus === 'rejected').length;
    const admins = registeredUsers.filter(u => u.role === 'admin').length;
    const students = registeredUsers.filter(u => u.role === 'student').length;

    return { total, approved, pending, rejected, admins, students };
  }, [registeredUsers]);

  const updateStageDuration = (stage: keyof typeof stageDurations, value: number) => {
    setStageDurations(prev => ({ ...prev, [stage]: value }));
  };

  const resetKitchenDefaults = () => {
    setAutoStageEnabled(true);
    setStageDurations({ preparing: 1, cooking: 1, packing: 1 });
  };

  const submitOffer = () => {
    if (!offerForm.code.trim()) return;
    addCustomOffer({
      code: offerForm.code.trim().toUpperCase(),
      discountType: offerForm.discountType,
      discountValue: Number(offerForm.discountValue),
      minOrder: Number(offerForm.minOrder),
      active: true,
    });
    setOfferForm({ code: '', discountType: 'percent', discountValue: 10, minOrder: 100 });
  };

  return (
    <div className="container py-6 px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <h1 className="font-display text-2xl text-gradient mb-2">Admin Settings Panel</h1>
        <p className="text-sm text-muted-foreground">Manage operations, automation, and user-level overview from one place.</p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
        <Card className="border-2 border-secondary/20">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Settings className="w-5 h-5 text-secondary" /> Payment & Checkout
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-3 rounded-xl bg-muted">
              <div className="flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-primary" />
                <div>
                  <p className="text-sm font-semibold">Online Payment</p>
                  <p className="text-xs text-muted-foreground">UPI, cards, and net banking</p>
                </div>
              </div>
              <Switch checked={onlinePaymentEnabled} onCheckedChange={setOnlinePaymentEnabled} />
            </div>
            <div className="flex items-center justify-between p-3 rounded-xl bg-muted">
              <div className="flex items-center gap-2">
                <Banknote className="w-5 h-5 text-canteen-green" />
                <div>
                  <p className="text-sm font-semibold">Cash Payment</p>
                  <p className="text-xs text-muted-foreground">Counter cash collection</p>
                </div>
              </div>
              <Switch checked={offlinePaymentEnabled} onCheckedChange={setOfflinePaymentEnabled} />
            </div>
            <div className="flex items-center justify-between p-3 rounded-xl bg-muted">
              <div className="flex items-center gap-2">
                <Wallet className="w-5 h-5 text-secondary" />
                <div>
                  <p className="text-sm font-semibold">Wallet Payment</p>
                  <p className="text-xs text-muted-foreground">Use student wallet balance</p>
                </div>
              </div>
              <Switch checked={walletPaymentEnabled} onCheckedChange={setWalletPaymentEnabled} />
            </div>
            {!onlinePaymentEnabled && !offlinePaymentEnabled && !walletPaymentEnabled && (
              <p className="text-destructive text-xs font-semibold">At least one payment mode should stay enabled.</p>
            )}

            <div className="space-y-2 pt-1">
              <Label className="text-xs text-muted-foreground">Theme Mode</Label>
              <Button variant="outline" className="w-full justify-start" onClick={toggleTheme}>
                {isDark ? <Sun className="w-4 h-4 mr-2" /> : <Moon className="w-4 h-4 mr-2" />}
                {isDark ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
              </Button>
            </div>

            <div>
              <Label className="text-xs text-muted-foreground">Theme Style</Label>
              <Select value={themePreset} onValueChange={(value: ThemePreset) => setThemePreset(value)}>
                <SelectTrigger className="mt-2">
                  <SelectValue placeholder="Select theme style" />
                </SelectTrigger>
                <SelectContent>
                  {themeOptions.map(option => (
                    <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <div className="grid grid-cols-2 gap-2 mt-3">
                {themeOptions.map(option => (
                  <button
                    key={option.value}
                    onClick={() => setThemePreset(option.value)}
                    className={`rounded-lg border p-2 text-left transition-all ${
                      themePreset === option.value
                        ? 'border-primary bg-primary/10 shadow-sm'
                        : 'border-border hover:border-primary/40'
                    }`}
                    title={`Apply ${option.label}`}
                  >
                    <p className="text-xs font-semibold mb-2">{option.label}</p>
                    <div className="flex items-center gap-1.5">
                      {themePreviewMap[option.value].chips.map(chip => (
                        <span
                          key={`${option.value}-${chip}`}
                          className="w-4 h-4 rounded-full border border-white/50"
                          style={{ backgroundColor: chip }}
                        />
                      ))}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-2 border-warning/20">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Timer className="w-5 h-5 text-warning" /> Kitchen Workflow Settings
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-3 rounded-xl bg-muted">
              <div>
                <p className="text-sm font-semibold">Auto Stage Progression</p>
                <p className="text-xs text-muted-foreground">Auto move preparing, cooking, packing to ready</p>
              </div>
              <Switch checked={autoStageEnabled} onCheckedChange={setAutoStageEnabled} />
            </div>

            <div>
              <Label className="text-xs text-muted-foreground">Preparing Duration: {stageDurations.preparing} min</Label>
              <Slider value={[stageDurations.preparing]} min={1} max={15} step={1} onValueChange={([v]) => updateStageDuration('preparing', v)} className="mt-2" />
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">Cooking Duration: {stageDurations.cooking} min</Label>
              <Slider value={[stageDurations.cooking]} min={1} max={20} step={1} onValueChange={([v]) => updateStageDuration('cooking', v)} className="mt-2" />
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">Packing Duration: {stageDurations.packing} min</Label>
              <Slider value={[stageDurations.packing]} min={1} max={10} step={1} onValueChange={([v]) => updateStageDuration('packing', v)} className="mt-2" />
            </div>

            <Button variant="outline" className="w-full gap-2" onClick={resetKitchenDefaults}>
              <RotateCcw className="w-4 h-4" /> Reset Kitchen Defaults
            </Button>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="border-2 border-primary/20">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Users className="w-5 h-5 text-primary" /> Space & Capacity Controls
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label className="text-xs text-muted-foreground">Current Occupancy: {currentOccupancy}</Label>
              <Slider value={[currentOccupancy]} min={0} max={canteenCapacity} step={1} onValueChange={([v]) => setCurrentOccupancy(v)} className="mt-2" />
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">Total Capacity: {canteenCapacity}</Label>
              <Slider value={[canteenCapacity]} min={20} max={200} step={5} onValueChange={([v]) => setCanteenCapacity(v)} className="mt-2" />
            </div>
            <div className="flex items-center justify-between rounded-xl bg-muted p-3">
              <span className="text-sm font-semibold">Available Seats</span>
              <span className="font-display text-lg text-canteen-green">{Math.max(0, canteenCapacity - currentOccupancy)}</span>
            </div>
          </CardContent>
        </Card>

        <Card className="border-2 border-primary/20">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Users className="w-5 h-5 text-primary" /> User Metrics Snapshot
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-muted p-3">
              <p className="text-xs text-muted-foreground">Total Users</p>
              <p className="font-display text-xl">{userStats.total}</p>
            </div>
            <div className="rounded-xl bg-muted p-3">
              <p className="text-xs text-muted-foreground">Approved</p>
              <p className="font-display text-xl text-canteen-green">{userStats.approved}</p>
            </div>
            <div className="rounded-xl bg-muted p-3">
              <p className="text-xs text-muted-foreground">Pending</p>
              <p className="font-display text-xl text-secondary">{userStats.pending}</p>
            </div>
            <div className="rounded-xl bg-muted p-3">
              <p className="text-xs text-muted-foreground">Rejected</p>
              <p className="font-display text-xl text-destructive">{userStats.rejected}</p>
            </div>
            <div className="rounded-xl bg-muted p-3">
              <p className="text-xs text-muted-foreground">Admins</p>
              <p className="font-display text-xl">{userStats.admins}</p>
            </div>
            <div className="rounded-xl bg-muted p-3">
              <p className="text-xs text-muted-foreground">Students</p>
              <p className="font-display text-xl">{userStats.students}</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-2 border-secondary/20">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Settings className="w-5 h-5 text-secondary" /> Offers Engine
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <Input
                placeholder="Code (e.g. SAVE20)"
                value={offerForm.code}
                onChange={e => setOfferForm(prev => ({ ...prev, code: e.target.value.toUpperCase() }))}
              />
              <Select value={offerForm.discountType} onValueChange={(value: 'percent' | 'flat') => setOfferForm(prev => ({ ...prev, discountType: value }))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="percent">Percent</SelectItem>
                  <SelectItem value="flat">Flat</SelectItem>
                </SelectContent>
              </Select>
              <Input
                type="number"
                placeholder="Discount"
                value={offerForm.discountValue}
                onChange={e => setOfferForm(prev => ({ ...prev, discountValue: Number(e.target.value) }))}
              />
              <Input
                type="number"
                placeholder="Min Order"
                value={offerForm.minOrder}
                onChange={e => setOfferForm(prev => ({ ...prev, minOrder: Number(e.target.value) }))}
              />
            </div>
            <Button onClick={submitOffer} className="w-full">Add / Update Offer</Button>

            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {customOffers.length === 0 && <p className="text-sm text-muted-foreground">No custom offers configured yet.</p>}
              {customOffers.map(offer => (
                <div key={offer.code} className="rounded-lg border p-2 flex items-center justify-between gap-2">
                  <div>
                    <p className="font-semibold text-sm">{offer.code}</p>
                    <p className="text-xs text-muted-foreground">
                      {offer.discountType === 'percent' ? `${offer.discountValue}%` : `₹${offer.discountValue}`} off, min ₹{offer.minOrder}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Switch checked={offer.active} onCheckedChange={(active) => toggleCustomOffer(offer.code, active)} />
                    <Button size="sm" variant="outline" onClick={() => removeCustomOffer(offer.code)}>Remove</Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AdminSettingsPage;
