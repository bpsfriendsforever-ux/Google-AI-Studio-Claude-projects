import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Car,
  Plus,
  Calendar,
  Clock,
  History,
  FileText,
  MessageSquare,
  ChevronRight,
  Sparkles,
  CheckCircle,
  AlertCircle,
  TrendingUp,
  MapPin,
  Star,
  DollarSign,
  Briefcase,
  User,
  Wrench,
  Send,
  X,
  Wrench as WrenchIcon
} from 'lucide-react';
import { Vehicle, Booking, AvailableService, ChatMessage, BookingStatus, Part } from '../types';

interface CustomerDashboardProps {
  vehicles: Vehicle[];
  bookings: Booking[];
  availableServices: AvailableService[];
  chatMessages: ChatMessage[];
  onAddVehicle: (vehicle: Omit<Vehicle, 'id'>) => void;
  onAddBooking: (booking: Omit<Booking, 'id' | 'status' | 'partsUsed' | 'totalAmount' | 'createdAt'>) => void;
  onAddChatMessage: (bookingId: string, text: string) => void;
  onAddReview: (bookingId: string, rating: number, review: string) => void;
}

export default function CustomerDashboard({
  vehicles,
  bookings,
  availableServices,
  chatMessages,
  onAddVehicle,
  onAddBooking,
  onAddChatMessage,
  onAddReview,
}: CustomerDashboardProps) {
  const [activeTab, setActiveTab] = React.useState<'dashboard' | 'book' | 'history' | 'chat'>('dashboard');
  const [showAddVehicleModal, setShowAddVehicleModal] = React.useState(false);
  
  // Registration Form State
  const [make, setMake] = React.useState('');
  const [model, setModel] = React.useState('');
  const [year, setYear] = React.useState(new Date().getFullYear());
  const [plate, setPlate] = React.useState('');
  const [mileage, setMileage] = React.useState('');

  // Booking Form State
  const [selectedVehicleId, setSelectedVehicleId] = React.useState('');
  const [selectedService, setSelectedService] = React.useState<AvailableService | null>(null);
  const [bookingDate, setBookingDate] = React.useState('');
  const [bookingTime, setBookingTime] = React.useState('09:00 AM');
  const [bookingNotes, setBookingNotes] = React.useState('');

  // Review Form State
  const [reviewingBookingId, setReviewingBookingId] = React.useState<string | null>(null);
  const [rating, setRating] = React.useState(5);
  const [reviewText, setReviewText] = React.useState('');

  // Active chat state
  const [activeChatBookingId, setActiveChatBookingId] = React.useState<string>('');
  const [typedMessage, setTypedMessage] = React.useState('');

  const chatContainerRef = React.useRef<HTMLDivElement>(null);

  // Auto-scroll chat
  React.useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [chatMessages, activeChatBookingId]);

  // Derived Values
  const activeBookings = bookings.filter((b) => b.status !== 'Completed');
  const pastBookings = bookings.filter((b) => b.status === 'Completed');

  const getStatusStep = (status: BookingStatus): number => {
    switch (status) {
      case 'Pending Approval': return 0;
      case 'Approved': return 1;
      case 'In Progress': return 2;
      case 'Testing': return 3;
      case 'Ready for Pickup': return 4;
      case 'Completed': return 5;
      default: return 0;
    }
  };

  const stepsList: BookingStatus[] = [
    'Pending Approval',
    'Approved',
    'In Progress',
    'Testing',
    'Ready for Pickup',
    'Completed'
  ];

  const handleCreateVehicle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!make || !model || !plate) return;
    onAddVehicle({
      make,
      model,
      year: Number(year),
      licensePlate: plate,
      mileage: mileage ? Number(mileage) : undefined
    });
    setMake('');
    setModel('');
    setYear(new Date().getFullYear());
    setPlate('');
    setMileage('');
    setShowAddVehicleModal(false);
  };

  const handleCreateBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedVehicleId || !selectedService || !bookingDate || !bookingTime) return;
    
    onAddBooking({
      vehicleId: selectedVehicleId,
      serviceType: selectedService.name,
      scheduledDate: bookingDate,
      scheduledTime: bookingTime,
      notes: bookingNotes,
      basePrice: selectedService.estimatedPrice,
    });

    setBookingNotes('');
    setActiveTab('dashboard'); // Switch to see active repairs
  };

  const submitReview = (bookingId: string) => {
    if (!reviewText.trim()) return;
    onAddReview(bookingId, rating, reviewText);
    setReviewingBookingId(null);
    setReviewText('');
    setRating(5);
  };

  const sendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!typedMessage.trim() || !activeChatBookingId) return;
    onAddChatMessage(activeChatBookingId, typedMessage.trim());
    setTypedMessage('');
  };

  return (
    <div className="space-y-6">
      {/* Mini Customer Nav layout */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-sky-100 pb-3 gap-4">
        <div className="flex gap-2 p-1 bg-sky-50 rounded-xl max-w-max self-start">
          <button
            id="tab-cust-dashboard"
            onClick={() => setActiveTab('dashboard')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold tracking-wide uppercase transition-all duration-200 cursor-pointer ${
              activeTab === 'dashboard'
                ? 'bg-white text-brand-600 shadow-sm'
                : 'text-slate-600 hover:text-brand-600'
            }`}
          >
            <Car className="w-4 h-4" />
            My Garage & Repairs
            {activeBookings.length > 0 && (
              <span className="w-2 h-2 rounded-full bg-rose-500" />
            )}
          </button>
          <button
            id="tab-cust-book"
            onClick={() => {
              setActiveTab('book');
              if (vehicles.length > 0 && !selectedVehicleId) {
                setSelectedVehicleId(vehicles[0].id);
              }
              if (!selectedService) {
                setSelectedService(availableServices[0]);
              }
            }}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold tracking-wide uppercase transition-all duration-200 cursor-pointer ${
              activeTab === 'book'
                ? 'bg-white text-brand-600 shadow-sm'
                : 'text-slate-600 hover:text-brand-600'
            }`}
          >
            <Calendar className="w-4 h-4" />
            Book Service
          </button>
          <button
            id="tab-cust-history"
            onClick={() => setActiveTab('history')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold tracking-wide uppercase transition-all duration-200 cursor-pointer ${
              activeTab === 'history'
                ? 'bg-white text-brand-600 shadow-sm'
                : 'text-slate-600 hover:text-brand-600'
            }`}
          >
            <History className="w-4 h-4" />
            Service History
          </button>
        </div>

        {activeTab === 'dashboard' && (
          <button
            id="btn-add-vehicle-top"
            onClick={() => setShowAddVehicleModal(true)}
            className="flex items-center gap-2 bg-brand-500 hover:bg-brand-600 text-white text-xs font-bold px-4 py-2 rounded-xl shadow-md hover:shadow-lg transition-all duration-200 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Vehicle
          </button>
        )}
      </div>

      {/* Conditionally Render Customer Views */}
      <AnimatePresence mode="wait">
        {activeTab === 'dashboard' && (
          <motion.div
            key="dashboard"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="space-y-8"
          >
            {/* Garage Section */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-xl font-bold text-slate-900" id="garage-heading">My Personal Garage</h2>
                  <p className="text-xs text-slate-500">Manage your active family or personal fleet.</p>
                </div>
              </div>

              {vehicles.length === 0 ? (
                <div className="bg-white border-2 border-dashed border-sky-100 rounded-3xl p-8 text-center" id="empty-garage-prompt">
                  <Car className="w-16 h-16 mx-auto stroke-[1] text-sky-300 mb-3" />
                  <h3 className="font-bold text-slate-700 text-lg">No vehicles registered</h3>
                  <p className="text-slate-500 text-sm max-w-sm mx-auto mt-1 mb-4">
                    Before you can book a high-quality maintenance or repair job, please add your vehicle details.
                  </p>
                  <button
                    id="btn-add-vehicle-empty"
                    onClick={() => setShowAddVehicleModal(true)}
                    className="inline-flex items-center gap-2 bg-brand-100 text-brand-700 hover:bg-brand-200 font-bold text-sm px-5 py-2.5 rounded-2xl transition-all"
                  >
                    <Plus className="w-4 h-4" /> Add Vehicle
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5" id="vehicles-grid">
                  {vehicles.map((v) => (
                    <div
                      key={v.id}
                      className="bg-white border border-sky-100/60 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all relative overflow-hidden flex flex-col justify-between"
                      id={`vehicle-${v.id}`}
                    >
                      <div className="absolute top-0 right-0 w-24 h-24 bg-brand-50 rounded-bl-full -z-10 flex items-start justify-end p-4">
                        <Car className="w-8 h-8 text-brand-200" />
                      </div>
                      <div>
                        <span className="text-[10px] uppercase tracking-wide font-extrabold text-brand-500 bg-brand-50 px-2.5 py-1 rounded-full">
                          {v.year}
                        </span>
                        <h3 className="text-lg font-bold text-slate-900 mt-2">
                          {v.make} {v.model}
                        </h3>
                        <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs font-medium text-slate-500">
                          <div className="flex items-center gap-1.5 bg-slate-50 px-2 py-1 rounded">
                            <span className="text-[10px] text-slate-400">PLATE</span>
                            <span className="font-mono text-slate-700 font-semibold">{v.licensePlate}</span>
                          </div>
                          {v.mileage && (
                            <div className="flex items-center gap-1 bg-slate-50 px-2 py-1 rounded">
                              <TrendingUp className="w-3.5 h-3.5 text-slate-400" />
                              <span>{v.mileage.toLocaleString()} mi</span>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="mt-5 pt-4 border-t border-slate-50 flex items-center justify-between">
                        <button
                          id={`btn-book-from-garage-${v.id}`}
                          onClick={() => {
                            setSelectedVehicleId(v.id);
                            setSelectedService(availableServices[0]);
                            setActiveTab('book');
                          }}
                          className="text-xs font-bold text-brand-600 hover:text-brand-800 flex items-center gap-1 transition-colors"
                        >
                          Book Service <ChevronRight className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Real-time Status Dashboard */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-xl font-bold text-slate-900" id="active-repairs-heading">Real-Time Repairs</h2>
                  <p className="text-xs text-slate-500">Track current work order statuses live with automated checkpoints.</p>
                </div>
              </div>

              {activeBookings.length === 0 ? (
                <div className="bg-sky-50/50 border border-sky-100 rounded-3xl p-8 text-center" id="empty-repairs">
                  <div className="p-3 bg-white w-12 h-12 rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-sm">
                    <CheckCircle className="w-6 h-6 text-emerald-500" />
                  </div>
                  <h3 className="font-bold text-slate-700">No active repair jobs</h3>
                  <p className="text-slate-500 text-xs mt-1">Book a maintenance schedule above, and you can monitor real-time checkpoints.</p>
                </div>
              ) : (
                <div className="space-y-6" id="active-bookings-list">
                  {activeBookings.map((booking) => {
                    const vehicle = vehicles.find((v) => v.id === booking.vehicleId);
                    const currentStep = getStatusStep(booking.status);
                    
                    return (
                      <div
                        key={booking.id}
                        className="bg-white border border-sky-100/80 rounded-3xl shadow-sm overflow-hidden"
                        id={`active-booking-card-${booking.id}`}
                      >
                        {/* Header Details */}
                        <div className="p-6 bg-slate-50/50 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
                          <div className="flex items-start gap-4">
                            <div className="p-3 bg-brand-50 rounded-2xl text-brand-600 flex-shrink-0">
                              <Wrench className="w-5 h-5" />
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="bg-amber-100 text-amber-800 font-bold text-[10px] px-2.5 py-0.5 rounded-full">
                                  {booking.status}
                                </span>
                                <span className="text-xs text-slate-400 font-mono">
                                  WO-{booking.id.toUpperCase()}
                                </span>
                              </div>
                              <h3 className="text-lg font-bold text-slate-900 mt-1">
                                {booking.serviceType}
                              </h3>
                              <p className="text-xs text-slate-500 font-semibold mt-0.5">
                                Vehicle: {vehicle ? `${vehicle.year} ${vehicle.make} ${vehicle.model} (${vehicle.licensePlate})` : 'Unknown Vehicle'}
                              </p>
                            </div>
                          </div>

                          <div className="flex flex-wrap md:flex-nowrap items-center gap-6">
                            <div className="text-left md:text-right">
                              <span className="text-slate-400 text-[10px] block font-semibold uppercase">Schedule Date</span>
                              <div className="flex items-center md:justify-end gap-1 text-slate-800 font-semibold text-xs mt-0.5">
                                <Calendar className="w-3.5 h-3.5 text-brand-500" />
                                {booking.scheduledDate}
                              </div>
                              <div className="flex items-center md:justify-end gap-1 text-slate-500 text-xs mt-0.5">
                                <Clock className="w-3.5 h-3.5 text-brand-400" />
                                {booking.scheduledTime}
                              </div>
                            </div>

                            <div className="h-8 w-px bg-slate-200 hidden md:block" />

                            <div className="text-left md:text-right">
                              <span className="text-slate-400 text-[10px] block font-semibold uppercase">Current Estimate</span>
                              <span className="text-lg font-extrabold text-slate-900">
                                ${booking.totalAmount}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Interactive Steps Visualizer */}
                        <div className="p-6 border-b border-slate-50">
                          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-6">Repair Progress</h4>
                          
                          <div className="relative">
                            {/* Horizontal Line background */}
                            <div className="absolute top-4 left-0 right-0 h-1 bg-slate-100 -translate-y-1/2 z-0 rounded-full" />
                            {/* Filled active progress bar width */}
                            <div
                              className="absolute top-4 left-0 h-1 bg-brand-500 -translate-y-1/2 z-0 transition-all duration-500 rounded-full"
                              style={{ width: `${(currentStep / (stepsList.length - 1)) * 100}%` }}
                            />

                            <div className="relative z-10 flex justify-between">
                              {stepsList.map((step, idx) => {
                                const isDone = idx < currentStep;
                                const isCurrent = idx === currentStep;
                                return (
                                  <div key={step} className="flex flex-col items-center flex-1 text-center">
                                    <div
                                      id={`step-node-${booking.id}-${idx}`}
                                      className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs border-2 transition-all shadow-sm ${
                                        isDone
                                          ? 'bg-brand-500 border-brand-500 text-white'
                                          : isCurrent
                                          ? 'bg-white border-brand-500 text-brand-600 ring-4 ring-brand-100 scale-110'
                                          : 'bg-white border-slate-200 text-slate-400'
                                      }`}
                                    >
                                      {isDone ? '✓' : idx + 1}
                                    </div>
                                    <span
                                      className={`text-[10px] font-bold mt-2 max-w-[80px] hidden sm:block ${
                                        isCurrent ? 'text-brand-600 font-extrabold' : isDone ? 'text-slate-800' : 'text-slate-400'
                                      }`}
                                    >
                                      {step}
                                    </span>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                          
                          {/* Selected Step text for mobile */}
                          <div className="sm:hidden mt-4 text-center bg-brand-50/50 p-2.5 rounded-xl border border-brand-100">
                            <span className="text-[10px] font-bold text-brand-600 uppercase">Live Step:</span>
                            <span className="text-xs font-bold text-slate-800 ml-1.5">{booking.status}</span>
                          </div>
                        </div>

                        {/* Mechanic Assignment & Quick Chat Trigger */}
                        <div className="p-6 bg-slate-50/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <div className="flex items-center gap-3">
                            {booking.mechanicId ? (
                              <>
                                <div className="w-10 h-10 rounded-full bg-sky-100 text-brand-700 flex items-center justify-center font-bold text-sm border-2 border-white shadow-sm">
                                  {booking.mechanicName?.split(' ').map(n=>n[0]).join('')}
                                </div>
                                <div>
                                  <p className="text-xs font-bold text-slate-800">{booking.mechanicName}</p>
                                  <p className="text-[10px] text-slate-500 font-medium">Assigned Professional Mechanic</p>
                                </div>
                              </>
                            ) : (
                              <>
                                <div className="w-10 h-10 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center font-bold border-2 border-white shadow-sm animate-pulse">
                                  ?
                                </div>
                                <div>
                                  <p className="text-xs font-bold text-slate-500">Awaiting Assignment</p>
                                  <p className="text-[10px] text-slate-400 font-medium">Assigning to Alex Rivera shortly...</p>
                                </div>
                              </>
                            )}
                          </div>

                          <div className="flex items-center gap-3">
                            {booking.mechanicNote && (
                              <div className="text-xs bg-slate-100 text-slate-700 p-3 rounded-2xl max-w-sm mr-2 border border-slate-200">
                                <strong className="block text-[10px] uppercase font-bold text-slate-500">Alex's Note:</strong>
                                {booking.mechanicNote}
                              </div>
                            )}

                            {booking.partsUsed.length > 0 && (
                              <div className="text-right hidden lg:block">
                                <span className="text-[10px] uppercase text-slate-400 block font-semibold">Parts Added</span>
                                <span className="text-xs font-semibold text-slate-700">
                                  {booking.partsUsed.length} item(s) (${booking.partsUsed.reduce((acc, p) => acc + (p.price * p.quantity), 0)})
                                </span>
                              </div>
                            )}

                            <button
                              id={`chat-trigger-${booking.id}`}
                              onClick={() => {
                                setActiveChatBookingId(booking.id);
                                setActiveTab('chat');
                              }}
                              className="w-full sm:w-auto flex items-center justify-center gap-2 bg-white hover:bg-brand-50 border border-slate-200 hover:border-brand-300 text-slate-700 font-semibold text-xs px-4 py-2.5 rounded-2xl shadow-sm transition-all cursor-pointer"
                            >
                              <MessageSquare className="w-4 h-4 text-brand-500" />
                              Chat with Alex
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </motion.div>
        )}

        {activeTab === 'book' && (
          <motion.div
            key="book-service"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="grid grid-cols-1 lg:grid-cols-3 gap-8"
          >
            {/* Booking Form */}
            <div className="lg:col-span-2 bg-white rounded-3xl border border-sky-100 shadow-sm p-6 space-y-6">
              <div>
                <h2 className="text-xl font-bold text-slate-900" id="book-heading">Request Workshop Service</h2>
                <p className="text-xs text-slate-500">Pick diagnostic warnings or regular checkups to reserve your time slot.</p>
              </div>

              {vehicles.length === 0 ? (
                <div className="bg-amber-50/50 border border-amber-100 p-6 rounded-2xl text-center space-y-3">
                  <AlertCircle className="w-8 h-8 text-amber-500 mx-auto" />
                  <p className="text-sm font-bold text-amber-950">You don't have any vehicles added</p>
                  <p className="text-xs text-amber-700">Please go back and add your vehicle details to initiate a workshop request.</p>
                  <button
                    id="btn-return-add-v"
                    onClick={() => {
                      setActiveTab('dashboard');
                      setShowAddVehicleModal(true);
                    }}
                    className="bg-white border border-amber-200 text-amber-800 text-xs px-4 py-2 rounded-xl hover:bg-amber-100 transition font-bold"
                  >
                    Add Vehicle Instantly
                  </button>
                </div>
              ) : (
                <form onSubmit={handleCreateBooking} className="space-y-5" id="booking-form">
                  {/* Select Vehicle */}
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">
                      Select Vehicle
                    </label>
                    <select
                      id="select-booking-vehicle"
                      value={selectedVehicleId}
                      onChange={(e) => setSelectedVehicleId(e.target.value)}
                      className="w-full bg-slate-50/50 border border-slate-200 hover:border-slate-300 focus:border-brand-500 rounded-xl px-4 py-3 text-sm focus:outline-none transition-colors"
                      required
                    >
                      {vehicles.map((v) => (
                        <option key={v.id} value={v.id}>
                          {v.year} {v.make} {v.model} ({v.licensePlate})
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Select Service Type (Clickable list) */}
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">
                      Choose Service Package
                    </label>
                    <div className="grid grid-cols-1 gap-3 max-h-64 overflow-y-auto pr-1" id="service-options-list">
                      {availableServices.map((service) => {
                        const isSelected = selectedService?.name === service.name;
                        return (
                          <div
                            id={`service-option-${service.name.replace(/\s+/g, '-').toLowerCase()}`}
                            key={service.name}
                            onClick={() => setSelectedService(service)}
                            className={`p-4 rounded-2xl border text-left cursor-pointer transition-all flex items-start justify-between gap-4 ${
                              isSelected
                                ? 'bg-brand-50 border-brand-500 ring-2 ring-brand-100'
                                : 'bg-slate-50/30 border-slate-100 hover:border-slate-200'
                            }`}
                          >
                            <div className="space-y-1">
                              <h4 className="text-sm font-bold text-slate-800">{service.name}</h4>
                              <p className="text-xs text-slate-500 leading-normal">{service.description}</p>
                              <div className="flex items-center gap-3 mt-2 text-[10px] font-semibold text-slate-400">
                                <span className="flex items-center gap-1">
                                  <Clock className="w-3 h-3 text-brand-500" /> {service.duration}
                                </span>
                              </div>
                            </div>
                            <div className="text-right flex-shrink-0">
                              <span className="text-xs text-slate-400 block font-semibold uppercase">EST. COST</span>
                              <span className="text-base font-extrabold text-brand-600">
                                ${service.estimatedPrice}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Date & Time Row */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">
                        Preferred Date
                      </label>
                      <input
                        id="booking-date-input"
                        type="date"
                        value={bookingDate}
                        onChange={(e) => setBookingDate(e.target.value)}
                        className="w-full bg-slate-50/50 border border-slate-200 focus:border-brand-500 rounded-xl px-4 py-2.5 text-sm focus:outline-none"
                        required
                        min={new Date().toISOString().split('T')[0]}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">
                        Preferred Time Slot
                      </label>
                      <select
                        id="booking-time-select"
                        value={bookingTime}
                        onChange={(e) => setBookingTime(e.target.value)}
                        className="w-full bg-slate-50/50 border border-slate-200 focus:border-brand-500 rounded-xl px-4 py-2.5 text-sm focus:outline-none"
                      >
                        <option value="08:00 AM">08:00 AM</option>
                        <option value="09:30 AM">09:30 AM</option>
                        <option value="11:00 AM">11:00 AM</option>
                        <option value="01:30 PM">01:30 PM</option>
                        <option value="03:00 PM">03:00 PM</option>
                        <option value="04:30 PM">04:30 PM</option>
                      </select>
                    </div>
                  </div>

                  {/* Booking Message / Symptoms */}
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">
                      Additional Details / Symptoms
                    </label>
                    <textarea
                      id="booking-notes-textarea"
                      placeholder="Add any additional instructions, weird noises, specific things you want the mechanic Alex Rivera to review."
                      rows={3}
                      value={bookingNotes}
                      onChange={(e) => setBookingNotes(e.target.value)}
                      className="w-full bg-slate-50/50 border border-slate-200 focus:border-brand-500 rounded-xl px-4 py-3 text-sm focus:outline-none resize-none"
                    />
                  </div>

                  <button
                    id="btn-submit-booking"
                    type="submit"
                    className="w-full bg-brand-500 hover:bg-brand-600 active:bg-brand-700 text-white font-extrabold text-sm py-4 rounded-2xl shadow-md hover:shadow-lg transition-all duration-200 cursor-pointer text-center"
                  >
                    Confirm Booking Request
                  </button>
                </form>
              )}
            </div>

            {/* Sidebar Pricing breakdown helper */}
            <div className="bg-gradient-to-b from-brand-500 to-brand-600 rounded-3xl p-6 text-white text-left space-y-6 flex flex-col justify-between shadow-xl">
              <div className="space-y-4">
                <div className="p-3 bg-white/10 rounded-2xl w-12 h-12 flex items-center justify-center">
                  <Sparkles className="w-6 h-6 text-brand-200 animate-pulse" />
                </div>
                <h3 className="font-extrabold text-xl">Wheelie Guarantee</h3>
                <p className="text-xs text-white/80 leading-relaxed">
                  We guarantee transparent workshop quotes, premium parts replacement, clear mechanic explanations, and automated status updates so your schedule is never interrupted.
                </p>
                <div className="border-t border-white/10 pt-4 space-y-3">
                  <div className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-brand-200 flex-shrink-0" />
                    <div>
                      <p className="text-xs font-bold">In-App Chat Workspace</p>
                      <p className="text-[10px] text-white/70">Connect immediately with our certified mechanics about your repairs.</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-brand-200 flex-shrink-0" />
                    <div>
                      <p className="text-xs font-bold">Instant Notifications</p>
                      <p className="text-[10px] text-white/70">Automatic notifications for parts clearance and collection readiness.</p>
                    </div>
                  </div>
                </div>
              </div>

              {selectedService && (
                <div className="bg-white/10 p-4 rounded-2xl space-y-2 border border-white/5">
                  <span className="text-[9px] uppercase tracking-wider text-brand-100 font-extrabold block">Selected Estimate</span>
                  <p className="text-sm font-bold truncate">{selectedService.name}</p>
                  <p className="text-xl font-black">${selectedService.estimatedPrice} <span className="text-xs font-normal">base rate</span></p>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {activeTab === 'history' && (
          <motion.div
            key="history-tab"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="space-y-6"
          >
            <div>
              <h2 className="text-xl font-bold text-slate-900" id="hist-heading">Service and Diagnostic History</h2>
              <p className="text-xs text-slate-500">Review all completed maintenance invoices, parts lists, and professional mechanic advice.</p>
            </div>

            {pastBookings.length === 0 ? (
              <div className="bg-white border border-sky-100 rounded-3xl p-10 text-center" id="empty-history">
                <History className="w-12 h-12 stroke-[1.5] text-slate-300 mx-auto mb-2" />
                <h3 className="text-sm font-bold text-slate-700">No completed services yet</h3>
                <p className="text-xs text-slate-500 mt-1">Once a vehicle service request reaches "Completed" in the mechanic portal, the receipt appears here.</p>
              </div>
            ) : (
              <div className="gap-6 grid grid-cols-1" id="history-items-list">
                {pastBookings.map((booking) => {
                  const vehicle = vehicles.find((v) => v.id === booking.vehicleId);
                  return (
                    <div
                      key={booking.id}
                      className="bg-white border border-slate-100 rounded-3xl shadow-sm p-6 space-y-6"
                      id={`completed-booking-${booking.id}`}
                    >
                      <div className="flex flex-col md:flex-row justify-between md:items-center border-b border-slate-100 pb-5 gap-4">
                        <div className="flex items-start gap-4">
                          <div className="p-3 bg-emerald-50 rounded-2xl text-emerald-600">
                            <CheckCircle className="w-5 h-5" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="bg-emerald-100 text-emerald-800 text-[10px] uppercase font-bold px-2.5 py-0.5 rounded-full">
                                Completed Receipt
                              </span>
                              <span className="text-xs text-slate-400 font-mono font-semibold">
                                WO-{booking.id.toUpperCase()}
                              </span>
                            </div>
                            <h3 className="text-lg font-bold text-slate-900 mt-1 leading-tight">
                              {booking.serviceType}
                            </h3>
                            <p className="text-xs text-slate-500 font-bold mt-1">
                              Vehicle: {vehicle ? `${vehicle.year} ${vehicle.make} ${vehicle.model} (${vehicle.licensePlate})` : 'Deleted Vehicle'}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-4">
                          <div className="text-left md:text-right">
                            <span className="text-[10px] text-slate-400 uppercase font-semibold block">Date Fulfilled</span>
                            <span className="text-xs font-semibold text-slate-700">{booking.scheduledDate}</span>
                          </div>
                          <div className="text-left md:text-right">
                            <span className="text-[10px] text-slate-400 uppercase font-semibold block">Amount Paid</span>
                            <span className="text-lg font-extrabold text-slate-900">${booking.totalAmount}</span>
                          </div>
                        </div>
                      </div>

                      {/* Diagnostic Summary */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-1">
                        <div className="bg-slate-50/50 p-4 rounded-2xl border border-slate-100">
                          <h4 className="text-xs font-extrabold text-slate-500 uppercase tracking-wide mb-2 flex items-center gap-1">
                            <FileText className="w-4 h-4 text-brand-500" /> Mechanic Findings & Notes
                          </h4>
                          <p className="text-xs text-slate-600 leading-relaxed italic">
                            "{booking.mechanicNote || 'No specific diagnostic findings provided by technician.'}"
                          </p>
                          <div className="mt-4 flex items-center gap-2">
                            <div className="w-6 h-6 bg-brand-50 rounded-full flex items-center justify-center text-[10px] font-bold text-brand-600">
                              AR
                            </div>
                            <span className="text-[10px] text-slate-500 font-bold">Alex Rivera, Lead Mechanic</span>
                          </div>
                        </div>

                        {/* Invoice & Parts breakdowns */}
                        <div className="space-y-4">
                          <h4 className="text-xs font-extrabold text-slate-500 uppercase tracking-wide flex items-center gap-1">
                            <Briefcase className="w-4 h-4 text-emerald-500" /> Parts Used details
                          </h4>
                          
                          {booking.partsUsed.length === 0 ? (
                            <p className="text-xs text-slate-400 italic">No billing parts were used for this service.</p>
                          ) : (
                            <div className="space-y-2 border border-slate-100 rounded-2xl p-4 bg-white">
                              {booking.partsUsed.map((p) => (
                                <div key={p.id} className="flex justify-between items-center text-xs">
                                  <div>
                                    <p className="font-bold text-slate-800">{p.name}</p>
                                    <span className="text-[10px] text-slate-400">Qty: {p.quantity} × ${p.price}</span>
                                  </div>
                                  <span className="font-bold text-slate-700">${p.price * p.quantity}</span>
                                </div>
                              ))}
                              <div className="border-t border-dashed border-slate-100 pt-2 flex justify-between items-center text-xs font-extrabold text-slate-900">
                                <span>Total Parts Total</span>
                                <span>
                                  ${booking.partsUsed.reduce((acc, p) => acc + (p.price * p.quantity), 0)}
                                </span>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Customer Review Section */}
                      <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        {booking.rating ? (
                          <div className="bg-brand-50/50 border border-brand-100/50 p-4 rounded-2xl w-full flex gap-3 items-start">
                            <div className="flex gap-1 flex-shrink-0">
                              {[1, 2, 3, 4, 5].map((s) => (
                                <Star
                                  key={s}
                                  className={`w-4 h-4 ${
                                    s <= (booking.rating || 0)
                                      ? 'fill-amber-400 text-amber-400'
                                      : 'text-slate-200'
                                  }`}
                                />
                              ))}
                            </div>
                            <div>
                              <p className="text-xs font-bold text-slate-800">Your Feedback Rating</p>
                              <p className="text-xs text-slate-600 italic mt-1 font-medium">"{booking.review}"</p>
                            </div>
                          </div>
                        ) : (
                          <div className="w-full flex flex-col md:flex-row justify-between items-start md:items-center bg-amber-50/40 border border-amber-100 p-4 rounded-2xl gap-4">
                            <div>
                              <h4 className="text-xs font-bold text-slate-800">Share your experience!</h4>
                              <p className="text-[11px] text-slate-500 mt-0.5">Please rate the diagnostic output and service speed performed by Alex Rivera.</p>
                            </div>
                            
                            {reviewingBookingId === booking.id ? (
                              <div className="w-full max-w-lg space-y-3" id={`review-editor-${booking.id}`}>
                                <div className="flex gap-1.5">
                                  {[1, 2, 3, 4, 5].map((star) => (
                                    <button
                                      id={`star-btn-${booking.id}-${star}`}
                                      key={star}
                                      type="button"
                                      onClick={() => setRating(star)}
                                      className="focus:outline-none transition-transform active:scale-95"
                                    >
                                      <Star
                                        className={`w-5 h-5 ${
                                          star <= rating
                                            ? 'fill-amber-400 text-amber-400'
                                            : 'text-slate-300'
                                        }`}
                                      />
                                    </button>
                                  ))}
                                </div>
                                <div className="flex gap-2">
                                  <input
                                    id={`review-input-${booking.id}`}
                                    type="text"
                                    value={reviewText}
                                    onChange={(e) => setReviewText(e.target.value)}
                                    placeholder="Tell us what you liked..."
                                    className="flex-1 bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-brand-500 focus:outline-none"
                                  />
                                  <button
                                    id={`btn-review-${booking.id}`}
                                    onClick={() => submitReview(booking.id)}
                                    className="bg-brand-500 hover:bg-brand-600 text-white font-bold text-xs px-4 py-2 rounded-xl"
                                  >
                                    Submit
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <button
                                id={`btn-open-review-${booking.id}`}
                                onClick={() => {
                                  setReviewingBookingId(booking.id);
                                  setRating(5);
                                  setReviewText('');
                                }}
                                className="bg-brand-500 hover:bg-brand-600 text-white font-bold text-xs px-4 py-2 rounded-xl transition cursor-pointer self-start sm:self-auto"
                              >
                                Write a Review
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </motion.div>
        )}

        {activeTab === 'chat' && (
          <motion.div
            key="chat-tab"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="grid grid-cols-1 md:grid-cols-4 gap-6 h-[500px]"
          >
            {/* Left sidebar chats lists */}
            <div className="bg-white border border-sky-100 rounded-3xl p-4 overflow-y-auto space-y-4 md:col-span-1 flex flex-col">
              <h3 className="font-extrabold text-xs text-slate-400 uppercase tracking-wide mb-2">Ongoing Repair Chats</h3>
              {activeBookings.length === 0 ? (
                <p className="text-xs text-slate-400 italic">No active bookings.</p>
              ) : (
                <div className="space-y-2 flex-1">
                  {activeBookings.map((b) => {
                    const isActive = activeChatBookingId === b.id;
                    const bVehicle = vehicles.find((v) => v.id === b.vehicleId);
                    return (
                      <button
                        id={`chat-item-btn-${b.id}`}
                        key={b.id}
                        onClick={() => setActiveChatBookingId(b.id)}
                        className={`w-full text-left p-3 rounded-2xl border transition-all flex items-start gap-3 cursor-pointer ${
                          isActive
                            ? 'bg-brand-50 border-brand-500 text-brand-700'
                            : 'bg-slate-50/50 border-transparent hover:bg-slate-50 text-slate-700'
                        }`}
                      >
                        <div className={`p-2 rounded-xl flex-shrink-0 ${isActive ? 'bg-white text-brand-600' : 'bg-slate-100 text-slate-500'}`}>
                          <MessageSquare className="w-4 h-4" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-bold truncate">{b.serviceType}</p>
                          <p className="text-[10px] text-slate-400 mt-0.5 truncate uppercase">
                            {bVehicle ? `${bVehicle.make} ${bVehicle.model}` : 'Garage vehicle'}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Right Chat panel */}
            <div className="bg-white border border-sky-100 rounded-3xl overflow-hidden flex flex-col md:col-span-3 h-full">
              {!activeChatBookingId ? (
                <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-slate-400">
                  <MessageSquare className="w-12 h-12 stroke-[1] text-brand-300 mb-3 animate-bounce" />
                  <p className="text-sm font-bold">Select a booking chat</p>
                  <p className="text-xs mt-1">Chat directly with mechanic Alex Rivera regarding parts, schedule, and diagnostic notes.</p>
                </div>
              ) : (
                <>
                  {/* Chat header */}
                  <div className="p-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-brand-500 text-white flex items-center justify-center text-sm font-bold">
                        AR
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-slate-800">Alex Rivera (Lead Mechanic)</h4>
                        <p className="text-[10px] text-emerald-600 font-semibold flex items-center gap-1">
                          <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full" /> Online
                        </p>
                      </div>
                    </div>

                    <span className="text-[10px] bg-sky-100 text-brand-800 px-3 py-1 rounded-full font-bold">
                      WO-{activeChatBookingId.toUpperCase()}
                    </span>
                  </div>

                  {/* Messages window */}
                  <div ref={chatContainerRef} className="flex-1 p-4 overflow-y-auto space-y-3 bg-slate-50/30" id="chat-messages-container">
                    {chatMessages.filter((m) => m.bookingId === activeChatBookingId).length === 0 ? (
                      <div className="p-12 text-center text-slate-400 h-full flex flex-col items-center justify-center">
                        <p className="text-xs italic">No messages yet. Send a friendly ping to Alex to inquire about progress!</p>
                      </div>
                    ) : (
                      chatMessages
                        .filter((m) => m.bookingId === activeChatBookingId)
                        .map((msg) => {
                          const isMe = msg.sender === 'customer';
                          return (
                            <div
                              key={msg.id}
                              className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
                              id={`message-${msg.id}`}
                            >
                              <div
                                className={`max-w-md p-3.5 rounded-2xl shadow-sm text-xs relative ${
                                  isMe
                                    ? 'bg-brand-500 text-white rounded-br-none'
                                    : 'bg-white text-slate-800 border border-slate-100 rounded-bl-none'
                                }`}
                              >
                                <span className="block text-[8px] opacity-75 font-bold uppercase mb-1">
                                  {isMe ? 'You' : msg.senderName}
                                </span>
                                <p className="leading-relaxed font-medium">{msg.text}</p>
                                <span className={`text-[8px] float-right mt-1.5 opacity-60 ${isMe ? 'text-white' : 'text-slate-400'}`}>
                                  {new Date(msg.timestamp).toLocaleTimeString([], {
                                    hour: '2-digit',
                                    minute: '2-digit'
                                  })}
                                </span>
                              </div>
                            </div>
                          );
                        })
                    )}
                  </div>

                  {/* Action input bar */}
                  <form onSubmit={sendMessage} className="p-4 border-t border-slate-100 bg-white flex gap-2">
                    <input
                      id="chat-text-input"
                      type="text"
                      value={typedMessage}
                      onChange={(e) => setTypedMessage(e.target.value)}
                      placeholder="Type a message to Mechanic Alex..."
                      className="flex-1 bg-slate-50 border border-slate-200 focus:border-brand-500 rounded-xl px-4 text-xs focus:outline-none"
                    />
                    <button
                      id="chat-send-btn"
                      type="submit"
                      className="bg-brand-500 hover:bg-brand-600 text-white rounded-xl p-3 flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </form>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Add New Vehicle Modal */}
      <AnimatePresence>
        {showAddVehicleModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              id="vehicle-modal-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAddVehicleModal(false)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            />

            {/* Modal Box */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="bg-white rounded-3xl w-full max-w-md p-6 shadow-2xl relative z-10 border border-slate-100 text-left"
              id="vehicle-modal"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-4">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-brand-50 rounded-xl text-brand-600">
                    <Car className="w-5 h-5" />
                  </div>
                  <h3 className="font-extrabold text-lg text-slate-900">Add Garage Vehicle</h3>
                </div>
                <button
                  id="btn-close-vehicle-modal"
                  onClick={() => setShowAddVehicleModal(false)}
                  className="p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-lg"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleCreateVehicle} className="space-y-4" id="vehicle-form">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Make</label>
                    <input
                      id="vehicle-make-input"
                      type="text"
                      required
                      placeholder="e.g. Honda"
                      value={make}
                      onChange={(e) => setMake(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 hover:border-slate-300 focus:border-brand-500 focus:outline-none rounded-xl px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Model</label>
                    <input
                      id="vehicle-model-input"
                      type="text"
                      required
                      placeholder="e.g. Civic"
                      value={model}
                      onChange={(e) => setModel(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 hover:border-slate-300 focus:border-brand-500 focus:outline-none rounded-xl px-3 py-2 text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Year</label>
                    <input
                      id="vehicle-year-input"
                      type="number"
                      required
                      min={1900}
                      max={new Date().getFullYear() + 1}
                      value={year}
                      onChange={(e) => setYear(Number(e.target.value))}
                      className="w-full bg-slate-50 border border-slate-200 hover:border-slate-300 focus:border-brand-500 focus:outline-none rounded-xl px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">License Plate</label>
                    <input
                      id="vehicle-plate-input"
                      type="text"
                      required
                      placeholder="e.g. NHW212"
                      value={plate}
                      onChange={(e) => setPlate(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 hover:border-slate-300 focus:border-brand-500 focus:outline-none rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-brand-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Mileage (Optional)</label>
                  <input
                    id="vehicle-mileage-input"
                    type="number"
                    placeholder="e.g. 45000"
                    value={mileage}
                    onChange={(e) => setMileage(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 hover:border-slate-300 focus:border-brand-500 focus:outline-none rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-brand-500"
                  />
                </div>

                <button
                  id="btn-register-vehicle-submit"
                  type="submit"
                  className="w-full bg-brand-500 hover:bg-brand-600 text-white font-extrabold text-xs py-3 rounded-xl shadow mt-2 transition-all cursor-pointer text-center"
                >
                  Register Vehicle details
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
