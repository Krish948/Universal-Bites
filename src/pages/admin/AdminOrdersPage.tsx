import { useApp } from '@/context/AppContext';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { motion } from 'framer-motion';
import { ChefHat, CheckCircle, Clock, CreditCard, Banknote, ShieldCheck, XCircle, Package, Wallet } from 'lucide-react';
import OrderProgressTracker from '@/components/OrderProgressTracker';

const statusConfig = {
  pending: { label: 'Pending Approval', icon: Clock, className: 'bg-secondary/10 text-secondary border-0' },
  preparing: { label: 'Preparing', icon: ChefHat, className: 'bg-warning/10 text-warning border-0' },
  cooking: { label: 'Cooking', icon: ChefHat, className: 'bg-orange-100 text-orange-700 border-0' },
  packing: { label: 'Packing', icon: Package, className: 'bg-blue-100 text-blue-700 border-0' },
  ready: { label: 'Ready', icon: CheckCircle, className: 'bg-canteen-green/10 text-canteen-green border-0' },
  completed: { label: 'Completed', icon: CheckCircle, className: 'bg-muted text-muted-foreground border-0' },
  rejected: { label: 'Rejected', icon: XCircle, className: 'bg-destructive/10 text-destructive border-0' },
};

const AdminOrdersPage = () => {
  const { orders, updateOrderStatus } = useApp();

  const pendingOrders = orders.filter(o => o.status === 'pending');
  const activeOrders = orders.filter(o => ['preparing', 'cooking', 'packing'].includes(o.status));
  const cookingOrders = orders.filter(o => o.status === 'cooking');
  const packingOrders = orders.filter(o => o.status === 'packing');
  const readyOrders = orders.filter(o => o.status === 'ready');
  const completedOrders = orders.filter(o => o.status === 'completed');
  const rejectedOrders = orders.filter(o => o.status === 'rejected');
  const sorted = [...orders].sort((a, b) => b.placedAt.getTime() - a.placedAt.getTime());

  const OrderCard = ({ order, i }: { order: typeof orders[0]; i: number }) => {
    const { label, icon: StatusIcon, className } = statusConfig[order.status];
    const elapsed = Math.round((Date.now() - order.placedAt.getTime()) / 1000 / 60);
    return (
      <motion.div key={order.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
        <Card className="hover:shadow-md transition-shadow">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="font-display text-lg">#{order.tokenNumber}</span>
                <Badge className={className}>
                  <StatusIcon className="w-3 h-3 mr-1" /> {label}
                </Badge>
                <Badge variant="outline" className="text-xs gap-1">
                  {order.paymentMode === 'online' && <CreditCard className="w-3 h-3" />}
                  {order.paymentMode === 'offline' && <Banknote className="w-3 h-3" />}
                  {order.paymentMode === 'wallet' && <Wallet className="w-3 h-3" />}
                  {order.paymentMode === 'online' ? 'Online' : order.paymentMode === 'wallet' ? 'Wallet' : 'Cash'}
                </Badge>
              </div>
              <div className="text-xs text-muted-foreground flex items-center gap-1">
                <Clock className="w-3 h-3" /> {elapsed}m ago
              </div>
            </div>
            <div className="text-xs text-muted-foreground mb-2">
              For: {order.orderedForName || 'Walk-in'} ({order.orderedForEmail || 'unknown'})
            </div>
            <OrderProgressTracker status={order.status} />
            <div className="text-sm space-y-1 mb-3">
              {order.items.map(c => (
                <div key={c.item.id} className="flex justify-between">
                  <span>{c.item.name} × {c.quantity}</span>
                  <span>₹{c.item.price * c.quantity}</span>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between">
              <span className="font-bold">Total: <span className="text-gradient">₹{order.total.toFixed(0)}</span></span>
              <div className="flex gap-2">
                {order.status === 'pending' && (
                  <>
                    <Button size="sm" onClick={() => updateOrderStatus(order.id, 'preparing')} className="gradient-primary text-primary-foreground gap-1 shadow-sm">
                      <ShieldCheck className="w-3 h-3" /> Approve
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => updateOrderStatus(order.id, 'rejected')} className="gap-1 text-destructive border-destructive/30 hover:bg-destructive/10">
                      <XCircle className="w-3 h-3" /> Reject
                    </Button>
                  </>
                )}
                {order.status === 'preparing' && (
                  <Button size="sm" onClick={() => updateOrderStatus(order.id, 'cooking')} className="bg-orange-600 text-white gap-1 shadow-sm">
                    <ChefHat className="w-3 h-3" /> Move to Cooking
                  </Button>
                )}
                {order.status === 'cooking' && (
                  <Button size="sm" onClick={() => updateOrderStatus(order.id, 'packing')} className="bg-blue-600 text-white gap-1 shadow-sm">
                    <Package className="w-3 h-3" /> Move to Packing
                  </Button>
                )}
                {order.status === 'packing' && (
                  <Button size="sm" onClick={() => updateOrderStatus(order.id, 'ready')} className="bg-canteen-green text-canteen-green-foreground gap-1 shadow-sm">
                    <CheckCircle className="w-3 h-3" /> Mark Ready
                  </Button>
                )}
                {order.status === 'ready' && (
                  <Button size="sm" variant="outline" onClick={() => updateOrderStatus(order.id, 'completed')} className="gap-1">
                    <CheckCircle className="w-3 h-3" /> Complete
                  </Button>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    );
  };

  return (
    <div className="container py-6 px-4">
      <h1 className="font-display text-2xl text-gradient mb-6">Order Queue & Management</h1>

      {/* Queue Summary */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        <Card className="border-secondary/30">
          <CardContent className="p-4 text-center">
            <Clock className="w-6 h-6 mx-auto text-secondary mb-1" />
            <p className="font-display text-2xl text-secondary">{pendingOrders.length}</p>
            <p className="text-xs text-muted-foreground">Pending</p>
          </CardContent>
        </Card>
        <Card className="border-warning/30">
          <CardContent className="p-4 text-center">
            <ChefHat className="w-6 h-6 mx-auto text-warning mb-1" />
            <p className="font-display text-2xl text-warning">{activeOrders.length}</p>
            <p className="text-xs text-muted-foreground">In Kitchen</p>
          </CardContent>
        </Card>
        <Card className="border-canteen-green/30">
          <CardContent className="p-4 text-center">
            <CheckCircle className="w-6 h-6 mx-auto text-canteen-green mb-1" />
            <p className="font-display text-2xl text-canteen-green">{readyOrders.length}</p>
            <p className="text-xs text-muted-foreground">Ready</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <CheckCircle className="w-6 h-6 mx-auto text-muted-foreground mb-1" />
            <p className="font-display text-2xl">{completedOrders.length}</p>
            <p className="text-xs text-muted-foreground">Completed</p>
          </CardContent>
        </Card>
        <Card className="border-destructive/30">
          <CardContent className="p-4 text-center">
            <XCircle className="w-6 h-6 mx-auto text-destructive mb-1" />
            <p className="font-display text-2xl text-destructive">{rejectedOrders.length}</p>
            <p className="text-xs text-muted-foreground">Rejected</p>
          </CardContent>
        </Card>
      </div>

      {/* Live Queue */}
      {pendingOrders.length > 0 && (
        <Card className="mb-6 border-2 border-secondary/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center gap-2">
              <Clock className="w-5 h-5 text-secondary" /> Approval Queue
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {pendingOrders
                .sort((a, b) => a.placedAt.getTime() - b.placedAt.getTime())
                .map((order, i) => (
                  <motion.div
                    key={order.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="flex items-center justify-between p-3 rounded-xl bg-secondary/5 border border-secondary/20"
                  >
                    <div>
                      <span className="font-semibold text-sm">#{order.tokenNumber}</span>
                      <p className="text-xs text-muted-foreground">{order.items.map(c => c.item.name).join(', ').slice(0, 48)}</p>
                    </div>
                    <Button size="sm" onClick={() => updateOrderStatus(order.id, 'preparing')} className="gradient-primary text-primary-foreground h-7 text-xs">
                      Approve
                    </Button>
                  </motion.div>
                ))}
            </div>
          </CardContent>
        </Card>
      )}

      {activeOrders.length > 0 && (
        <Card className="mb-6 border-2 border-warning/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center gap-2">
              <ChefHat className="w-5 h-5 text-warning" /> Live Order Queue
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {activeOrders
                .sort((a, b) => a.placedAt.getTime() - b.placedAt.getTime())
                .map((order, i) => {
                  const elapsed = Math.round((Date.now() - order.placedAt.getTime()) / 1000 / 60);
                  return (
                    <motion.div
                      key={order.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.05 }}
                      className="flex items-center justify-between p-3 rounded-xl bg-warning/5 border border-warning/20"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-warning/20 flex items-center justify-center font-display text-warning text-sm">
                          {i + 1}
                        </div>
                        <div>
                          <span className="font-semibold text-sm">#{order.tokenNumber}</span>
                          <p className="text-xs text-muted-foreground">{order.items.map(c => c.item.name).join(', ').slice(0, 40)}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-xs text-muted-foreground">{elapsed}m</span>
                        {order.status === 'preparing' && (
                          <Button size="sm" onClick={() => updateOrderStatus(order.id, 'cooking')} className="bg-orange-600 text-white h-7 text-xs">
                            Cooking
                          </Button>
                        )}
                        {order.status === 'cooking' && (
                          <Button size="sm" onClick={() => updateOrderStatus(order.id, 'packing')} className="bg-blue-600 text-white h-7 text-xs">
                            Packing
                          </Button>
                        )}
                        {order.status === 'packing' && (
                          <Button size="sm" onClick={() => updateOrderStatus(order.id, 'ready')} className="bg-canteen-green text-canteen-green-foreground h-7 text-xs">
                            Ready
                          </Button>
                        )}
                      </div>
                    </motion.div>
                  );
                })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* All Orders Tabs */}
      <Tabs defaultValue="all">
        <TabsList className="mb-4">
          <TabsTrigger value="all">All ({orders.length})</TabsTrigger>
          <TabsTrigger value="pending">Pending ({pendingOrders.length})</TabsTrigger>
            <TabsTrigger value="preparing">Preparing ({orders.filter(o => o.status === 'preparing').length})</TabsTrigger>
            <TabsTrigger value="cooking">Cooking ({cookingOrders.length})</TabsTrigger>
            <TabsTrigger value="packing">Packing ({packingOrders.length})</TabsTrigger>
          <TabsTrigger value="ready">Ready ({readyOrders.length})</TabsTrigger>
          <TabsTrigger value="completed">Completed ({completedOrders.length})</TabsTrigger>
          <TabsTrigger value="rejected">Rejected ({rejectedOrders.length})</TabsTrigger>
        </TabsList>
        <TabsContent value="all">
          <div className="space-y-3">
            {sorted.map((order, i) => <OrderCard key={order.id} order={order} i={i} />)}
            {orders.length === 0 && <p className="text-center text-muted-foreground py-12">No orders yet</p>}
          </div>
        </TabsContent>
        <TabsContent value="pending">
          <div className="space-y-3">
            {pendingOrders.map((order, i) => <OrderCard key={order.id} order={order} i={i} />)}
            {pendingOrders.length === 0 && <p className="text-center text-muted-foreground py-8">No orders pending approval</p>}
          </div>
        </TabsContent>
        <TabsContent value="preparing">
          <div className="space-y-3">
            {orders.filter(o => o.status === 'preparing').map((order, i) => <OrderCard key={order.id} order={order} i={i} />)}
            {orders.filter(o => o.status === 'preparing').length === 0 && <p className="text-center text-muted-foreground py-8">No orders preparing</p>}
          </div>
        </TabsContent>
        <TabsContent value="cooking">
          <div className="space-y-3">
            {cookingOrders.map((order, i) => <OrderCard key={order.id} order={order} i={i} />)}
            {cookingOrders.length === 0 && <p className="text-center text-muted-foreground py-8">No orders in cooking</p>}
          </div>
        </TabsContent>
        <TabsContent value="packing">
          <div className="space-y-3">
            {packingOrders.map((order, i) => <OrderCard key={order.id} order={order} i={i} />)}
            {packingOrders.length === 0 && <p className="text-center text-muted-foreground py-8">No orders in packing</p>}
          </div>
        </TabsContent>
        <TabsContent value="ready">
          <div className="space-y-3">
            {readyOrders.map((order, i) => <OrderCard key={order.id} order={order} i={i} />)}
            {readyOrders.length === 0 && <p className="text-center text-muted-foreground py-8">No orders ready</p>}
          </div>
        </TabsContent>
        <TabsContent value="completed">
          <div className="space-y-3">
            {completedOrders.map((order, i) => <OrderCard key={order.id} order={order} i={i} />)}
            {completedOrders.length === 0 && <p className="text-center text-muted-foreground py-8">No completed orders</p>}
          </div>
        </TabsContent>
        <TabsContent value="rejected">
          <div className="space-y-3">
            {rejectedOrders.map((order, i) => <OrderCard key={order.id} order={order} i={i} />)}
            {rejectedOrders.length === 0 && <p className="text-center text-muted-foreground py-8">No rejected orders</p>}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AdminOrdersPage;
