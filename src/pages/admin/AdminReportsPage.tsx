import { useMemo } from 'react';
import { useApp } from '@/context/AppContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { TrendingUp, TrendingDown, DollarSign, Package, Users, Star } from 'lucide-react';

const AdminReportsPage = () => {
  const { orders, menuItems, feedbacks } = useApp();

  const stats = useMemo(() => {
    const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);
    const totalOrders = orders.length;
    const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;
    const completedOrders = orders.filter(o => o.status === 'completed').length;
    const avgRating = orders.filter(o => o.rating).reduce((sum, o) => sum + (o.rating || 0), 0) / Math.max(1, orders.filter(o => o.rating).length);

    const completionRate = totalOrders > 0 ? (completedOrders / totalOrders) * 100 : 0;

    return { totalRevenue, totalOrders, avgOrderValue, completedOrders, avgRating, completionRate };
  }, [orders]);

  const peakHours = useMemo(() => {
    const byHour: Record<string, number> = {};
    orders.forEach(order => {
      const hour = order.placedAt.getHours();
      const bucket = `${hour.toString().padStart(2, '0')}:00`;
      byHour[bucket] = (byHour[bucket] ?? 0) + 1;
    });
    return Object.entries(byHour)
      .map(([hour, ordersCount]) => ({ hour, orders: ordersCount }))
      .sort((a, b) => b.orders - a.orders)
      .slice(0, 6);
  }, [orders]);

  const wastageEstimate = useMemo(() => {
    const soldByItem: Record<string, number> = {};
    orders.forEach(order => {
      order.items.forEach(ci => {
        soldByItem[ci.item.id] = (soldByItem[ci.item.id] ?? 0) + ci.quantity;
      });
    });

    return menuItems.map(item => {
      const sold = soldByItem[item.id] ?? 0;
      const projectedPrepared = Math.max(5, Math.ceil(sold * 1.15));
      const wasteUnits = Math.max(0, projectedPrepared - sold);
      const wasteValue = wasteUnits * item.price;
      return { name: item.name, sold, wasteUnits, wasteValue };
    }).sort((a, b) => b.wasteValue - a.wasteValue).slice(0, 5);
  }, [menuItems, orders]);

  // Daily revenue
  const dailyRevenue = useMemo(() => {
    const data: Record<string, number> = {};
    orders.forEach(order => {
      const date = order.placedAt.toLocaleDateString();
      data[date] = (data[date] || 0) + order.total;
    });
    return Object.entries(data).map(([date, revenue]) => ({ date, revenue: Math.round(revenue) }));
  }, [orders]);

  // Category breakdown
  const categoryStats = useMemo(() => {
    const categories = ['breakfast', 'lunch', 'snacks', 'beverages'] as const;
    return categories.map(cat => ({
      name: cat.charAt(0).toUpperCase() + cat.slice(1),
      value: orders.reduce((sum, o) => sum + o.items.filter(i => i.item.category === cat).length, 0),
      revenue: orders.reduce((sum, o) => sum + o.items.filter(i => i.item.category === cat).reduce((r, i) => r + i.item.price * i.quantity, 0), 0),
    }));
  }, [orders]);

  // Top items
  const topItems = useMemo(() => {
    const itemStats: Record<string, { name: string; count: number; revenue: number }> = {};
    orders.forEach(order => {
      order.items.forEach(item => {
        if (!itemStats[item.item.id]) {
          itemStats[item.item.id] = { name: item.item.name, count: 0, revenue: 0 };
        }
        itemStats[item.item.id].count += item.quantity;
        itemStats[item.item.id].revenue += item.item.price * item.quantity;
      });
    });
    return Object.values(itemStats).sort((a, b) => b.revenue - a.revenue).slice(0, 5);
  }, [orders]);

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444'];

  return (
    <div className="container py-6 px-4">
      <h1 className="font-display text-3xl text-gradient mb-6">Analytics & Reports</h1>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Total Revenue', value: `₹${stats.totalRevenue.toFixed(0)}`, icon: DollarSign, trend: '+12%' },
          { label: 'Total Orders', value: stats.totalOrders, icon: Package, trend: '+5%' },
          { label: 'Avg Order Value', value: `₹${stats.avgOrderValue.toFixed(0)}`, icon: TrendingUp, trend: '+3%' },
          { label: 'Avg Rating', value: `${stats.avgRating.toFixed(1)}/5`, icon: Star, trend: '+2%' },
          { label: 'Completion Rate', value: `${stats.completionRate.toFixed(1)}%`, icon: TrendingDown, trend: 'quality metric' },
        ].map((metric, i) => {
          const Icon = metric.icon;
          return (
            <Card key={i}>
              <CardContent className="pt-6">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">{metric.label}</p>
                    <p className="text-2xl font-bold">{metric.value}</p>
                  </div>
                  <div className="p-2 bg-primary/10 rounded">
                    <Icon className="w-5 h-5 text-primary" />
                  </div>
                </div>
                <p className="text-xs text-canteen-green mt-2">{metric.trend} from last month</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Daily Revenue Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Daily Revenue</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={dailyRevenue}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="revenue" stroke="#3b82f6" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Category Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Category Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie data={categoryStats} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80}>
                  {categoryStats.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Top Items */}
        <Card>
          <CardHeader>
            <CardTitle>Top 5 Items</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={topItems}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" tick={{ fontSize: 10 }} angle={-45} textAnchor="end" height={80} />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#3b82f6" name="Orders" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Category Revenue */}
        <Card>
          <CardHeader>
            <CardTitle>Revenue by Category</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={categoryStats}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="revenue" fill="#10b981" name="Revenue" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Summary Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Items Table */}
        <Card>
          <CardHeader>
            <CardTitle>Top Selling Items</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {topItems.map((item, i) => (
                <div key={i} className="flex items-center justify-between p-2 rounded bg-muted/50">
                  <div>
                    <p className="font-semibold">{item.name}</p>
                    <p className="text-xs text-muted-foreground">{item.count} orders</p>
                  </div>
                  <p className="font-bold">₹{item.revenue.toFixed(0)}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Category Stats */}
        <Card>
          <CardHeader>
            <CardTitle>Category Performance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {categoryStats.map((cat, i) => (
                <div key={i} className="flex items-center justify-between p-2 rounded bg-muted/50">
                  <div>
                    <p className="font-semibold">{cat.name}</p>
                    <p className="text-xs text-muted-foreground">{cat.value} items sold</p>
                  </div>
                  <p className="font-bold">₹{cat.revenue.toFixed(0)}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Peak Hours (Order Volume)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {peakHours.length === 0 && <p className="text-sm text-muted-foreground">Not enough data yet.</p>}
              {peakHours.map(slot => (
                <div key={slot.hour} className="flex items-center justify-between rounded bg-muted/50 p-2">
                  <span className="font-semibold">{slot.hour}</span>
                  <span className="text-sm text-muted-foreground">{slot.orders} orders</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Estimated Wastage (Top 5)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {wastageEstimate.map(row => (
                <div key={row.name} className="flex items-center justify-between rounded bg-muted/50 p-2">
                  <div>
                    <p className="font-semibold text-sm">{row.name}</p>
                    <p className="text-xs text-muted-foreground">Sold: {row.sold}, Est waste units: {row.wasteUnits}</p>
                  </div>
                  <p className="font-bold">₹{row.wasteValue.toFixed(0)}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AdminReportsPage;
