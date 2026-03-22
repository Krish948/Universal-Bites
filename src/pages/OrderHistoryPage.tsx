import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { useApp } from '@/context/AppContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Calendar,
  TrendingUp,
  Star,
  Download,
  Filter,
  ChefHat,
  CheckCircle,
  Clock,
  XCircle,
  Package,
} from 'lucide-react';

const OrderHistoryPage = () => {
  const { orders, user } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'preparing' | 'cooking' | 'packing' | 'ready' | 'completed' | 'rejected'>('all');
  const [dateRange, setDateRange] = useState<'all' | 'today' | 'week' | 'month'>('all');
  const [sortBy, setSortBy] = useState<'recent' | 'oldest' | 'highest' | 'lowest'>('recent');

  const myOrders = useMemo(() => {
    if (!user) return [];
    return orders.filter(order => {
      if (!order.orderedForEmail) return true;
      return order.orderedForEmail === user.email;
    });
  }, [orders, user]);

  const filteredOrders = useMemo(() => {
    let filtered = [...myOrders];

    // Status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(o => o.status === statusFilter);
    }

    // Date range filter
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
    const monthAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);

    if (dateRange !== 'all') {
      filtered = filtered.filter(o => {
        const orderDate = new Date(o.placedAt.getFullYear(), o.placedAt.getMonth(), o.placedAt.getDate());
        if (dateRange === 'today') return orderDate.getTime() === today.getTime();
        if (dateRange === 'week') return orderDate >= weekAgo;
        if (dateRange === 'month') return orderDate >= monthAgo;
        return true;
      });
    }

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(
        o =>
          o.tokenNumber.toString().includes(searchTerm) ||
          o.items.some(i => i.item.name.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    // Sorting
    filtered.sort((a, b) => {
      if (sortBy === 'recent') return b.placedAt.getTime() - a.placedAt.getTime();
      if (sortBy === 'oldest') return a.placedAt.getTime() - b.placedAt.getTime();
      if (sortBy === 'highest') return b.total - a.total;
      if (sortBy === 'lowest') return a.total - b.total;
      return 0;
    });

    return filtered;
  }, [myOrders, statusFilter, dateRange, searchTerm, sortBy]);

  const stats = {
    totalOrders: myOrders.length,
    totalSpent: myOrders.reduce((sum, o) => sum + o.total, 0),
    avgRating: myOrders.filter(o => o.rating).reduce((sum, o) => sum + (o.rating || 0), 0) / Math.max(1, myOrders.filter(o => o.rating).length),
    completed: myOrders.filter(o => o.status === 'completed').length,
  };

  const exportCSV = () => {
    const headers = ['Order#', 'Date', 'Items', 'Total', 'Status', 'Rating'];
    const rows = filteredOrders.map(o => [
      o.tokenNumber,
      o.placedAt.toLocaleString(),
      o.items.map(i => `${i.item.name}(x${i.quantity})`).join('; '),
      `₹${o.total}`,
      o.status,
      o.rating || 'N/A',
    ]);

    const csv = [headers, ...rows].map(row => row.map(cell => `"${cell}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `order-history-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  if (myOrders.length === 0) {
    return (
      <div className="container py-16 text-center">
        <div className="text-6xl mb-4">📊</div>
        <h2 className="font-display text-2xl mb-2">No Order History</h2>
        <p className="text-muted-foreground">Place your first order to see history!</p>
      </div>
    );
  }

  return (
    <div className="container py-6 px-4">
      <h1 className="font-display text-3xl text-gradient mb-6">Order History</h1>

      {/* Statistics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Total Orders', value: stats.totalOrders, icon: '📊' },
          { label: 'Total Spent', value: `₹${stats.totalSpent.toFixed(0)}`, icon: '💰' },
          { label: 'Avg Rating', value: stats.avgRating.toFixed(1), icon: '⭐' },
          { label: 'Completed', value: stats.completed, icon: '✅' },
        ].map((stat, i) => (
          <Card key={i}>
            <CardContent className="pt-6">
              <div className="text-2xl mb-1">{stat.icon}</div>
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className="text-xs text-muted-foreground">{stat.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="w-4 h-4" />
            Filters
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Input
              placeholder="Search by order number or item..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
            <Select value={statusFilter} onValueChange={(v: any) => setStatusFilter(v)}>
              <SelectTrigger>
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending Approval</SelectItem>
                <SelectItem value="preparing">Preparing</SelectItem>
                <SelectItem value="cooking">Cooking</SelectItem>
                <SelectItem value="packing">Packing</SelectItem>
                <SelectItem value="ready">Ready</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>
            <Select value={dateRange} onValueChange={(v: any) => setDateRange(v)}>
              <SelectTrigger>
                <SelectValue placeholder="Date Range" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Time</SelectItem>
                <SelectItem value="today">Today</SelectItem>
                <SelectItem value="week">This Week</SelectItem>
                <SelectItem value="month">This Month</SelectItem>
              </SelectContent>
            </Select>
            <Select value={sortBy} onValueChange={(v: any) => setSortBy(v)}>
              <SelectTrigger>
                <SelectValue placeholder="Sort By" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="recent">Most Recent</SelectItem>
                <SelectItem value="oldest">Oldest First</SelectItem>
                <SelectItem value="highest">Highest Amount</SelectItem>
                <SelectItem value="lowest">Lowest Amount</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button onClick={exportCSV} className="mt-4 gap-2" variant="outline">
            <Download className="w-4 h-4" />
            Export CSV
          </Button>
        </CardContent>
      </Card>

      {/* Orders List */}
      <div className="space-y-4">
        {filteredOrders.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            No orders match your filters
          </div>
        ) : (
          filteredOrders.map((order, i) => (
            <motion.div
              key={order.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="bg-card rounded-xl border p-4 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-bold text-lg">Order #{order.tokenNumber}</h3>
                  <p className="text-sm text-muted-foreground">
                    {order.placedAt.toLocaleString()}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <Badge
                    variant={
                      order.status === 'completed'
                        ? 'default'
                        : order.status === 'ready'
                          ? 'secondary'
                          : 'outline'
                    }
                    className="flex items-center gap-1"
                  >
                    {order.status === 'completed' && <CheckCircle className="w-3 h-3" />}
                    {order.status === 'ready' && <CheckCircle className="w-3 h-3" />}
                    {order.status === 'pending' && <Clock className="w-3 h-3" />}
                    {order.status === 'preparing' && <ChefHat className="w-3 h-3" />}
                    {order.status === 'cooking' && <ChefHat className="w-3 h-3" />}
                    {order.status === 'packing' && <Package className="w-3 h-3" />}
                    {order.status === 'rejected' && <XCircle className="w-3 h-3" />}
                    {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                  </Badge>
                  <span className="font-bold">₹{order.total.toFixed(2)}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-3 text-sm">
                <div>
                  <span className="text-muted-foreground">Queue:</span>
                  <span className="ml-2 font-semibold">#{order.queuePosition}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Est. Time:</span>
                  <span className="ml-2 font-semibold">{order.estimatedTime}min</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Items:</span>
                  <span className="ml-2 font-semibold">{order.items.length}</span>
                </div>
                {order.discount > 0 && (
                  <div>
                    <span className="text-muted-foreground">Discount:</span>
                    <span className="ml-2 font-semibold text-canteen-green">-₹{order.discount}</span>
                  </div>
                )}
              </div>

              <div className="text-sm mb-3">
                <p className="text-muted-foreground mb-1">Items:</p>
                <div className="flex flex-wrap gap-1">
                  {order.items.map(item => (
                    <Badge key={item.item.id} variant="outline" className="text-xs">
                      {item.item.name} x{item.quantity}
                    </Badge>
                  ))}
                </div>
              </div>

              {order.rating && (
                <div className="flex items-center gap-2 text-sm">
                  <Star className="w-4 h-4 fill-yellow-500 text-yellow-500" />
                  <span>{order.rating}/5 - {order.review}</span>
                </div>
              )}
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
};

export default OrderHistoryPage;
