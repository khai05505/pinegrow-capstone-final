import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import { motion } from 'framer-motion';
import { Bell, Truck, AlertCircle, Info, Shield, ArrowLeft, X, CheckCircle2, MapPin, Filter } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatDistanceToNow } from 'date-fns';
import { toast } from 'sonner';

const NOTIFICATION_CONFIG = {
  shipped: {
    subtitle: 'Shipped',
    icon: Truck,
    bgColor: 'bg-emerald-50',
    badgeColor: 'bg-emerald-100 text-emerald-700',
    iconColor: 'text-emerald-600',
  },
  delivered: {
    subtitle: 'Delivered',
    icon: CheckCircle2,
    bgColor: 'bg-green-50',
    badgeColor: 'bg-green-100 text-green-700',
    iconColor: 'text-green-600',
  },
  action_required: {
    subtitle: 'Action Required',
    icon: AlertCircle,
    bgColor: 'bg-amber-50',
    badgeColor: 'bg-amber-100 text-amber-700',
    iconColor: 'text-amber-600',
  },
  price_alert: {
    subtitle: 'Information',
    icon: Info,
    bgColor: 'bg-blue-50',
    badgeColor: 'bg-blue-100 text-blue-700',
    iconColor: 'text-blue-600',
  },
  system: {
    subtitle: 'System',
    icon: Shield,
    bgColor: 'bg-slate-50',
    badgeColor: 'bg-slate-200 text-slate-700',
    iconColor: 'text-slate-600',
  },
};

const MALAYSIA_STATES = [
  'Johor', 'Kedah', 'Kelantan', 'Melaka', 'Negeri Sembilan',
  'Pahang', 'Penang', 'Perak', 'Selangor', 'Terengganu',
  'Sabah', 'Sarawak', 'KL', 'Labuan', 'Putrajaya'
];

export default function BuyerNotifications() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const [filterType, setFilterType] = useState('all');
  const [dismissedIds, setDismissedIds] = useState(new Set());

  // Fetch notifications for the current user
  const { data: notifications = [], isLoading } = useQuery({
    queryKey: ['buyer-notifications', user?.id],
    queryFn: () => base44.entities.Notification.filter({ 
      user_id: user?.id, 
      dismissed: false 
    }, '-created_date', 50),
  });

  // Mark as read mutation
  const markAsRead = useMutation({
    mutationFn: (id) => base44.entities.Notification.update(id, { read: true }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['buyer-notifications', user?.id] });
      queryClient.invalidateQueries({ queryKey: ['unread-notifications', user?.id] });
    },
  });

  // Subscribe to real-time notification updates
  useEffect(() => {
    if (!user?.id) return;

    const unsubscribe = base44.entities.Notification.subscribe((event) => {
      if (event.data?.user_id === user.id && !event.data?.dismissed) {
        // Force refetch to get latest notifications
        queryClient.invalidateQueries({ queryKey: ['buyer-notifications', user.id] });
      }
    });

    return unsubscribe;
  }, [user?.id, queryClient]);

  const handleDismiss = async (id) => {
    setDismissedIds(prev => new Set(prev).add(id));
    await base44.entities.Notification.update(id, { dismissed: true });
    queryClient.invalidateQueries({ queryKey: ['buyer-notifications', user?.id] });
  };

  const handleViewOffer = () => {
    navigate('/buyer/orders');
  };

  const handleMarkAsRead = (id) => {
    markAsRead.mutate(id);
  };

  // Filter notifications
  const filteredNotifications = notifications.filter(n => {
    if (!dismissedIds.has(n.id) && (filterType === 'all' || n.type === filterType)) {
      return true;
    }
    return false;
  });

  return (
    <div className="max-w-2xl mx-auto space-y-4 pb-6">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between">
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-primary hover:opacity-80">
          <ArrowLeft className="w-4 h-4" /> Back
        </button>
        <h1 className="text-2xl font-display font-bold text-foreground">Notifications</h1>
        <div className="w-8" />
      </motion.div>

      {/* Filters & Stats */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center justify-between">
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {['all', 'shipped', 'delivered', 'action_required', 'price_alert'].map(type => (
            <button
              key={type}
              onClick={() => setFilterType(type)}
              className={`flex-shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap ${
                filterType === type 
                  ? 'bg-primary text-white' 
                  : 'bg-muted text-muted-foreground hover:bg-muted/80'
              }`}
            >
              <Filter className="w-3 h-3 inline mr-1" />
              {type === 'all' ? 'All' : type.replace('_', ' ')}
            </button>
          ))}
        </div>
        {filteredNotifications.length > 0 && (
          <span className="text-xs text-muted-foreground flex-shrink-0">
            {filteredNotifications.length} {filterType === 'all' ? 'total' : filterType}
          </span>
        )}
      </motion.div>

      {/* Location hint for Malaysia */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-xs text-muted-foreground flex items-center gap-1 px-3 py-2 bg-muted/40 rounded-lg">
        <MapPin className="w-3 h-3" />
        <span>Your current location: <strong>Malaysia</strong></span>
      </motion.div>

      {/* Notifications List */}
      <div className="space-y-3">
        {isLoading ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex justify-center py-12"
          >
            <div className="w-8 h-8 border-3 border-primary/20 border-t-primary rounded-full animate-spin" />
          </motion.div>
        ) : filteredNotifications.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-12"
          >
            <Bell className="w-12 h-12 text-muted-foreground mx-auto mb-3 opacity-30" />
            <p className="text-muted-foreground">No {filterType === 'all' ? 'notifications' : filterType + ' notifications'} yet</p>
          </motion.div>
        ) : (
          filteredNotifications.map((notif, i) => {
            const config = NOTIFICATION_CONFIG[notif.type] || NOTIFICATION_CONFIG.system;
            const Icon = config.icon;
            const timestamp = formatDistanceToNow(new Date(notif.created_date), { addSuffix: true });
            
            return (
              <motion.div
                key={notif.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className={`${config.bgColor} rounded-2xl border border-border/40 p-4 ${notif.read ? 'opacity-70' : 'ring-1 ring-primary/20'}`}
              >
                <div className="flex gap-3">
                  {/* Icon */}
                  <div className={`w-10 h-10 rounded-xl ${config.bgColor} border-2 border-current flex items-center justify-center flex-shrink-0 ${config.iconColor}`}>
                    <Icon className="w-5 h-5" />
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <div className="min-w-0">
                        <p className={`text-xs font-bold px-2 py-0.5 rounded-full w-fit ${config.badgeColor}`}>
                          {config.subtitle}
                        </p>
                        <h3 className={`text-sm font-bold mt-1 ${notif.read ? 'text-muted-foreground' : 'text-foreground'}`}>
                          {notif.title}
                          {!notif.read && <span className="inline-block w-2 h-2 bg-primary rounded-full ml-2 align-middle" />}
                        </h3>
                      </div>
                      <span className="text-xs text-muted-foreground flex-shrink-0 whitespace-nowrap">{timestamp}</span>
                    </div>
                    <p className={`text-xs leading-relaxed ${notif.read ? 'text-muted-foreground' : 'text-muted-foreground'}`}>{notif.message}</p>

                    {/* Action Buttons */}
                    {(notif.type === 'action_required' || notif.type === 'delivered') && (
                      <div className="flex gap-2 mt-3">
                        {notif.type === 'action_required' && (
                          <>
                            <Button
                              onClick={() => {
                                handleMarkAsRead(notif.id);
                                handleViewOffer();
                              }}
                              className="text-xs h-8 px-3"
                            >
                              View Offer
                            </Button>
                            <button
                              onClick={() => handleDismiss(notif.id)}
                              className="text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors"
                            >
                              Dismiss
                            </button>
                          </>
                        )}
                        {notif.type === 'delivered' && (
                          <Button
                            onClick={() => {
                              handleMarkAsRead(notif.id);
                              navigate(`/buyer/orders/${notif.purchase_id}`);
                            }}
                            className="text-xs h-8 px-3"
                          >
                            Leave Review
                          </Button>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Close button for non-action notifications */}
                  {notif.type !== 'action_required' && (
                    <div className="flex gap-1 flex-shrink-0 mt-1">
                      {!notif.read && (
                        <button
                          onClick={() => handleMarkAsRead(notif.id)}
                          title="Mark as read"
                          className="text-muted-foreground hover:text-primary transition-colors"
                        >
                          <div className="w-2 h-2 rounded-full bg-primary" />
                        </button>
                      )}
                      <button
                        onClick={() => handleDismiss(notif.id)}
                        className="text-muted-foreground hover:text-foreground transition-colors"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })
        )}
      </div>

      {/* Promotional Banner - Malaysia specific */}
      {filteredNotifications.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: filteredNotifications.length * 0.05 + 0.1 }}
          className="relative h-40 rounded-2xl overflow-hidden cursor-pointer group"
        >
          <img
            src="https://images.unsplash.com/photo-1500382017468-7049fae79e23?w=500&h=300&fit=crop&q=80"
            alt="Farm Productivity Malaysia"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          <div className="absolute inset-0 bg-black/40 group-hover:bg-black/50 transition-colors" />
          <div className="absolute inset-0 flex flex-col justify-end p-4 text-white">
            <div className="flex items-center gap-1.5 mb-1">
              <MapPin className="w-3 h-3" />
              <span className="text-[10px] font-semibold opacity-90">Available across Malaysia</span>
            </div>
            <h3 className="font-display font-bold text-base leading-tight">Pineapple Quality Excellence</h3>
            <p className="text-xs text-white/80 mt-1">Fresh harvests from certified Malaysian farms delivered to your doorstep.</p>
          </div>
        </motion.div>
      )}

      {/* Empty state message */}
      {filteredNotifications.length === 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="text-center py-4 text-xs text-muted-foreground"
        >
          That's all for now
        </motion.div>
      )}
    </div>
  );
}