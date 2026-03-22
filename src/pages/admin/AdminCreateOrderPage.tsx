import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { useApp, CartItem, PaymentMode } from '@/context/AppContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Minus, ClipboardPlus, Wallet, CreditCard, Banknote } from 'lucide-react';

const AdminCreateOrderPage = () => {
  const {
    menuItems,
    placeAdminOrder,
    onlinePaymentEnabled,
    offlinePaymentEnabled,
    walletPaymentEnabled,
  } = useApp();

  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [adminCart, setAdminCart] = useState<CartItem[]>([]);
  const [paymentMode, setPaymentMode] = useState<PaymentMode>('offline');

  const availableItems = useMemo(() => menuItems.filter(item => item.available), [menuItems]);

  const addItem = (itemId: string) => {
    const found = availableItems.find(item => item.id === itemId);
    if (!found) return;

    setAdminCart(prev => {
      const existing = prev.find(entry => entry.item.id === itemId);
      if (existing) {
        return prev.map(entry => entry.item.id === itemId ? { ...entry, quantity: entry.quantity + 1 } : entry);
      }
      return [...prev, { item: found, quantity: 1 }];
    });
  };

  const updateQty = (itemId: string, quantity: number) => {
    if (quantity <= 0) {
      setAdminCart(prev => prev.filter(entry => entry.item.id !== itemId));
      return;
    }
    setAdminCart(prev => prev.map(entry => entry.item.id === itemId ? { ...entry, quantity } : entry));
  };

  const total = adminCart.reduce((sum, entry) => sum + entry.item.price * entry.quantity, 0);

  const availablePaymentModes = [
    { mode: 'online' as const, label: 'Online', enabled: onlinePaymentEnabled, icon: CreditCard },
    { mode: 'offline' as const, label: 'Cash', enabled: offlinePaymentEnabled, icon: Banknote },
    { mode: 'wallet' as const, label: 'Wallet', enabled: walletPaymentEnabled, icon: Wallet },
  ].filter(entry => entry.enabled);

  useEffect(() => {
    if (availablePaymentModes.length === 0) return;
    const hasCurrent = availablePaymentModes.some(mode => mode.mode === paymentMode);
    if (!hasCurrent) {
      setPaymentMode(availablePaymentModes[0].mode);
    }
  }, [availablePaymentModes, paymentMode]);

  const createOrder = () => {
    const result = placeAdminOrder({
      items: adminCart,
      paymentMode,
      orderedForName: customerName,
      orderedForEmail: customerEmail,
    });

    if (!result.ok) {
      toast.error(result.message ?? 'Unable to create order.');
      return;
    }

    toast.success(`Order #${result.order?.tokenNumber ?? ''} created for ${customerName}.`);
    setAdminCart([]);
  };

  return (
    <div className="container py-6 px-4">
      <h1 className="font-display text-2xl text-gradient mb-6">Admin Order Panel</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ClipboardPlus className="w-5 h-5 text-primary" /> Build Order
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
              <Input
                placeholder="Student Name"
                value={customerName}
                onChange={e => setCustomerName(e.target.value)}
              />
              <Input
                placeholder="student@example.com"
                value={customerEmail}
                onChange={e => setCustomerEmail(e.target.value.toLowerCase())}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[420px] overflow-y-auto pr-1">
              {availableItems.map(item => (
                <motion.div key={item.id} whileHover={{ scale: 1.01 }} className="border rounded-xl p-3 bg-card">
                  <div className="flex justify-between gap-2">
                    <div>
                      <p className="font-semibold text-sm">{item.name}</p>
                      <p className="text-xs text-muted-foreground capitalize">{item.category}</p>
                    </div>
                    <p className="font-bold">₹{item.price}</p>
                  </div>
                  <Button size="sm" className="mt-3 w-full" onClick={() => addItem(item.id)}>
                    <Plus className="w-3 h-3 mr-1" /> Add
                  </Button>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Order Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
              {adminCart.length === 0 && <p className="text-sm text-muted-foreground">No items selected.</p>}
              {adminCart.map(entry => (
                <div key={entry.item.id} className="rounded-lg border p-2">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold">{entry.item.name}</p>
                    <Badge variant="outline">₹{entry.item.price * entry.quantity}</Badge>
                  </div>
                  <div className="flex items-center gap-2 mt-2">
                    <Button size="icon" variant="outline" className="h-7 w-7" onClick={() => updateQty(entry.item.id, entry.quantity - 1)}>
                      <Minus className="w-3 h-3" />
                    </Button>
                    <span className="text-sm font-semibold w-6 text-center">{entry.quantity}</span>
                    <Button size="icon" variant="outline" className="h-7 w-7" onClick={() => updateQty(entry.item.id, entry.quantity + 1)}>
                      <Plus className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>

            <div>
              <p className="text-xs text-muted-foreground mb-1">Payment Mode</p>
              <Select value={paymentMode} onValueChange={(value: PaymentMode) => setPaymentMode(value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select mode" />
                </SelectTrigger>
                <SelectContent>
                  {availablePaymentModes.map(entry => (
                    <SelectItem value={entry.mode} key={entry.mode}>{entry.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex justify-between border-t pt-2 font-bold">
              <span>Total</span>
              <span className="text-gradient">₹{total.toFixed(0)}</span>
            </div>

            <Button
              className="w-full gradient-primary text-primary-foreground"
              onClick={createOrder}
              disabled={availablePaymentModes.length === 0}
            >
              Create Admin Order
            </Button>
            {availablePaymentModes.length === 0 && (
              <p className="text-xs text-destructive">All payment modes are disabled in settings.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AdminCreateOrderPage;
