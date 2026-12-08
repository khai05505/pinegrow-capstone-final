import React, { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/lib/AuthContext';
import { base44 } from '@/api/base44Client';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts';
import { motion } from 'framer-motion';
import { TrendingUp, Users, DollarSign, Package } from 'lucide-react';
import { format } from 'date-fns';

export default function TransactionSummary() {
  const { user } = useAuth();

  const { data: purchases = [] } = useQuery({
    queryKey: ['farmer-purchases', user?.id],
    queryFn: () => base44.entities.Purchase.filter({ farmer_id: user?.id }, '-created_date', 500),
    enabled: !!user?.id,
  });

  const { data: buyers = [] } = useQuery({
    queryKey: ['all-buyers'],
    queryFn: () => base44.entities.User.list(),
  });
  const buyerMap = Object.fromEntries(buyers.map(b => [b.id, b]));

  // Calculate yearly sales chart data
  const yearlySales = useMemo(() => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const data = months.map((month, i) => ({ month, sales: 0, orders: 0 }));

    purchases.forEach(p => {
      if (p.created_date && p.status !== 'cancelled') {
        const date = new Date(p.created_date);
        const monthIdx = date.getMonth();
        data[monthIdx].sales += p.total_amount || 0;
        data[monthIdx].orders += 1;
      }
    });

    return data;
  }, [purchases]);

  // Calculate top repeat buyers
  const topBuyers = useMemo(() => {
    const buyerStats = {};
    purchases.forEach(p => {
      if (p.status !== 'cancelled') {
        if (!buyerStats[p.buyer_id]) {
          buyerStats[p.buyer_id] = { count: 0, total: 0, id: p.buyer_id };
        }
        buyerStats[p.buyer_id].count += 1;
        buyerStats[p.buyer_id].total += p.total_amount || 0;
      }
    });

    return Object.values(buyerStats)
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);
  }, [purchases]);

  // KPI calculations
  const totalSales = purchases
    .filter(p => p.status !== 'cancelled')
    .reduce((sum, p) => sum + (p.total_amount || 0), 0);
  const totalOrders = purchases.filter(p => p.status !== 'cancelled').length;
  const avgOrderValue = totalOrders > 0 ? totalSales / totalOrders : 0;

  return (
    <div className="space-y-4 pb-8">
      <div>
        <h1 className="text-2xl font-display font-bold">Transaction Summary</h1>
        <p className="text-sm text-muted-foreground mt-1">Sales overview and buyer analytics</p>
      </div>

      {/* KPI Cards */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="grid grid-cols-2 lg:grid-cols-4 gap-3"
      >
        <Card className="p-4 rounded-2xl glass-card">
          <div className="w-8 h-8 rounded-xl bg-primary/10 flex items-center justify-center mb-2">
            <DollarSign className="w-4 h-4 text-primary" />
          </div>
          <p className="text-xs text-muted-foreground">Total Sales</p>
          <p className="text-xl font-display font-bold text-foreground mt-1">RM{totalSales.toFixed(2)}</p>
        </Card>

        <Card className="p-4 rounded-2xl glass-card">
          <div className="w-8 h-8 rounded-xl bg-blue-100 flex items-center justify-center mb-2">
            <Package className="w-4 h-4 text-blue-600" />
          </div>
          <p className="text-xs text-muted-foreground">Orders</p>
          <p className="text-xl font-display font-bold text-foreground mt-1">{totalOrders}</p>
        </Card>

        <Card className="p-4 rounded-2xl glass-card">
          <div className="w-8 h-8 rounded-xl bg-purple-100 flex items-center justify-center mb-2">
            <TrendingUp className="w-4 h-4 text-purple-600" />
          </div>
          <p className="text-xs text-muted-foreground">Avg Order</p>
          <p className="text-xl font-display font-bold text-foreground mt-1">RM{avgOrderValue.toFixed(2)}</p>
        </Card>

        <Card className="p-4 rounded-2xl glass-card">
          <div className="w-8 h-8 rounded-xl bg-emerald-100 flex items-center justify-center mb-2">
            <Users className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-xs text-muted-foreground">Unique Buyers</p>
          <p className="text-xl font-display font-bold text-foreground mt-1">{topBuyers.length}</p>
        </Card>
      </motion.div>

      {/* Yearly Sales Chart */}
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }}>
        <Card className="p-4 rounded-2xl glass-card">
          <h2 className="font-display font-bold text-base mb-4">Yearly Sales Trend</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={yearlySales}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="var(--muted-foreground)" />
              <YAxis tick={{ fontSize: 12 }} stroke="var(--muted-foreground)" />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'var(--card)',
                  border: '1px solid var(--border)',
                  borderRadius: '8px',
                }}
                formatter={(value) => [`RM${value.toFixed(2)}`, 'Sales']}
              />
              <Legend />
              <Bar dataKey="sales" fill="var(--chart-1)" radius={[4, 4, 0, 0]} name="Sales (RM)" />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </motion.div>

      {/* Orders per Month Chart */}
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
        <Card className="p-4 rounded-2xl glass-card">
          <h2 className="font-display font-bold text-base mb-4">Orders per Month</h2>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={yearlySales}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="var(--muted-foreground)" />
              <YAxis tick={{ fontSize: 12 }} stroke="var(--muted-foreground)" />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'var(--card)',
                  border: '1px solid var(--border)',
                  borderRadius: '8px',
                }}
                formatter={(value) => [value, 'Orders']}
              />
              <Line
                type="monotone"
                dataKey="orders"
                stroke="var(--chart-2)"
                dot={{ fill: 'var(--chart-2)', r: 4 }}
                name="Orders"
                strokeWidth={2}
              />
            </LineChart>
          </ResponsiveContainer>
        </Card>
      </motion.div>

      {/* Top Repeat Buyers */}
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12 }}>
        <Card className="rounded-2xl glass-card overflow-hidden">
          <div className="p-4 border-b border-border/40">
            <h2 className="font-display font-bold text-base">Top Repeat Buyers</h2>
          </div>
          {topBuyers.length === 0 ? (
            <div className="p-8 text-center">
              <Users className="w-10 h-10 text-muted-foreground/30 mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">No purchase history yet</p>
            </div>
          ) : (
            <div className="divide-y divide-border/40">
              {topBuyers.map((buyer, i) => {
                const buyerInfo = buyerMap[buyer.id];
                return (
                  <motion.div
                    key={buyer.id}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="p-4 flex items-center justify-between hover:bg-accent/30 transition-colors"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold">{buyerInfo?.full_name || 'Unknown Buyer'}</p>
                      <p className="text-xs text-muted-foreground">{buyerInfo?.email || '—'}</p>
                    </div>
                    <div className="flex items-center gap-3 ml-4">
                      <div className="text-right">
                        <p className="text-sm font-bold text-primary">{buyer.count}</p>
                        <p className="text-xs text-muted-foreground">orders</p>
                      </div>
                      <Badge variant="secondary" className="text-xs">
                        RM{buyer.total.toFixed(2)}
                      </Badge>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </Card>
      </motion.div>
    </div>
  );
}