import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { useApp, PaymentMode, ThemePreset } from '@/context/AppContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Wallet, CreditCard, Banknote, Moon, Sun, Settings2 } from 'lucide-react';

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

const UserSettingsPage = () => {
  const {
    user,
    isDark,
    toggleTheme,
    themePreset,
    setThemePreset,
    walletBalance,
    topUpWallet,
    walletTransactions,
    orders,
    userDefaultPaymentMode,
    setUserDefaultPaymentMode,
    onlinePaymentEnabled,
    offlinePaymentEnabled,
    walletPaymentEnabled,
  } = useApp();

  const [topUpAmount, setTopUpAmount] = useState('500');

  const myOrders = useMemo(() => {
    if (!user) return [];
    return orders.filter(o => o.orderedForEmail === user.email);
  }, [orders, user]);

  const personalizedStats = useMemo(() => {
    const totalSpent = myOrders.reduce((acc, o) => acc + o.total, 0);
    const avgOrder = myOrders.length > 0 ? totalSpent / myOrders.length : 0;
    const rated = myOrders.filter(o => o.rating);
    const avgRating = rated.length ? rated.reduce((acc, o) => acc + (o.rating ?? 0), 0) / rated.length : 0;
    const categoryCount: Record<string, number> = {};
    myOrders.forEach(order => {
      order.items.forEach(ci => {
        categoryCount[ci.item.category] = (categoryCount[ci.item.category] ?? 0) + ci.quantity;
      });
    });
    const favoriteCategory = Object.entries(categoryCount).sort((a, b) => b[1] - a[1])[0]?.[0] ?? 'N/A';
    return { totalSpent, avgOrder, avgRating, favoriteCategory };
  }, [myOrders]);

  const exportLedger = () => {
    if (!user) return;
    const headers = ['Type', 'Reason', 'Amount', 'Date'];
    const rows = walletTransactions.map(tx => [tx.type, tx.reason, tx.amount.toFixed(2), tx.createdAt.toISOString()]);
    const csv = [headers, ...rows].map(row => row.map(cell => `"${cell}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `wallet-ledger-${user.email}-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  };

  const availableModes = useMemo(() => {
    const modes: Array<{ value: PaymentMode; label: string }> = [];
    if (onlinePaymentEnabled) modes.push({ value: 'online', label: 'Online Payment' });
    if (offlinePaymentEnabled) modes.push({ value: 'offline', label: 'Cash on Pickup' });
    if (walletPaymentEnabled) modes.push({ value: 'wallet', label: 'Wallet' });
    return modes;
  }, [onlinePaymentEnabled, offlinePaymentEnabled, walletPaymentEnabled]);

  const submitTopUp = () => {
    const amount = Number(topUpAmount);
    if (!Number.isFinite(amount) || amount <= 0) return;
    topUpWallet(amount);
    setTopUpAmount('500');
  };

  return (
    <div className="container py-6 px-4 max-w-4xl">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
        <h1 className="font-display text-2xl text-gradient mb-1">User Settings</h1>
        <p className="text-sm text-muted-foreground">Manage payment preferences, wallet, and personalization.</p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings2 className="w-5 h-5 text-primary" /> Preferences
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-xl border p-3">
              <p className="text-xs text-muted-foreground">Logged in as</p>
              <p className="font-semibold text-sm">{user?.name}</p>
              <p className="text-xs text-muted-foreground">{user?.email}</p>
            </div>

            <div>
              <Label className="text-xs text-muted-foreground">Theme</Label>
              <Button variant="outline" className="w-full mt-2 justify-start" onClick={toggleTheme}>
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

            <div>
              <Label className="text-xs text-muted-foreground">Default Payment Mode</Label>
              <Select value={userDefaultPaymentMode} onValueChange={(mode: PaymentMode) => setUserDefaultPaymentMode(mode)}>
                <SelectTrigger className="mt-2">
                  <SelectValue placeholder="Select payment mode" />
                </SelectTrigger>
                <SelectContent>
                  {availableModes.map(mode => (
                    <SelectItem key={mode.value} value={mode.value}>{mode.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-3 gap-2 text-xs">
              <div className="rounded-lg bg-muted p-2 text-center">
                <CreditCard className="w-4 h-4 mx-auto mb-1" />
                Online
                <p className={onlinePaymentEnabled ? 'text-canteen-green' : 'text-destructive'}>{onlinePaymentEnabled ? 'Enabled' : 'Disabled'}</p>
              </div>
              <div className="rounded-lg bg-muted p-2 text-center">
                <Banknote className="w-4 h-4 mx-auto mb-1" />
                Cash
                <p className={offlinePaymentEnabled ? 'text-canteen-green' : 'text-destructive'}>{offlinePaymentEnabled ? 'Enabled' : 'Disabled'}</p>
              </div>
              <div className="rounded-lg bg-muted p-2 text-center">
                <Wallet className="w-4 h-4 mx-auto mb-1" />
                Wallet
                <p className={walletPaymentEnabled ? 'text-canteen-green' : 'text-destructive'}>{walletPaymentEnabled ? 'Enabled' : 'Disabled'}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Wallet className="w-5 h-5 text-secondary" /> Wallet
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-xl border p-4 bg-secondary/5">
              <p className="text-xs text-muted-foreground">Available Balance</p>
              <p className="font-display text-3xl text-secondary">₹{walletBalance.toFixed(0)}</p>
            </div>

            <div className="flex gap-2">
              <Input
                type="number"
                min={1}
                placeholder="Top-up amount"
                value={topUpAmount}
                onChange={e => setTopUpAmount(e.target.value)}
              />
              <Button onClick={submitTopUp} className="gradient-primary text-primary-foreground">Add Money</Button>
            </div>

            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {walletTransactions.length === 0 && (
                <p className="text-sm text-muted-foreground">No wallet activity yet.</p>
              )}
              {walletTransactions.map(tx => (
                <div key={tx.id} className="rounded-lg border p-2 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold">{tx.reason}</p>
                    <p className="text-xs text-muted-foreground">{tx.createdAt.toLocaleString()}</p>
                  </div>
                  <p className={`font-bold ${tx.type === 'credit' ? 'text-canteen-green' : 'text-destructive'}`}>
                    {tx.type === 'credit' ? '+' : '-'}₹{tx.amount.toFixed(0)}
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Personalized Dashboard</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg border p-3">
                <p className="text-xs text-muted-foreground">Total Orders</p>
                <p className="text-xl font-semibold">{myOrders.length}</p>
              </div>
              <div className="rounded-lg border p-3">
                <p className="text-xs text-muted-foreground">Total Spent</p>
                <p className="text-xl font-semibold">₹{personalizedStats.totalSpent.toFixed(0)}</p>
              </div>
              <div className="rounded-lg border p-3">
                <p className="text-xs text-muted-foreground">Avg Order</p>
                <p className="text-xl font-semibold">₹{personalizedStats.avgOrder.toFixed(0)}</p>
              </div>
              <div className="rounded-lg border p-3">
                <p className="text-xs text-muted-foreground">Avg Rating</p>
                <p className="text-xl font-semibold">{personalizedStats.avgRating.toFixed(1)}</p>
              </div>
            </div>
            <div className="rounded-lg bg-muted p-3">
              <p className="text-xs text-muted-foreground">Favorite Category</p>
              <p className="font-semibold capitalize">{personalizedStats.favoriteCategory}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="mt-4">
        <CardHeader>
          <CardTitle>Ledger Export</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground mb-3">Download wallet ledger for reconciliation and record keeping.</p>
          <Button variant="outline" onClick={exportLedger}>Export Wallet Ledger CSV</Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default UserSettingsPage;
