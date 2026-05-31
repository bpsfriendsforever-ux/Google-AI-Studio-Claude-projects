import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Bell, Check, Trash2, X, Info, AlertCircle, MessageSquare } from 'lucide-react';
import { Notification } from '../types';

export const playNotificationSound = () => {
  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
    osc.frequency.setValueAtTime(880.00, ctx.currentTime + 0.08); // A5
    
    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.08, ctx.currentTime + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.45);
  } catch (e) {
    console.log('Audio interface not yet interacted or not supported', e);
  }
};

interface NotificationCenterProps {
  notifications: Notification[];
  onMarkAsRead: (id: string) => void;
  onClearAll: () => void;
  onDelete: (id: string) => void;
  activeToast: Notification | null;
  onCloseToast: () => void;
}

export default function NotificationCenter({
  notifications,
  onMarkAsRead,
  onClearAll,
  onDelete,
  activeToast,
  onCloseToast,
}: NotificationCenterProps) {
  const [isOpen, setIsOpen] = React.useState(false);
  const unreadCount = notifications.filter((n) => !n.read).length;

  // Auto close active toast after 4 seconds
  React.useEffect(() => {
    if (activeToast) {
      const timer = setTimeout(() => {
        onCloseToast();
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [activeToast, onCloseToast]);

  const getIcon = (type: Notification['type']) => {
    switch (type) {
      case 'status_change':
        return <AlertCircle id="icon-alert" className="w-5 h-5 text-sky-500" />;
      case 'chat':
        return <MessageSquare id="icon-chat" className="w-5 h-5 text-indigo-500" />;
      case 'booking_created':
        return <Check id="icon-check" className="w-5 h-5 text-emerald-500" />;
      default:
        return <Info id="icon-info" className="w-5 h-5 text-slate-500" />;
    }
  };

  return (
    <div className="relative z-40">
      {/* Toast Notification Container */}
      <div className="fixed top-4 right-4 z-50 pointer-events-none max-w-sm w-full space-y-2">
        <AnimatePresence>
          {activeToast && (
            <motion.div
              initial={{ opacity: 0, y: -20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="pointer-events-auto bg-white border border-brand-100 rounded-xl shadow-xl p-4 flex gap-3 items-start relative overflow-hidden"
              id={`toast-${activeToast.id}`}
            >
              {/* Progress bar representing lifetimer */}
              <motion.div
                initial={{ width: '100%' }}
                animate={{ width: '0%' }}
                transition={{ duration: 4, ease: 'linear' }}
                className="absolute bottom-0 left-0 h-1 bg-brand-500"
              />
              
              <div className="flex-shrink-0 p-1.5 bg-brand-50 rounded-lg">
                {getIcon(activeToast.type)}
              </div>
              
              <div className="flex-1 min-w-0 pr-4">
                <p className="text-sm font-semibold text-slate-900 leading-tight">
                  {activeToast.title}
                </p>
                <p className="text-xs text-slate-600 mt-1 leading-normal">
                  {activeToast.message}
                </p>
                <span className="text-[10px] text-slate-400 mt-1 block">
                  Automated Push Notification
                </span>
              </div>
              
              <button
                id="btn-close-toast"
                onClick={onCloseToast}
                className="flex-shrink-0 text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-50 transition-colors"
                aria-label="Close notification"
              >
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bell Icon & Dropdown Selector */}
      <button
        id="btn-bell-toggle"
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 text-slate-600 hover:text-brand-600 hover:bg-brand-50 rounded-xl transition-all duration-200 cursor-pointer"
        aria-label="Notifications"
      >
        <Bell className="w-6 h-6" />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-rose-500 text-white font-medium text-[10px] flex items-center justify-center rounded-full ring-2 ring-white">
            {unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown menu */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop for closing */}
            <div
              id="notifications-backdrop"
              className="fixed inset-0 z-40 cursor-default"
              onClick={() => setIsOpen(false)}
            />
            
            <motion.div
              initial={{ opacity: 0, y: 15, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 15, scale: 0.95 }}
              transition={{ duration: 0.15 }}
              className="absolute right-0 mt-2 w-80 md:w-96 bg-white border border-slate-100 rounded-2xl shadow-2xl z-50 overflow-hidden"
              id="notifications-dropdown"
            >
              <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-slate-900 text-sm">Automated Alerts</span>
                  {unreadCount > 0 && (
                    <span className="bg-brand-100 text-brand-700 text-xs px-2.5 py-0.5 rounded-full font-medium">
                      {unreadCount} new
                    </span>
                  )}
                </div>
                {notifications.length > 0 && (
                  <button
                    id="btn-clear-all"
                    onClick={onClearAll}
                    className="text-xs text-rose-500 hover:text-rose-700 font-medium transition-colors"
                  >
                    Clear all
                  </button>
                )}
              </div>

              <div className="max-h-80 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="p-8 text-center text-slate-400">
                    <Bell className="w-8 h-8 mx-auto stroke-[1.5] mb-2 text-slate-300" />
                    <p className="text-sm">No notifications yet</p>
                    <p className="text-xs mt-1 text-slate-400/80">Real-time alerts will appear here.</p>
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {notifications.map((notification) => (
                      <div
                        id={`notification-item-${notification.id}`}
                        key={notification.id}
                        className={`p-4 flex gap-3 transition-colors ${
                          notification.read ? 'bg-white' : 'bg-brand-50/20'
                        }`}
                      >
                        <div className="flex-shrink-0 mt-0.5">
                          {getIcon(notification.type)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-1">
                            <p className={`text-xs text-slate-800 leading-tight font-medium`}>
                              {notification.title}
                            </p>
                            <span className="text-[9px] text-slate-400 flex-shrink-0">
                              {new Date(notification.timestamp).toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 mt-1 leading-normal">
                            {notification.message}
                          </p>
                          
                          <div className="flex items-center gap-3 mt-2">
                            {!notification.read && (
                              <button
                                id={`mark-read-btn-${notification.id}`}
                                onClick={() => onMarkAsRead(notification.id)}
                                className="text-[10px] font-semibold text-brand-600 hover:text-brand-800 flex items-center gap-1"
                              >
                                Mark read
                              </button>
                            )}
                            <button
                              id={`delete-notif-btn-${notification.id}`}
                              onClick={() => onDelete(notification.id)}
                              className="text-[10px] font-semibold text-slate-400 hover:text-rose-500 flex items-center gap-1"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
