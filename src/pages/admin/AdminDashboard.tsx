import React, { useState, useEffect } from 'react';
import { Package, Clock, Users, TrendingUp, ShoppingBag, AlertCircle } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

interface Stats {
  totalProducts: number;
  activeQueues: number;
  todayQueueEntries: number;
  totalServices: number;
}

const AdminDashboard = () => {
  const [stats, setStats] = useState<Stats>({
    totalProducts: 0,
    activeQueues: 0,
    todayQueueEntries: 0,
    totalServices: 0
  });
  const [recentProducts, setRecentProducts] = useState<any[]>([]);
  const [recentQueues, setRecentQueues] = useState<any[]>([]);

  useEffect(() => {
    const fetchStats = async () => {
      // Fetch products count
      const { count: productsCount } = await supabase
        .from('products')
        .select('*', { count: 'exact', head: true })
        .eq('is_active', true);

      // Fetch today's queue entries
      const today = new Date().toISOString().split('T')[0];
      const { count: queueCount } = await supabase
        .from('queue_entries')
        .select('*', { count: 'exact', head: true })
        .gte('created_at', today);

      // Fetch waiting queues
      const { count: waitingCount } = await supabase
        .from('queue_entries')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'waiting');

      // Fetch services count
      const { count: servicesCount } = await supabase
        .from('services')
        .select('*', { count: 'exact', head: true })
        .eq('is_active', true);

      setStats({
        totalProducts: productsCount || 0,
        activeQueues: waitingCount || 0,
        todayQueueEntries: queueCount || 0,
        totalServices: servicesCount || 0
      });

      // Fetch recent products
      const { data: products } = await supabase
        .from('products')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(5);
      setRecentProducts(products || []);

      // Fetch recent queue entries
      const { data: queues } = await supabase
        .from('queue_entries')
        .select('*, services(name)')
        .order('created_at', { ascending: false })
        .limit(5);
      setRecentQueues(queues || []);
    };

    fetchStats();
  }, []);

  const statCards = [
    { icon: Package, label: 'Jami mahsulotlar', value: stats.totalProducts, color: 'bg-primary/10 text-primary' },
    { icon: Clock, label: 'Kutayotganlar', value: stats.activeQueues, color: 'bg-warning/10 text-warning' },
    { icon: Users, label: 'Bugungi navbatlar', value: stats.todayQueueEntries, color: 'bg-success/10 text-success' },
    { icon: ShoppingBag, label: 'Faol xizmatlar', value: stats.totalServices, color: 'bg-accent/10 text-accent' },
  ];

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('uz-UZ').format(price) + " so'm";
  };

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat, index) => (
          <div key={index} className="bg-card rounded-xl border border-border p-6">
            <div className="flex items-center gap-4">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${stat.color}`}>
                <stat.icon className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">{stat.label}</p>
                <p className="text-2xl font-bold">{stat.value}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Products */}
        <div className="bg-card rounded-xl border border-border">
          <div className="p-4 border-b border-border flex items-center justify-between">
            <h3 className="font-semibold">Oxirgi mahsulotlar</h3>
            <Package className="w-5 h-5 text-muted-foreground" />
          </div>
          <div className="p-4">
            {recentProducts.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <AlertCircle className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p>Hozircha mahsulotlar yo'q</p>
              </div>
            ) : (
              <div className="space-y-3">
                {recentProducts.map((product) => (
                  <div key={product.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50">
                    <div className="w-10 h-10 bg-muted rounded-lg flex items-center justify-center">
                      {product.image_url ? (
                        <img src={product.image_url} alt="" className="w-full h-full object-cover rounded-lg" />
                      ) : (
                        <Package className="w-5 h-5 text-muted-foreground" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{product.title}</p>
                      <p className="text-sm text-muted-foreground">{product.location}</p>
                    </div>
                    <p className="font-semibold text-primary">{formatPrice(product.price)}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Recent Queues */}
        <div className="bg-card rounded-xl border border-border">
          <div className="p-4 border-b border-border flex items-center justify-between">
            <h3 className="font-semibold">Oxirgi navbatlar</h3>
            <Clock className="w-5 h-5 text-muted-foreground" />
          </div>
          <div className="p-4">
            {recentQueues.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <AlertCircle className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p>Hozircha navbatlar yo'q</p>
              </div>
            ) : (
              <div className="space-y-3">
                {recentQueues.map((queue) => (
                  <div key={queue.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center font-bold ${
                      queue.status === 'waiting' ? 'bg-warning/10 text-warning' :
                      queue.status === 'serving' ? 'bg-success/10 text-success' :
                      'bg-muted text-muted-foreground'
                    }`}>
                      {queue.ticket_number}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{queue.full_name}</p>
                      <p className="text-sm text-muted-foreground">{queue.services?.name}</p>
                    </div>
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      queue.status === 'waiting' ? 'bg-warning/10 text-warning' :
                      queue.status === 'serving' ? 'bg-success/10 text-success' :
                      queue.status === 'completed' ? 'bg-primary/10 text-primary' :
                      'bg-muted text-muted-foreground'
                    }`}>
                      {queue.status === 'waiting' ? 'Kutmoqda' :
                       queue.status === 'serving' ? 'Xizmatda' :
                       queue.status === 'completed' ? 'Tugadi' : 'Bekor'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
