import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Wrench,
  Car,
  Bell,
  CheckCircle,
  HelpCircle,
  Shield,
  Activity,
  User,
  Users,
  Grid,
  MapPin,
  Settings,
  Menu,
  ChevronRight,
  Sparkles,
  Info
} from 'lucide-react';
import {
  INITIAL_VEHICLES,
  AVAILABLE_SERVICES,
  INITIAL_BOOKINGS,
  INITIAL_CHAT_MESSAGES,
  INITIAL_NOTIFICATIONS
} from './initialData';
import { Vehicle, Booking, ChatMessage, Notification, BookingStatus, Part } from './types';
import NotificationCenter, { playNotificationSound } from './components/NotificationCenter';
import CustomerDashboard from './components/CustomerDashboard';
import MechanicPortal from './components/MechanicPortal';

export default function App() {
  // Load States from LocalStorage or Fallback
  const [vehicles, setVehicles] = React.useState<Vehicle[]>(() => {
    const saved = localStorage.getItem('wheelie_vehicles');
    return saved ? JSON.parse(saved) : INITIAL_VEHICLES;
  });

  const [bookings, setBookings] = React.useState<Booking[]>(() => {
    const saved = localStorage.getItem('wheelie_bookings');
    return saved ? JSON.parse(saved) : INITIAL_BOOKINGS;
  });

  const [chatMessages, setChatMessages] = React.useState<ChatMessage[]>(() => {
    const saved = localStorage.getItem('wheelie_chat_messages');
    return saved ? JSON.parse(saved) : INITIAL_CHAT_MESSAGES;
  });

  const [notifications, setNotifications] = React.useState<Notification[]>(() => {
    const saved = localStorage.getItem('wheelie_notifications');
    return saved ? JSON.parse(saved) : INITIAL_NOTIFICATIONS;
  });

  // Active Role Switcher
  const [role, setRole] = React.useState<'customer' | 'mechanic'>('customer');
  
  // Real-time toast state
  const [activeToast, setActiveToast] = React.useState<Notification | null>(null);

  // Sync to LocalStorage
  React.useEffect(() => {
    localStorage.setItem('wheelie_vehicles', JSON.stringify(vehicles));
  }, [vehicles]);

  React.useEffect(() => {
    localStorage.setItem('wheelie_bookings', JSON.stringify(bookings));
  }, [bookings]);

  React.useEffect(() => {
    localStorage.setItem('wheelie_chat_messages', JSON.stringify(chatMessages));
  }, [chatMessages]);

  React.useEffect(() => {
    localStorage.setItem('wheelie_notifications', JSON.stringify(notifications));
  }, [notifications]);

  // Raise Notification helper
  const raisePushNotification = (
    bookingId: string,
    title: string,
    message: string,
    type: Notification['type']
  ) => {
    const newNotif: Notification = {
      id: `n_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      bookingId,
      title,
      message,
      read: false,
      timestamp: new Date().toISOString(),
      type
    };

    setNotifications((prev) => [newNotif, ...prev]);
    setActiveToast(newNotif);
    playNotificationSound();
  };

  // Actions Callbacks
  const handleAddVehicle = (newV: Omit<Vehicle, 'id'>) => {
    const vehicle: Vehicle = {
      id: `v_${Date.now()}`,
      ...newV
    };
    setVehicles((prev) => [vehicle, ...prev]);
    raisePushNotification(
      'system',
      'Vehicle Added! 🚘',
      `Your ${vehicle.year} ${vehicle.make} ${vehicle.model} has been registered to your Wheelie garage.`,
      'system'
    );
  };

  const handleAddBooking = (newB: Omit<Booking, 'id' | 'status' | 'partsUsed' | 'totalAmount' | 'createdAt'>) => {
    const booking: Booking = {
      id: `b_${Date.now()}`,
      status: 'Pending Approval',
      partsUsed: [],
      totalAmount: newB.basePrice,
      createdAt: new Date().toISOString(),
      ...newB
    };

    setBookings((prev) => [booking, ...prev]);

    const matchingVehicle = vehicles.find(v => v.id === booking.vehicleId);
    const vehicleName = matchingVehicle ? `${matchingVehicle.make} ${matchingVehicle.model}` : 'registered vehicle';

    raisePushNotification(
      booking.id,
      'Booking Scheduled! 📅',
      `Your "${booking.serviceType}" service request for the ${vehicleName} was sent to workshop technicians.`,
      'booking_created'
    );
  };

  const handleUpdateStatus = (bookingId: string, status: BookingStatus) => {
    setBookings((prev) =>
      prev.map((b) => {
        if (b.id === bookingId) {
          const partsCost = b.partsUsed.reduce((acc, p) => acc + p.price * p.quantity, 0);
          return {
            ...b,
            status,
            totalAmount: b.basePrice + partsCost
          };
        }
        return b;
      })
    );

    const booking = bookings.find((b) => b.id === bookingId);
    if (booking) {
      const matchingVehicle = vehicles.find((v) => v.id === booking.vehicleId);
      const carLabel = matchingVehicle ? `${matchingVehicle.make} ${matchingVehicle.model}` : 'your vehicle';
      
      let msg = `Your ${carLabel} status updated to: ${status}.`;
      if (status === 'In Progress') msg = `Technician Alex Rivera has started physical diagnostics on your ${carLabel}.`;
      if (status === 'Testing') msg = `Electrical testing and road safety clearance tests are underway.`;
      if (status === 'Ready for Pickup') msg = `Your ${carLabel} repair is finalized! Feel free to pick it up.`;
      if (status === 'Completed') msg = `Workshop receipt issued. Service ticket WO-${bookingId.toUpperCase()} completed successfully.`;

      raisePushNotification(bookingId, `Work Order Status: ${status}`, msg, 'status_change');

      // Automated client-side driver simulation: responding naturally to some status triggers to keep chat energetic
      if (status === 'Ready for Pickup') {
        setTimeout(() => {
          const autoMsg: ChatMessage = {
            id: `c_auto_${Date.now()}`,
            bookingId,
            sender: 'customer',
            senderName: 'Client (Driver)',
            text: 'Amazing! Thank you so much Alex. I’m heading to the workshop now to pick up my vehicle.',
            timestamp: new Date().toISOString()
          };
          setChatMessages((prev) => [...prev, autoMsg]);
          raisePushNotification(bookingId, 'Feedback from Driver 💬', 'Client sent a pickup confirmation message.', 'chat');
        }, 1800);
      }
    }
  };

  const handleUpdateMechanicNote = (bookingId: string, note: string) => {
    setBookings((prev) =>
      prev.map((b) => (b.id === bookingId ? { ...b, mechanicNote: note } : b))
    );

    raisePushNotification(
      bookingId,
      'Technician Note Added',
      `Mechanic Alex Rivera added diagnostic findings: "${note.substring(0, 40)}${note.length > 40 ? '...' : ''}"`,
      'status_change'
    );
  };

  const handleAddPart = (bookingId: string, newP: Omit<Part, 'id'>) => {
    const part: Part = {
      id: `p_${Date.now()}`,
      ...newP
    };

    setBookings((prev) =>
      prev.map((b) => {
        if (b.id === bookingId) {
          const updatedParts = [...b.partsUsed, part];
          const partsCost = updatedParts.reduce((acc, p) => acc + p.price * p.quantity, 0);
          return {
            ...b,
            partsUsed: updatedParts,
            totalAmount: b.basePrice + partsCost
          };
        }
        return b;
      })
    );

    raisePushNotification(
      bookingId,
      'Item Added to Invoice ⚙️',
      `Alex Rivera appended: ${part.name} (+$${part.price * part.quantity}) to billings.`,
      'status_change'
    );
  };

  const handleRemovePart = (bookingId: string, partId: string) => {
    setBookings((prev) =>
      prev.map((b) => {
        if (b.id === bookingId) {
          const updatedParts = b.partsUsed.filter((p) => p.id !== partId);
          const partsCost = updatedParts.reduce((acc, p) => acc + p.price * p.quantity, 0);
          return {
            ...b,
            partsUsed: updatedParts,
            totalAmount: b.basePrice + partsCost
          };
        }
        return b;
      })
    );

    raisePushNotification(
      bookingId,
      'Item removed',
      'An invoice component was removed by the technician.',
      'status_change'
    );
  };

  const handleAddChatMessage = (bookingId: string, text: string) => {
    const senderName = role === 'customer' ? 'Bps Friends' : 'Alex Rivera (Mechanic)';
    const sender = role;
    
    const msg: ChatMessage = {
      id: `msg_${Date.now()}`,
      bookingId,
      sender,
      senderName,
      text,
      timestamp: new Date().toISOString()
    };

    setChatMessages((prev) => [...prev, msg]);

    // Send the notification representation
    if (role === 'customer') {
      raisePushNotification(
        bookingId,
        'Client Message Sent',
        `You texted Mechanic Alex: "${text.substring(0, 45)}"`,
        'chat'
      );

      // Automated simulating of Mechanic reaction
      setTimeout(() => {
        const reactions = [
          "Perfect! I will review that detail right away.",
          "Noted. I’ve added this notice to our workstation database.",
          "Sure thing, I'm already on it. I will keep you posted immediately.",
          "I will handle that immediately and run the scanning check."
        ];
        const randomReact = reactions[Math.floor(Math.random() * reactions.length)];
        
        const autoMechMsg: ChatMessage = {
          id: `msg_auto_${Date.now()}`,
          bookingId,
          sender: 'mechanic',
          senderName: 'Alex Rivera (Mechanic)',
          text: randomReact,
          timestamp: new Date().toISOString()
        };
        setChatMessages((prev) => [...prev, autoMechMsg]);
        raisePushNotification(bookingId, 'New Chat from Alex Rivera 💬', randomReact, 'chat');
      }, 2000);

    } else {
      raisePushNotification(
        bookingId,
        'Mechanic Message Sent',
        `You texted the driver: "${text.substring(0, 45)}"`,
        'chat'
      );
    }
  };

  const handleClaimJob = (bookingId: string) => {
    setBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId
          ? {
              ...b,
              mechanicId: 'm1',
              mechanicName: 'Alex Rivera',
              status: 'Approved'
            }
          : b
      )
    );

    raisePushNotification(
      bookingId,
      'Job Claimed by Alex 🔧',
      'Alex Rivera took responsibility for your service request and changed state to Approved.',
      'status_change'
    );
  };

  const handleAddReview = (bookingId: string, rating: number, review: string) => {
    setBookings((prev) =>
      prev.map((b) => (b.id === bookingId ? { ...b, rating, review } : b))
    );

    raisePushNotification(
      bookingId,
      'Review received! 🙏',
      'The driver left a review. Feedback was loaded to the dashboard logs.',
      'system'
    );
  };

  // Notification center clear/delete buttons
  const handleMarkAsRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const handleClearAllNotifs = () => {
    setNotifications([]);
  };

  const handleDeleteNotif = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between font-sans antialiased text-slate-800" id="main-root">
      
      {/* Main Top Header Navigation */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-sky-100 shadow-xs px-4 py-3 sm:px-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          
          {/* Logo Name */}
          <div className="flex items-center gap-2" id="header-logo">
            <div className="w-10 h-10 bg-brand-500 rounded-2xl flex items-center justify-center text-white shadow-md shadow-brand-100 relative overflow-hidden">
              <div className="absolute inset-0 bg-linear-to-tr from-brand-600 to-brand-400 opacity-90" />
              <Wrench className="w-5 h-5 relative z-10 animate-spin-slow text-white" />
            </div>
            <div>
              <h1 className="text-xl font-black text-slate-900 tracking-tight" id="logo-title">
                wheelie<span className="text-brand-500 font-medium">.</span>
              </h1>
              <span className="text-[9px] uppercase font-bold text-slate-400 tracking-widest block -mt-1">
                Workshop & Booking
              </span>
            </div>
          </div>

          {/* Quick Info status label */}
          <div className="hidden lg:flex items-center gap-2 bg-slate-100/50 px-3.5 py-1.5 rounded-full border border-slate-200/50">
            <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-ping" />
            <span className="text-[10px] font-bold text-slate-600">Simulating live connection</span>
          </div>

          {/* Combined Role Mode controller & Bell */}
          <div className="flex items-center gap-4">
            
            {/* Dual Role Toggle buttons */}
            <div className="bg-sky-50 p-1 rounded-xl flex items-center gap-1 border border-sky-100" id="role-selector-rails">
              <button
                id="btn-role-customer"
                onClick={() => setRole('customer')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] sm:text-xs font-bold transition-all duration-200 cursor-pointer ${
                  role === 'customer'
                    ? 'bg-brand-500 text-white shadow-md'
                    : 'text-slate-600 hover:text-brand-600'
                }`}
              >
                <Car className="w-3.5 h-3.5" />
                <span>Driver</span>
              </button>
              <button
                id="btn-role-mechanic"
                onClick={() => setRole('mechanic')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] sm:text-xs font-bold transition-all duration-200 cursor-pointer ${
                  role === 'mechanic'
                    ? 'bg-brand-500 text-white shadow-md'
                    : 'text-slate-600 hover:text-brand-600'
                }`}
              >
                <Wrench className="w-3.5 h-3.5" />
                <span>Mechanic</span>
              </button>
            </div>

            {/* Notification Bell */}
            <NotificationCenter
              notifications={notifications}
              onMarkAsRead={handleMarkAsRead}
              onClearAll={handleClearAllNotifs}
              onDelete={handleDeleteNotif}
              activeToast={activeToast}
              onCloseToast={() => setActiveToast(null)}
            />
          </div>

        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 py-8 sm:px-6 relative">
        <AnimatePresence mode="wait">
          {role === 'customer' ? (
            <motion.div
              key="customer-panel"
              initial={{ opacity: 0, x: -15 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 15 }}
              transition={{ duration: 0.2 }}
            >
              <div className="mb-6 p-4 bg-brand-50 border border-brand-100 rounded-3xl text-left">
                <p className="text-xs text-brand-900 leading-relaxed flex items-start gap-2">
                  <span className="bg-brand-500 text-white w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">💡</span>
                  <span>
                    <strong>Driver Workspace:</strong> Add products to your garage, schedule high-performance diagnostics, monitor repairs, review diagnostic files, and write messages to technicians.
                  </span>
                </p>
              </div>
              <CustomerDashboard
                vehicles={vehicles}
                bookings={bookings}
                availableServices={AVAILABLE_SERVICES}
                chatMessages={chatMessages}
                onAddVehicle={handleAddVehicle}
                onAddBooking={handleAddBooking}
                onAddChatMessage={handleAddChatMessage}
                onAddReview={handleAddReview}
              />
            </motion.div>
          ) : (
            <motion.div
              key="mechanic-panel"
              initial={{ opacity: 0, x: 15 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -15 }}
              transition={{ duration: 0.2 }}
            >
              <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-3xl text-left">
                <p className="text-xs text-amber-950 leading-relaxed flex items-start gap-2">
                  <span className="bg-amber-600 text-white w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">⚡</span>
                  <span>
                    <strong>Mechanic Console:</strong> Browse requested work orders, accept jobs, update statuses, dispatch component parts to change pricing totals, and text client drivers.
                  </span>
                </p>
              </div>
              <MechanicPortal
                bookings={bookings}
                vehicles={vehicles}
                chatMessages={chatMessages}
                onUpdateStatus={handleUpdateStatus}
                onUpdateMechanicNote={handleUpdateMechanicNote}
                onAddPart={handleAddPart}
                onRemovePart={handleRemovePart}
                onAddChatMessage={handleAddChatMessage}
                onClaimJob={handleClaimJob}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Aesthetic Footer */}
      <footer className="bg-white border-t border-sky-50 py-6 px-4 text-center mt-12 text-xs text-slate-400">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="text-left">
            <span className="font-extrabold text-slate-700 block">Wheelie Workshop Services Inc.</span>
            <span className="text-[10px] text-slate-400">Light Blue & White Sleek Adaptive Interface</span>
          </div>
          <div className="flex gap-4">
            <span className="hover:text-slate-600 font-semibold">Terms of Service</span>
            <span className="hover:text-slate-600 font-semibold">Privacy Policy</span>
            <span className="hover:text-slate-600 font-semibold">Safety standards</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
