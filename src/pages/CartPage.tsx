import { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useApp } from '@/context/AppContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import { Trash2, Minus, Plus, Tag, CreditCard, Banknote, CheckCircle, AlertCircle, Wallet } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { coupons } from '@/data/menuData';

const CartPage = () => {
  const {
    cart,
    updateQuantity,
    removeFromCart,
    clearCart,
    placeOrder,
    onlinePaymentEnabled,
    offlinePaymentEnabled,
    walletPaymentEnabled,
    walletBalance,
    userDefaultPaymentMode,
    setUserDefaultPaymentMode,
    customOffers,
  } = useApp();
  const [couponCode, setCouponCode] = useState('');
  const [couponValid, setCouponValid] = useState<boolean | null>(null);
  const [pickupSlot, setPickupSlot] = useState('asap');

  const availableModes = useMemo(() => {
    const modes: Array<'online' | 'offline' | 'wallet'> = [];
    if (onlinePaymentEnabled) modes.push('online');
    if (offlinePaymentEnabled) modes.push('offline');
    if (walletPaymentEnabled) modes.push('wallet');
    return modes;
  }, [onlinePaymentEnabled, offlinePaymentEnabled, walletPaymentEnabled]);

  const [paymentMode, setPaymentMode] = useState<'online' | 'offline' | 'wallet'>(() => {
    return userDefaultPaymentMode;
  });
  const navigate = useNavigate();

  const subtotal = cart.reduce((s, c) => s + c.item.price * c.quantity, 0);
  const allCoupons = [
    ...coupons,
    ...customOffers.filter(o => o.active).map(o => ({
      code: o.code,
      type: o.discountType,
      discount: o.discountValue,
      minOrder: o.minOrder,
      description: `${o.discountType === 'percent' ? `${o.discountValue}%` : `₹${o.discountValue}`} off`,
    })),
  ];
  const coupon = allCoupons.find(c => c.code === couponCode.toUpperCase());
  const discount = coupon && subtotal >= coupon.minOrder
    ? coupon.type === 'percent' ? subtotal * coupon.discount / 100 : coupon.discount
    : 0;
  const total = subtotal - discount;

  useEffect(() => {
    if (availableModes.includes(userDefaultPaymentMode)) {
      setPaymentMode(userDefaultPaymentMode);
      return;
    }

    if (availableModes.length > 0) {
      setPaymentMode(availableModes[0]);
    }
  }, [availableModes, userDefaultPaymentMode]);

  const applyCoupon = () => {
    const found = allCoupons.find(c => c.code === couponCode.toUpperCase());
    setCouponValid(!!found && subtotal >= (found?.minOrder ?? 0));
  };

  const handleOrder = () => {
    const selectedSlot = pickupSlot === 'asap' ? undefined : pickupSlot;
    const order = placeOrder(paymentMode, couponValid ? couponCode.toUpperCase() : undefined, selectedSlot);
    if (order) navigate('/orders');
  };

  const noPaymentAvailable = availableModes.length === 0;
  const insufficientWallet = paymentMode === 'wallet' && walletBalance < total;

  if (cart.length === 0) {
    return (
      <div className="container py-16 text-center">
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="text-6xl mb-4">🛒</motion.div>
        <h2 className="font-display text-2xl mb-2">Cart is Empty</h2>
        <p className="text-muted-foreground mb-4">Add some delicious items from the menu!</p>
        <Button onClick={() => navigate('/menu')} className="gradient-primary text-primary-foreground">Browse Menu</Button>
      </div>
    );
  }

  return (
    <div className="container py-6 px-4 max-w-2xl">
      <h1 className="font-display text-2xl text-gradient mb-6">Your Cart</h1>

      <div className="space-y-3 mb-6">
        <AnimatePresence>
          {cart.map(c => (
            <motion.div
              key={c.item.id}
              layout
              exit={{ opacity: 0, x: -100 }}
              className="bg-card rounded-xl border p-3 flex items-center gap-3"
            >
              <img src={c.item.image} alt={c.item.name} className="w-16 h-16 rounded-lg object-cover" />
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-sm truncate">{c.item.name}</h3>
                <p className="text-sm text-muted-foreground">₹{c.item.price}</p>
                <div className="flex items-center gap-2 mt-1">
                  <Button variant="outline" size="icon" className="w-7 h-7" onClick={() => updateQuantity(c.item.id, c.quantity - 1)}><Minus className="w-3 h-3" /></Button>
                  <span className="font-bold text-sm w-6 text-center">{c.quantity}</span>
                  <Button variant="outline" size="icon" className="w-7 h-7" onClick={() => updateQuantity(c.item.id, c.quantity + 1)}><Plus className="w-3 h-3" /></Button>
                  <Slider
                    value={[c.quantity]}
                    min={1}
                    max={10}
                    step={1}
                    onValueChange={([v]) => updateQuantity(c.item.id, v)}
                    className="w-20 ml-2"
                  />
                </div>
              </div>
              <div className="text-right">
                <p className="font-bold text-gradient">₹{c.item.price * c.quantity}</p>
                <Button variant="ghost" size="icon" className="w-7 h-7 text-destructive" onClick={() => removeFromCart(c.item.id)}>
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Coupon */}
      <div className="bg-card rounded-xl border p-4 mb-4">
        <h3 className="font-semibold text-sm mb-2 flex items-center gap-2"><Tag className="w-4 h-4" /> Apply Coupon</h3>
        <div className="flex gap-2">
          <Input placeholder="Enter code" value={couponCode} onChange={e => { setCouponCode(e.target.value); setCouponValid(null); }} className="uppercase" />
          <Button onClick={applyCoupon} variant="outline">Apply</Button>
        </div>
        {couponValid === true && <p className="text-canteen-green text-xs mt-2 flex items-center gap-1"><CheckCircle className="w-3 h-3" /> Coupon applied! You save ₹{discount.toFixed(0)}</p>}
        {couponValid === false && <p className="text-destructive text-xs mt-2">Invalid coupon or minimum order not met</p>}
        <div className="mt-2 flex flex-wrap gap-2">
          {allCoupons.map(c => (
            <Badge key={c.code} variant="outline" className="cursor-pointer text-xs" onClick={() => { setCouponCode(c.code); setCouponValid(null); }}>
              {c.code} - {c.description}
            </Badge>
          ))}
        </div>
      </div>

      <div className="bg-card rounded-xl border p-4 mb-4">
        <h3 className="font-semibold text-sm mb-2">Pickup Slot</h3>
        <select
          value={pickupSlot}
          onChange={(e) => setPickupSlot(e.target.value)}
          className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
        >
          <option value="asap">ASAP</option>
          <option value="12:00-12:15">12:00 - 12:15</option>
          <option value="12:15-12:30">12:15 - 12:30</option>
          <option value="12:30-12:45">12:30 - 12:45</option>
          <option value="12:45-13:00">12:45 - 13:00</option>
        </select>
      </div>

      {/* Payment Mode */}
      <div className="bg-card rounded-xl border p-4 mb-4">
        <h3 className="font-semibold text-sm mb-2">Payment Mode</h3>
        {noPaymentAvailable ? (
          <div className="flex items-center gap-2 p-3 rounded-lg bg-destructive/10 text-destructive text-sm">
            <AlertCircle className="w-4 h-4" />
            Payment is currently unavailable. Please try again later.
          </div>
        ) : (
          <div className="flex gap-3">
            {onlinePaymentEnabled && (
              <button
                onClick={() => setPaymentMode('online')}
                className={`flex-1 flex items-center justify-center gap-2 p-3 rounded-lg border-2 transition-all font-semibold ${
                  paymentMode === 'online' ? 'border-primary bg-primary/10 text-primary' : 'border-border'
                }`}
              >
                <CreditCard className="w-5 h-5" /> Online
              </button>
            )}
            {offlinePaymentEnabled && (
              <button
                onClick={() => setPaymentMode('offline')}
                className={`flex-1 flex items-center justify-center gap-2 p-3 rounded-lg border-2 transition-all font-semibold ${
                  paymentMode === 'offline' ? 'border-primary bg-primary/10 text-primary' : 'border-border'
                }`}
              >
                <Banknote className="w-5 h-5" /> Cash
              </button>
            )}
            {walletPaymentEnabled && (
              <button
                onClick={() => setPaymentMode('wallet')}
                className={`flex-1 flex items-center justify-center gap-2 p-3 rounded-lg border-2 transition-all font-semibold ${
                  paymentMode === 'wallet' ? 'border-primary bg-primary/10 text-primary' : 'border-border'
                }`}
              >
                <Wallet className="w-5 h-5" /> Wallet
              </button>
            )}
          </div>
        )}
        {paymentMode === 'wallet' && (
          <p className={`text-xs mt-2 ${insufficientWallet ? 'text-destructive' : 'text-canteen-green'}`}>
            Wallet Balance: ₹{walletBalance.toFixed(0)}
          </p>
        )}
      </div>

      {/* Summary */}
      <div className="bg-card rounded-xl border p-4 space-y-2">
        <div className="flex justify-between text-sm"><span>Subtotal</span><span>₹{subtotal}</span></div>
        {discount > 0 && <div className="flex justify-between text-sm text-canteen-green"><span>Discount</span><span>-₹{discount.toFixed(0)}</span></div>}
        <div className="flex justify-between font-bold text-lg border-t pt-2"><span>Total</span><span className="text-gradient">₹{total.toFixed(0)}</span></div>
        <Button
          onClick={handleOrder}
          disabled={noPaymentAvailable || insufficientWallet}
          className="w-full gradient-primary text-primary-foreground h-12 text-lg font-bold mt-2"
        >
          Place Order (Await Admin Approval)
        </Button>
        {!noPaymentAvailable && (
          <Button
            variant="outline"
            className="w-full mt-2"
            onClick={() => setUserDefaultPaymentMode(paymentMode)}
          >
            Save {paymentMode.charAt(0).toUpperCase() + paymentMode.slice(1)} as Default
          </Button>
        )}
      </div>
    </div>
  );
};

export default CartPage;
