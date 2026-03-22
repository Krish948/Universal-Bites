import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useApp } from '@/context/AppContext';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Clock, CheckCircle, ChefHat, Star, QrCode, XCircle, Wallet, CreditCard, Banknote } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import OrderProgressTracker from '@/components/OrderProgressTracker';

const statusConfig = {
  pending: { label: 'Pending Approval', icon: Clock, className: 'bg-secondary/10 text-secondary' },
  preparing: { label: 'Preparing', icon: ChefHat, className: 'bg-warning/10 text-warning' },
  cooking: { label: 'Cooking', icon: ChefHat, className: 'bg-orange-100 text-orange-700' },
  packing: { label: 'Packing', icon: CheckCircle, className: 'bg-blue-100 text-blue-700' },
  ready: { label: 'Ready!', icon: CheckCircle, className: 'bg-canteen-green/10 text-canteen-green' },
  completed: { label: 'Completed', icon: CheckCircle, className: 'bg-muted text-muted-foreground' },
  rejected: { label: 'Rejected', icon: XCircle, className: 'bg-destructive/10 text-destructive' },
};

const OrdersPage = () => {
  const { orders, addReview, user } = useApp();
  const [reviewingId, setReviewingId] = useState<string | null>(null);
  const [rating, setRating] = useState(0);
  const [reviewText, setReviewText] = useState('');
  const [showQR, setShowQR] = useState<string | null>(null);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const myOrders = orders.filter(order => {
    if (!user) return false;
    if (!order.orderedForEmail) return true;
    return order.orderedForEmail === user.email;
  });

  const sortedOrders = [...myOrders].sort((a, b) => b.placedAt.getTime() - a.placedAt.getTime());

  const submitReview = (orderId: string) => {
    addReview(orderId, rating, reviewText);
    setReviewingId(null);
    setRating(0);
    setReviewText('');
  };

  const getRemainingMinutes = (order: (typeof sortedOrders)[number]) => {
    const elapsedMs = now - order.stageUpdatedAt.getTime();
    const elapsedMin = Math.floor(elapsedMs / 60000);
    return Math.max(0, order.estimatedTime - elapsedMin);
  };

  if (myOrders.length === 0) {
    return (
      <div className="container py-16 text-center">
        <div className="text-6xl mb-4">📋</div>
        <h2 className="font-display text-2xl mb-2">No Orders Yet</h2>
        <p className="text-muted-foreground">Place your first order from the menu!</p>
      </div>
    );
  }

  return (
    <div className="container py-6 px-4 max-w-2xl">
      <h1 className="font-display text-2xl text-gradient mb-6">My Orders</h1>
      <div className="space-y-4">
        {sortedOrders.map((order, i) => {
          const { label, icon: StatusIcon, className } = statusConfig[order.status];
          return (
            <motion.div
              key={order.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="bg-card rounded-xl border overflow-hidden"
            >
              <div className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <span className="font-display text-lg">Token #{order.tokenNumber}</span>
                    <Badge className={`ml-2 ${className} border-0`}>
                      <StatusIcon className="w-3 h-3 mr-1" /> {label}
                    </Badge>
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => setShowQR(showQR === order.id ? null : order.id)}>
                    <QrCode className="w-4 h-4 mr-1" /> QR
                  </Button>
                </div>

                {showQR === order.id && (
                  <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} className="flex justify-center py-3">
                    <QRCodeSVG value={`UNIVERSAL-CANTEEN-${order.tokenNumber}`} size={120} />
                  </motion.div>
                )}

                <div className="mb-3">
                  <OrderProgressTracker status={order.status} />
                </div>

                {order.status === 'preparing' && (
                  <div className="bg-muted rounded-lg p-3 mb-3 flex items-center gap-3">
                    <Clock className="w-5 h-5 text-warning animate-pulse-soft" />
                    <div>
                      <p className="text-sm font-semibold">Queue Position: #{order.queuePosition}</p>
                      <p className="text-xs text-muted-foreground">Est. time: ~{order.estimatedTime} mins</p>
                    </div>
                  </div>
                )}

                {order.status === 'cooking' && (
                  <div className="bg-orange-50 rounded-lg p-3 mb-3 text-center">
                    <p className="font-semibold text-orange-700">Your meal is being cooked now.</p>
                  </div>
                )}

                {order.status === 'packing' && (
                  <div className="bg-blue-50 rounded-lg p-3 mb-3 text-center">
                    <p className="font-semibold text-blue-700">Final packing in progress. Almost ready!</p>
                  </div>
                )}

                {order.status === 'pending' && (
                  <div className="bg-secondary/10 rounded-lg p-3 mb-3 text-center">
                    <p className="font-semibold text-secondary">Awaiting admin approval before kitchen preparation.</p>
                  </div>
                )}

                {order.status === 'ready' && (
                  <div className="bg-canteen-green/10 rounded-lg p-3 mb-3 text-center">
                    <p className="font-bold text-canteen-green text-lg animate-bounce-in">🎉 Your order is ready for pickup!</p>
                  </div>
                )}

                {order.status === 'rejected' && (
                  <div className="bg-destructive/10 rounded-lg p-3 mb-3 text-center">
                    <p className="font-semibold text-destructive">This order was rejected by admin. Please place a new order.</p>
                  </div>
                )}

                <div className="space-y-1 mb-3">
                  {order.items.map(c => (
                    <div key={c.item.id} className="flex justify-between text-sm">
                      <span>{c.item.name} × {c.quantity}</span>
                      <span className="text-muted-foreground">₹{c.item.price * c.quantity}</span>
                    </div>
                  ))}
                </div>

                <div className="flex justify-between font-bold border-t pt-2">
                  <span>Total</span>
                  <span className="text-gradient">₹{order.total.toFixed(0)}</span>
                </div>
                {order.pickupSlot && (
                  <p className="text-xs text-muted-foreground mt-1">Pickup slot: {order.pickupSlot}</p>
                )}
                {order.discount > 0 && <p className="text-xs text-canteen-green">Saved ₹{order.discount.toFixed(0)} with {order.couponApplied}</p>}
                <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                  {order.paymentMode === 'online' && <CreditCard className="w-3 h-3" />}
                  {order.paymentMode === 'offline' && <Banknote className="w-3 h-3" />}
                  {order.paymentMode === 'wallet' && <Wallet className="w-3 h-3" />}
                  Payment: {order.paymentMode === 'online' ? 'Online' : order.paymentMode === 'wallet' ? 'Wallet' : 'Cash'}
                </p>

                {['preparing', 'cooking', 'packing'].includes(order.status) && (
                  <p className="text-xs text-primary mt-1">Live ETA: ~{getRemainingMinutes(order)} min</p>
                )}

                {/* Review section */}
                {order.status === 'completed' || order.status === 'ready' ? (
                  order.rating ? (
                    <div className="mt-3 pt-3 border-t">
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map(s => (
                          <Star key={s} className={`w-4 h-4 ${s <= order.rating! ? 'fill-accent text-accent' : 'text-muted'}`} />
                        ))}
                      </div>
                      {order.review && <p className="text-xs text-muted-foreground mt-1">"{order.review}"</p>}
                    </div>
                  ) : reviewingId === order.id ? (
                    <div className="mt-3 pt-3 border-t space-y-2">
                      <div className="flex gap-1">
                        {[1, 2, 3, 4, 5].map(s => (
                          <button key={s} onClick={() => setRating(s)} title={`Rate ${s} star${s > 1 ? 's' : ''}`} aria-label={`Rate ${s} star${s > 1 ? 's' : ''}`}>
                            <Star className={`w-6 h-6 ${s <= rating ? 'fill-accent text-accent' : 'text-muted'}`} />
                          </button>
                        ))}
                      </div>
                      <Input placeholder="Write a review..." value={reviewText} onChange={e => setReviewText(e.target.value)} />
                      <div className="flex gap-2">
                        <Button size="sm" onClick={() => submitReview(order.id)} className="gradient-primary text-primary-foreground">Submit</Button>
                        <Button size="sm" variant="ghost" onClick={() => setReviewingId(null)}>Cancel</Button>
                      </div>
                    </div>
                  ) : (
                    <Button size="sm" variant="outline" className="mt-3" onClick={() => setReviewingId(order.id)}>
                      <Star className="w-4 h-4 mr-1" /> Rate & Review
                    </Button>
                  )
                ) : null}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

export default OrdersPage;
