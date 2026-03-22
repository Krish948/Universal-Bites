import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle, CheckCircle, Info, X } from 'lucide-react';

export interface Notification {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info' | 'warning';
  duration?: number;
}

interface NotificationCenterProps {
  notifications: Notification[];
  onDismiss: (id: string) => void;
}

const typeConfig = {
  success: { icon: CheckCircle, bgColor: 'bg-green-500', textColor: 'text-green-500' },
  error: { icon: AlertCircle, bgColor: 'bg-red-500', textColor: 'text-red-500' },
  info: { icon: Info, bgColor: 'bg-blue-500', textColor: 'text-blue-500' },
  warning: { icon: AlertCircle, bgColor: 'bg-yellow-500', textColor: 'text-yellow-500' },
};

export const NotificationCenter = ({ notifications, onDismiss }: NotificationCenterProps) => {
  return (
    <div className="fixed top-4 right-4 z-50 flex flex-col gap-2 pointer-events-none">
      <AnimatePresence>
        {notifications.map(notif => {
          const config = typeConfig[notif.type];
          const Icon = config.icon;

          return (
            <motion.div
              key={notif.id}
              initial={{ opacity: 0, y: -20, x: 100 }}
              animate={{ opacity: 1, y: 0, x: 0 }}
              exit={{ opacity: 0, y: -20, x: 100 }}
              transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              className="pointer-events-auto"
            >
              <div className={`${config.bgColor} bg-opacity-90 text-white rounded-lg p-4 flex items-start gap-3 shadow-lg max-w-sm backdrop-blur-sm`}>
                <Icon className="w-5 h-5 flex-shrink-0 mt-0.5" />
                <p className="text-sm flex-1">{notif.message}</p>
                <button
                  onClick={() => onDismiss(notif.id)}
                  className="text-white/70 hover:text-white flex-shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
};

export const useNotifications = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);

  const addNotification = (message: string, type: Notification['type'] = 'info', duration = 3000) => {
    const id = `notif-${Date.now()}`;
    const notif: Notification = { id, message, type, duration };

    setNotifications(prev => [...prev, notif]);

    if (duration > 0) {
      setTimeout(() => removeNotification(id), duration);
    }

    return id;
  };

  const removeNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  return { notifications, addNotification, removeNotification };
};
