import { useState } from 'react';
import { motion } from 'framer-motion';
import { useApp } from '@/context/AppContext';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { ShoppingBag, Users, Star, IndianRupee, TrendingUp, UtensilsCrossed, MessageSquare, CreditCard, Banknote, Settings, UserCheck, UserX, Clock3, Timer, Wallet } from 'lucide-react';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const {
    orders, feedbacks, menuItems, currentOccupancy, canteenCapacity,
    registeredUsers, approveUser, rejectUser,
    setCurrentOccupancy, setCanteenCapacity,
    onlinePaymentEnabled, setOnlinePaymentEnabled,
    offlinePaymentEnabled, setOfflinePaymentEnabled,
    walletPaymentEnabled, setWalletPaymentEnabled,
    autoStageEnabled, setAutoStageEnabled,
    stageDurations, setStageDurations,
  } = useApp();
  const [userSearch, setUserSearch] = useState('');

  const totalRevenue = orders.reduce((s, o) => s + o.total, 0);
  const pendingOrders = orders.filter(o => o.status === 'pending').length;
  const activeOrders = orders.filter(o => ['preparing', 'cooking', 'packing'].includes(o.status)).length;
  const avgRating = orders.filter(o => o.rating).reduce((s, o, _, a) => s + (o.rating! / a.length), 0);
  const pendingFeedback = feedbacks.filter(f => f.status === 'pending').length;
  const totalUsers = registeredUsers.length;
  const approvedUsers = registeredUsers.filter(u => u.approvalStatus === 'approved').length;
  const rejectedUsers = registeredUsers.filter(u => u.approvalStatus === 'rejected').length;
  const pendingUsers = registeredUsers
    .filter(u => u.role === 'student' && u.approvalStatus === 'pending')
    .sort((a, b) => new Date(b.requestedAt).getTime() - new Date(a.requestedAt).getTime());
  const visibleRegisteredUsers = registeredUsers
    .filter((u) => {
      const q = userSearch.trim().toLowerCase();
      if (!q) return true;
      return u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
    })
    .sort((a, b) => new Date(b.requestedAt).getTime() - new Date(a.requestedAt).getTime());

  const stats = [
    { label: 'Total Orders', value: orders.length, icon: ShoppingBag, color: 'text-primary' },
    { label: 'Revenue', value: `₹${totalRevenue.toFixed(0)}`, icon: IndianRupee, color: 'text-canteen-green' },
    { label: 'Pending Orders', value: pendingOrders, icon: Timer, color: 'text-secondary' },
    { label: 'Active Orders', value: activeOrders, icon: TrendingUp, color: 'text-warning' },
    { label: 'Avg Rating', value: avgRating ? avgRating.toFixed(1) : 'N/A', icon: Star, color: 'text-accent' },
    { label: 'Menu Items', value: menuItems.length, icon: UtensilsCrossed, color: 'text-secondary' },
    { label: 'Occupancy', value: `${currentOccupancy}/${canteenCapacity}`, icon: Users, color: 'text-primary' },
    { label: 'Pending Feedback', value: pendingFeedback, icon: MessageSquare, color: 'text-warning' },
    { label: 'Total Users', value: totalUsers, icon: Users, color: 'text-primary' },
    { label: 'Approved Users', value: approvedUsers, icon: UserCheck, color: 'text-canteen-green' },
    { label: 'Rejected Users', value: rejectedUsers, icon: UserX, color: 'text-destructive' },
  ];

  const updateStageDuration = (stage: keyof typeof stageDurations, minutes: number) => {
    setStageDurations(prev => ({ ...prev, [stage]: minutes }));
  };

  const categoryBreakdown = ['breakfast', 'lunch', 'snacks', 'beverages'].map(cat => ({
    category: cat,
    orders: orders.reduce((s, o) => s + o.items.filter(i => i.item.category === cat).length, 0),
    revenue: orders.reduce((s, o) => s + o.items.filter(i => i.item.category === cat).reduce((r, i) => r + i.item.price * i.quantity, 0), 0),
  }));

  return (
    <div className="container py-6 px-4">
      <h1 className="font-display text-2xl text-gradient mb-6">Admin Dashboard</h1>

      <Card className="mb-6 border-2 border-primary/20">
        <CardHeader>
          <CardTitle>Control Panels</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 md:grid-cols-3 gap-3">
          <Button variant="outline" onClick={() => navigate('/admin/orders')}>Orders Panel</Button>
          <Button variant="outline" onClick={() => navigate('/admin/orders/create')}>Give Order Panel</Button>
          <Button variant="outline" onClick={() => navigate('/admin/menu')}>Menu Panel</Button>
          <Button variant="outline" onClick={() => navigate('/admin/feedback')}>Feedback Panel</Button>
          <Button variant="outline" onClick={() => navigate('/admin/reports')}>Reports Panel</Button>
          <Button variant="outline" onClick={() => navigate('/admin/settings')}>Settings Panel</Button>
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
          >
            <Card>
              <CardContent className="p-4 flex items-center gap-3">
                <div className={`w-10 h-10 rounded-lg bg-muted flex items-center justify-center ${stat.color}`}>
                  <stat.icon className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">{stat.label}</p>
                  <p className="font-display text-xl">{stat.value}</p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Admin Controls */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        {/* Space Availability Control */}
        <Card className="border-2 border-primary/20">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Users className="w-5 h-5 text-primary" /> Canteen Space Control
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label className="text-xs text-muted-foreground">Current Occupancy: {currentOccupancy}</Label>
              <Slider
                value={[currentOccupancy]}
                min={0}
                max={canteenCapacity}
                step={1}
                onValueChange={([v]) => setCurrentOccupancy(v)}
                className="mt-2"
              />
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">Total Capacity: {canteenCapacity}</Label>
              <Slider
                value={[canteenCapacity]}
                min={20}
                max={200}
                step={5}
                onValueChange={([v]) => setCanteenCapacity(v)}
                className="mt-2"
              />
            </div>
            <div className="flex items-center justify-between p-3 rounded-xl bg-muted">
              <span className="text-sm font-semibold">Available Seats</span>
              <span className="font-display text-lg text-canteen-green">{canteenCapacity - currentOccupancy}</span>
            </div>
          </CardContent>
        </Card>

        {/* Payment Mode Control */}
        <Card className="border-2 border-secondary/20">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Settings className="w-5 h-5 text-secondary" /> Payment Mode Control
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-3 rounded-xl bg-muted">
              <div className="flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-primary" />
                <div>
                  <p className="text-sm font-semibold">Online Payment</p>
                  <p className="text-xs text-muted-foreground">UPI, Cards, Net Banking</p>
                </div>
              </div>
              <Switch
                checked={onlinePaymentEnabled}
                onCheckedChange={setOnlinePaymentEnabled}
              />
            </div>
            <div className="flex items-center justify-between p-3 rounded-xl bg-muted">
              <div className="flex items-center gap-2">
                <Banknote className="w-5 h-5 text-canteen-green" />
                <div>
                  <p className="text-sm font-semibold">Cash Payment</p>
                  <p className="text-xs text-muted-foreground">Pay at counter</p>
                </div>
              </div>
              <Switch
                checked={offlinePaymentEnabled}
                onCheckedChange={setOfflinePaymentEnabled}
              />
            </div>
            <div className="flex items-center justify-between p-3 rounded-xl bg-muted">
              <div className="flex items-center gap-2">
                <Wallet className="w-5 h-5 text-secondary" />
                <div>
                  <p className="text-sm font-semibold">Wallet Payment</p>
                  <p className="text-xs text-muted-foreground">Allow student wallet checkout</p>
                </div>
              </div>
              <Switch
                checked={walletPaymentEnabled}
                onCheckedChange={setWalletPaymentEnabled}
              />
            </div>
            {!onlinePaymentEnabled && !offlinePaymentEnabled && !walletPaymentEnabled && (
              <p className="text-destructive text-xs font-semibold">⚠️ At least one payment mode should be enabled!</p>
            )}
          </CardContent>
        </Card>

        <Card className="border-2 border-warning/20">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Timer className="w-5 h-5 text-warning" /> Kitchen Stage Automation
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-3 rounded-xl bg-muted">
              <div>
                <p className="text-sm font-semibold">Auto Stage Progression</p>
                <p className="text-xs text-muted-foreground">Automatically move preparing → cooking → packing → ready</p>
              </div>
              <Switch checked={autoStageEnabled} onCheckedChange={setAutoStageEnabled} />
            </div>

            <div>
              <Label className="text-xs text-muted-foreground">Preparing Duration: {stageDurations.preparing} min</Label>
              <Slider
                value={[stageDurations.preparing]}
                min={1}
                max={15}
                step={1}
                onValueChange={([v]) => updateStageDuration('preparing', v)}
                className="mt-2"
              />
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">Cooking Duration: {stageDurations.cooking} min</Label>
              <Slider
                value={[stageDurations.cooking]}
                min={1}
                max={20}
                step={1}
                onValueChange={([v]) => updateStageDuration('cooking', v)}
                className="mt-2"
              />
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">Packing Duration: {stageDurations.packing} min</Label>
              <Slider
                value={[stageDurations.packing]}
                min={1}
                max={10}
                step={1}
                onValueChange={([v]) => updateStageDuration('packing', v)}
                className="mt-2"
              />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="mb-6">
        <CardHeader><CardTitle>Category Analytics</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-3">
            {categoryBreakdown.map(cat => (
              <div key={cat.category} className="flex items-center gap-3">
                <span className="capitalize font-semibold w-24">{cat.category}</span>
                <div className="flex-1 h-6 rounded-full bg-muted overflow-hidden">
                  <motion.div
                    className="h-full gradient-primary rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min(100, (cat.orders / Math.max(1, orders.length)) * 100)}%` }}
                  />
                </div>
                <span className="text-sm text-muted-foreground w-20 text-right">{cat.orders} orders</span>
                <span className="text-sm font-semibold w-20 text-right">₹{cat.revenue}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card className="mb-6 border-2 border-primary/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock3 className="w-5 h-5 text-primary" /> User Approval Queue
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {pendingUsers.map(candidate => (
              <div key={candidate.email} className="p-3 rounded-xl bg-muted flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <p className="font-semibold">{candidate.name}</p>
                  <p className="text-xs text-muted-foreground">{candidate.email}</p>
                  <p className="text-xs text-muted-foreground">Requested: {new Date(candidate.requestedAt).toLocaleString()}</p>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" className="gradient-primary text-primary-foreground" onClick={() => approveUser(candidate.email)}>
                    <UserCheck className="w-4 h-4 mr-1" /> Approve
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => rejectUser(candidate.email)}>
                    <UserX className="w-4 h-4 mr-1" /> Reject
                  </Button>
                </div>
              </div>
            ))}
            {pendingUsers.length === 0 && (
              <p className="text-muted-foreground text-center py-4">No pending registrations</p>
            )}
          </div>
        </CardContent>
      </Card>

      <Card className="mb-6 border-2 border-primary/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="w-5 h-5 text-primary" /> Registered Users
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="mb-4">
            <Input
              value={userSearch}
              onChange={(e) => setUserSearch(e.target.value)}
              placeholder="Search by name or email"
            />
          </div>
          <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
            {visibleRegisteredUsers.map((candidate) => (
              <div key={candidate.id} className="p-3 rounded-xl bg-muted flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <p className="font-semibold">{candidate.name}</p>
                  <p className="text-xs text-muted-foreground">{candidate.email}</p>
                  <p className="text-xs text-muted-foreground">Requested: {new Date(candidate.requestedAt).toLocaleString()}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-1 rounded-full text-xs font-semibold capitalize ${
                    candidate.approvalStatus === 'approved'
                      ? 'bg-canteen-green/15 text-canteen-green'
                      : candidate.approvalStatus === 'rejected'
                        ? 'bg-destructive/15 text-destructive'
                        : 'bg-secondary/15 text-secondary'
                  }`}>
                    {candidate.approvalStatus}
                  </span>
                  <span className="px-2 py-1 rounded-full text-xs font-semibold capitalize bg-primary/10 text-primary">
                    {candidate.role}
                  </span>
                  {candidate.role === 'student' && candidate.approvalStatus === 'pending' && (
                    <>
                      <Button size="sm" className="gradient-primary text-primary-foreground" onClick={() => approveUser(candidate.email)}>
                        <UserCheck className="w-4 h-4 mr-1" /> Approve
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => rejectUser(candidate.email)}>
                        <UserX className="w-4 h-4 mr-1" /> Reject
                      </Button>
                    </>
                  )}
                </div>
              </div>
            ))}
            {visibleRegisteredUsers.length === 0 && (
              <p className="text-muted-foreground text-center py-4">No registered users found</p>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Recent Orders</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-2">
            {orders.slice(-5).reverse().map(o => (
              <div key={o.id} className="flex items-center justify-between text-sm p-2 rounded-lg bg-muted">
                <span className="font-semibold">#{o.tokenNumber}</span>
                <span>{o.items.map(i => i.item.name).join(', ').slice(0, 40)}</span>
                <span className="font-bold">₹{o.total.toFixed(0)}</span>
                <span className={`capitalize text-xs font-semibold ${
                  o.status === 'pending'
                    ? 'text-secondary'
                    : o.status === 'preparing'
                      ? 'text-warning'
                      : o.status === 'cooking'
                        ? 'text-orange-600'
                        : o.status === 'packing'
                          ? 'text-blue-600'
                      : o.status === 'ready'
                        ? 'text-canteen-green'
                        : o.status === 'rejected'
                          ? 'text-destructive'
                          : 'text-muted-foreground'
                }`}>{o.status}</span>
              </div>
            ))}
            {orders.length === 0 && <p className="text-muted-foreground text-center py-4">No orders yet</p>}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminDashboard;
