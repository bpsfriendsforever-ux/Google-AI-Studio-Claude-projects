import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Wrench,
  CheckCircle,
  Clock,
  User,
  Plus,
  Trash2,
  Sliders,
  DollarSign,
  Briefcase,
  Layers,
  Sparkles,
  MessageSquare,
  AlertCircle,
  FileText,
  Bookmark,
  TrendingUp,
  X,
  Send
} from 'lucide-react';
import { Booking, BookingStatus, Part, Vehicle, ChatMessage } from '../types';

interface MechanicPortalProps {
  bookings: Booking[];
  vehicles: Vehicle[];
  chatMessages: ChatMessage[];
  onUpdateStatus: (id: string, status: BookingStatus) => void;
  onUpdateMechanicNote: (id: string, note: string) => void;
  onAddPart: (id: string, part: Omit<Part, 'id'>) => void;
  onRemovePart: (bookingId: string, partId: string) => void;
  onAddChatMessage: (bookingId: string, text: string) => void;
  onClaimJob: (id: string) => void;
}

const QUICK_PARTS = [
  { name: 'Ceramic Brake Pads (Front)', price: 75 },
  { name: 'Synthetic Engine Oil 5W-30', price: 45 },
  { name: 'Premium Oil Filter', price: 20 },
  { name: 'Laser-Iridium Spark Plug', price: 15 },
  { name: 'Heavy-Duty 12V Battery', price: 135 },
  { name: 'Cabin Air Filter Filter', price: 25 },
  { name: 'Coolant Fluid Top-Up', price: 12 }
];

export default function MechanicPortal({
  bookings,
  vehicles,
  chatMessages,
  onUpdateStatus,
  onUpdateMechanicNote,
  onAddPart,
  onRemovePart,
  onAddChatMessage,
  onClaimJob,
}: MechanicPortalProps) {
  const [selectedBookingId, setSelectedBookingId] = React.useState<string>('');
  const [filter, setFilter] = React.useState<'all' | 'pending' | 'active' | 'completed'>('all');
  
  // Custom part form state
  const [customPartName, setCustomPartName] = React.useState('');
  const [customPartPrice, setCustomPartPrice] = React.useState('');
  const [customPartQty, setCustomPartQty] = React.useState(1);

  // Findings note
  const [findingsNote, setFindingsNote] = React.useState('');

  // Messenger state
  const [typedMessage, setTypedMessage] = React.useState('');
  const chatContainerRef = React.useRef<HTMLDivElement>(null);

  // Auto scroll chat
  React.useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [chatMessages, selectedBookingId]);

  // Derived values
  const activeBooking = bookings.find((b) => b.id === selectedBookingId);
  const activeBookingVehicle = activeBooking
    ? vehicles.find((v) => v.id === activeBooking.vehicleId)
    : null;

  // Sync findings note when active booking changes
  React.useEffect(() => {
    if (activeBooking) {
      setFindingsNote(activeBooking.mechanicNote || '');
    }
  }, [selectedBookingId, activeBooking]);

  // Filtered Bookings
  const filteredBookings = bookings.filter((b) => {
    if (filter === 'pending') return b.status === 'Pending Approval';
    if (filter === 'active') return b.status !== 'Pending Approval' && b.status !== 'Completed';
    if (filter === 'completed') return b.status === 'Completed';
    return true;
  });

  const handleUpdateStatus = (status: BookingStatus) => {
    if (!selectedBookingId) return;
    onUpdateStatus(selectedBookingId, status);
  };

  const handleSaveFindings = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBookingId) return;
    onUpdateMechanicNote(selectedBookingId, findingsNote.trim());
  };

  const handleAddQuickPart = (part: { name: string; price: number }) => {
    if (!selectedBookingId) return;
    onAddPart(selectedBookingId, {
      name: part.name,
      price: part.price,
      quantity: 1
    });
  };

  const handleAddCustomPartSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBookingId || !customPartName || !customPartPrice) return;
    onAddPart(selectedBookingId, {
      name: customPartName.trim(),
      price: parseFloat(customPartPrice),
      quantity: Number(customPartQty)
    });
    setCustomPartName('');
    setCustomPartPrice('');
    setCustomPartQty(1);
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!typedMessage.trim() || !selectedBookingId) return;
    onAddChatMessage(selectedBookingId, typedMessage.trim());
    setTypedMessage('');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="mechanic-workspace">
      
      {/* 1. Left List panel - browse service requests */}
      <div className="lg:col-span-1 space-y-4">
        <div className="bg-white rounded-3xl border border-sky-100 shadow-sm p-4 text-left">
          <div className="flex items-center justify-between mb-4 border-b border-slate-50 pb-3">
            <div>
              <h2 className="text-sm font-black text-slate-800 tracking-tight flex items-center gap-1.5" id="mech-orders-heading">
                <Sliders className="w-4.5 h-4.5 text-brand-500" />
                Workshop Feed
              </h2>
              <p className="text-[10px] text-slate-400 font-medium">Browse, claim and manage user diagnostic requests.</p>
            </div>
            
            <span className="text-[10px] bg-brand-50 text-brand-700 font-black px-2 py-0.5 rounded-full">
              {bookings.length} jobs
            </span>
          </div>

          {/* Filtering */}
          <div className="grid grid-cols-4 gap-1 p-0.5 bg-slate-100 rounded-xl mb-4" id="filters-container">
            {(['all', 'pending', 'active', 'completed'] as const).map((opt) => (
              <button
                id={`filter-btn-${opt}`}
                key={opt}
                onClick={() => setFilter(opt)}
                className={`text-[9px] uppercase font-bold py-2 rounded-lg cursor-pointer transition-all ${
                  filter === opt
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>

          {/* List display */}
          <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1" id="order-feed-list">
            {filteredBookings.length === 0 ? (
              <div className="p-8 text-center text-slate-400 bg-slate-50/50 rounded-2xl border border-dashed border-slate-100">
                <AlertCircle className="w-8 h-8 text-slate-300 mx-auto" />
                <p className="text-xs font-bold text-slate-500 mt-2">No matching jobs found</p>
                <p className="text-[10px] text-slate-400 mt-1">Change filter or wait for customer bookings.</p>
              </div>
            ) : (
              filteredBookings.map((booking) => {
                const isSelected = selectedBookingId === booking.id;
                const vehicle = vehicles.find((v) => v.id === booking.vehicleId);
                const hasMechanic = !!booking.mechanicId;
                
                return (
                  <div
                    key={booking.id}
                    id={`mechanic-job-item-${booking.id}`}
                    onClick={() => setSelectedBookingId(booking.id)}
                    className={`p-4 rounded-2xl border text-left cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-brand-500 text-white border-brand-500 shadow-md'
                        : 'bg-white border-slate-100 hover:border-slate-200 shadow-sm'
                    }`}
                  >
                    <div className="flex justify-between items-start gap-1">
                      <span className={`text-[8px] font-extrabold uppercase px-2 py-0.5 rounded-full ${
                        isSelected 
                          ? 'bg-white/20 text-white' 
                          : booking.status === 'Completed'
                          ? 'bg-emerald-100 text-emerald-800'
                          : booking.status === 'Pending Approval'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-sky-100 text-brand-800'
                      }`}>
                        {booking.status}
                      </span>
                      
                      <span className={`text-[9px] font-mono font-medium ${isSelected ? 'text-brand-100' : 'text-slate-400'}`}>
                        WO-{booking.id.toUpperCase()}
                      </span>
                    </div>

                    <h4 className="text-xs font-black mt-2 leading-snug">
                      {booking.serviceType}
                    </h4>

                    <p className={`text-[10px] mt-1 font-semibold ${isSelected ? 'text-brand-100' : 'text-slate-500'}`}>
                      Vehicle: {vehicle ? `${vehicle.year} ${vehicle.make} ${vehicle.model}` : 'Unknown'}
                    </p>

                    <div className="mt-3 pt-3 border-t border-dashed border-white/20 flex justify-between items-center text-[10px]">
                      <span className="font-semibold">
                        Est: ${booking.totalAmount}
                      </span>
                      
                      {!hasMechanic && (
                        <span className={`px-2 py-0.5 rounded-md font-bold uppercase text-[8px] animate-pulse ${
                          isSelected ? 'bg-amber-400 text-slate-900' : 'bg-rose-100 text-rose-700'
                        }`}>
                          UNCLAIMED
                        </span>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* 2. Middle & Right Active Job Panel - update status, parts, and chat */}
      <div className="lg:col-span-2 text-left">
        <AnimatePresence mode="wait">
          {!activeBooking ? (
            <motion.div
              key="blank-state"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="bg-white rounded-3xl border border-sky-100 p-12 text-center text-slate-400 h-full flex flex-col justify-center items-center shadow-sm min-h-[450px]"
            >
              <Wrench className="w-16 h-16 stroke-[1] text-brand-300 mb-4 animate-spin-slow" />
              <h3 className="text-base font-bold text-slate-700 mb-1">No Active work order selected</h3>
              <p className="text-xs max-w-sm">Please select a job request from the Workshop Feed to update checkpoints, dispatch parts, or start client chat workspace.</p>
            </motion.div>
          ) : (
            <motion.div
              key={activeBooking.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              {/* Claim Banner if unclaimed */}
              {!activeBooking.mechanicId && (
                <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-amber-950" id="claim-job-banner">
                  <div className="flex items-start gap-2.5">
                    <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <h4 className="text-xs font-bold font-sans">This job is Unassigned!</h4>
                      <p className="text-[10px] text-amber-800">Review symptoms below and claim this task to begin adding parts and diagnostic updates.</p>
                    </div>
                  </div>
                  <button
                    id="btn-claim-workspace-job"
                    onClick={() => onClaimJob(activeBooking.id)}
                    className="bg-amber-600 hover:bg-amber-700 text-white font-extrabold text-[11px] uppercase tracking-wide px-4 py-2 rounded-xl transition cursor-pointer shrink-0"
                  >
                    Claim & Start Job
                  </button>
                </div>
              )}

              {/* Header Box */}
              <div className="bg-white border border-sky-100 rounded-3xl p-6 shadow-sm space-y-4">
                <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-brand-50 text-brand-600">
                        {activeBooking.status}
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono font-bold">
                        ID: WO-{activeBooking.id.toUpperCase()}
                      </span>
                    </div>
                    <h3 className="text-xl font-black text-slate-900">{activeBooking.serviceType}</h3>
                    <p className="text-xs text-slate-500 font-semibold">
                      Client Vehicle:{' '}
                      {activeBookingVehicle
                        ? `${activeBookingVehicle.year} ${activeBookingVehicle.make} ${activeBookingVehicle.model} (${activeBookingVehicle.licensePlate})`
                        : 'Checking garage...'}
                    </p>
                  </div>

                  <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100 text-right">
                    <span className="text-[9px] uppercase tracking-wider text-slate-400 font-black block">Billable Amount</span>
                    <span className="text-xl font-extrabold text-slate-950">${activeBooking.totalAmount}</span>
                  </div>
                </div>

                {/* Client notes / Description */}
                {activeBooking.notes && (
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100/50">
                    <span className="text-[9px] font-black uppercase text-slate-400 block mb-1">Customer reported concerns</span>
                    <p className="text-xs text-slate-600 font-medium leading-relaxed italic">
                      "{activeBooking.notes}"
                    </p>
                  </div>
                )}

                {/* Mechanic Update Task Status Workflow */}
                {activeBooking.mechanicId && (
                  <div className="pt-4 border-t border-slate-100" id="status-updater-section">
                    <span className="text-[9px] font-black uppercase text-slate-400 block mb-3">Update Repair Status Checklist</span>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {(['Approved', 'In Progress', 'Testing', 'Ready for Pickup', 'Completed'] as BookingStatus[]).map((st) => {
                        const isCurrent = activeBooking.status === st;
                        return (
                          <button
                            id={`status-btn-change-${st.toLowerCase().replace(/\s+/g, '-')}`}
                            key={st}
                            onClick={() => handleUpdateStatus(st)}
                            className={`p-2.5 rounded-xl text-[10px] font-bold border transition-all text-center cursor-pointer ${
                              isCurrent
                                ? 'bg-brand-500 text-white border-brand-500 shadow-sm font-black'
                                : 'bg-white text-slate-600 border-slate-100 hover:bg-slate-50'
                            }`}
                          >
                            {st}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* 2-Column Grid of Findings Note vs Parts list */}
              {activeBooking.mechanicId && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  
                  {/* Findings diagnostic block */}
                  <div className="bg-white border border-sky-100 rounded-3xl p-6 shadow-sm flex flex-col justify-between">
                    <div>
                      <h4 className="text-xs font-black uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-1">
                        <FileText className="w-4.5 h-4.5 text-brand-500" />
                        Technician Diagnoses
                      </h4>
                      <p className="text-[10px] text-slate-500 mb-4 font-medium">Keep notes updated so clients see real-time repair summaries on their invoice.</p>
                      
                      <form onSubmit={handleSaveFindings} className="space-y-3" id="mechanic-findings-form">
                        <textarea
                          id="findings-note-textarea"
                          rows={4}
                          value={findingsNote}
                          onChange={(e) => setFindingsNote(e.target.value)}
                          placeholder="Type details of diagnostics, parts ordered, or estimated timeline..."
                          className="w-full bg-slate-50 text-xs p-3 rounded-xl border border-slate-200 focus:border-brand-500 focus:outline-none resize-none font-medium"
                        />
                        <button
                          id="btn-save-findings"
                          type="submit"
                          className="w-full bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-[10px] uppercase py-3 rounded-xl tracking-wider transition-all cursor-pointer"
                        >
                          Submit Findings Notes
                        </button>
                      </form>
                    </div>
                  </div>

                  {/* Add Parts catalog section */}
                  <div className="bg-white border border-sky-100 rounded-3xl p-6 shadow-sm space-y-4" id="parts-add-section">
                    <div>
                      <h4 className="text-xs font-black uppercase tracking-wider text-slate-400 mb-1 flex items-center gap-1">
                        <Briefcase className="w-4.5 h-4.5 text-emerald-500" />
                        Billing Parts Breakdown
                      </h4>
                      <p className="text-[10px] text-slate-500 font-medium">Add required replacement components to update billing details.</p>
                    </div>

                    {/* Quick parts dispatch */}
                    <div>
                      <span className="text-[9px] font-bold text-slate-400 block mb-2">QUICK PARTS CATALOG</span>
                      <div className="flex flex-wrap gap-1.5" id="quick-parts-list">
                        {QUICK_PARTS.map((qp) => (
                          <button
                            id={`quick-part-add-${qp.name.toLowerCase().replace(/\s+/g, '-')}`}
                            key={qp.name}
                            type="button"
                            onClick={() => handleAddQuickPart(qp)}
                            className="bg-slate-100 hover:bg-brand-50 hover:text-brand-700 text-slate-700 text-[9px] font-extrabold px-2.5 py-1.5 rounded-lg border border-transparent hover:border-brand-200 transition-all cursor-pointer"
                          >
                            + {qp.name} (${qp.price})
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Custom part fields form */}
                    <form onSubmit={handleAddCustomPartSubmit} className="space-y-2 border-t border-slate-50 pt-3" id="custom-part-form">
                      <span className="text-[9px] font-bold text-slate-400 block">ADD CUSTOM PART</span>
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          id="custom-part-name-input"
                          type="text"
                          required
                          placeholder="Part description..."
                          value={customPartName}
                          onChange={(e) => setCustomPartName(e.target.value)}
                          className="bg-slate-50 text-[10px] p-2 rounded-xl border border-slate-200 focus:outline-none col-span-2 text-slate-800"
                        />
                        <input
                          id="custom-part-price-input"
                          type="number"
                          required
                          placeholder="Price per unit"
                          value={customPartPrice}
                          onChange={(e) => setCustomPartPrice(e.target.value)}
                          className="bg-slate-50 text-[10px] p-2 rounded-xl border border-slate-200 focus:outline-none text-slate-800"
                        />
                        <div className="flex bg-slate-50 rounded-xl border border-slate-200 overflow-hidden items-center text-[10px]">
                          <button
                            id="custom-part-qty-dec"
                            type="button"
                            onClick={() => setCustomPartQty(Math.max(1, customPartQty - 1))}
                            className="px-2.5 py-1 text-slate-500 hover:bg-slate-200"
                          >
                            -
                          </button>
                          <span className="flex-1 text-center font-bold text-slate-800">{customPartQty} Qty</span>
                          <button
                            id="custom-part-qty-inc"
                            type="button"
                            onClick={() => setCustomPartQty(customPartQty + 1)}
                            className="px-2.5 py-1 text-slate-500 hover:bg-slate-200"
                          >
                            +
                          </button>
                        </div>
                      </div>
                      <button
                        id="btn-add-custom-part-submit"
                        type="submit"
                        className="w-full bg-brand-500 hover:bg-brand-600 text-white font-extrabold text-[10px] py-2.5 rounded-xl transition cursor-pointer"
                      >
                        Add billing item
                      </button>
                    </form>

                    {/* Currently Added Parts List */}
                    <div className="pt-2">
                      <span className="text-[9px] font-black text-slate-400 block mb-2 uppercase">Parts added to this invoice ({activeBooking.partsUsed.length})</span>
                      {activeBooking.partsUsed.length === 0 ? (
                        <p className="text-[10px] text-slate-400 italic">No parts added yet. Click from quick inventory above.</p>
                      ) : (
                        <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1" id="added-parts-list">
                          {activeBooking.partsUsed.map((part) => (
                            <div
                              key={part.id}
                              className="bg-slate-50/50 p-2 border border-slate-100 rounded-xl flex items-center justify-between gap-3"
                              id={`part-item-${part.id}`}
                            >
                              <div>
                                <p className="text-[10px] font-bold text-slate-800">{part.name}</p>
                                <span className="text-[9px] text-slate-400 font-semibold">Qty: {part.quantity} × ${part.price}</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="text-[10px] font-extrabold text-slate-700">${part.price * part.quantity}</span>
                                <button
                                  id={`btn-remove-part-${part.id}`}
                                  type="button"
                                  onClick={() => onRemovePart(activeBooking.id, part.id)}
                                  className="text-slate-400 hover:text-rose-500 p-1 rounded-lg transition-colors cursor-pointer"
                                  aria-label="Remove part"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* 3. Mechanics Chat panel with this specific client */}
              {activeBooking.mechanicId && (
                <div className="bg-white border border-sky-100 rounded-3xl p-6 shadow-sm space-y-4" id="mechanic-chat-section">
                  <div className="flex items-center justify-between border-b border-slate-50 pb-3">
                    <div className="flex items-center gap-2.5">
                      <div className="p-2.5 bg-brand-50 rounded-2xl text-brand-500">
                        <MessageSquare className="w-4.5 h-4.5" />
                      </div>
                      <div>
                        <h4 className="text-xs font-black text-slate-800 uppercase tracking-wide">Client Communication Workspace</h4>
                        <p className="text-[10px] text-slate-400 font-medium">Chat directly with the vehicle driver regarding estimates or timings.</p>
                      </div>
                    </div>
                    
                    <span className="text-[9px] uppercase font-black text-slate-400">
                      Live connection
                    </span>
                  </div>

                  {/* Messages container box */}
                  <div className="bg-slate-50/30 rounded-2xl border border-slate-100 h-64 flex flex-col justify-between overflow-hidden">
                    <div ref={chatContainerRef} className="flex-1 p-4 overflow-y-auto space-y-2.5 text-xs" id="mechanic-chat-messages">
                      {chatMessages.filter((m) => m.bookingId === activeBooking.id).length === 0 ? (
                        <div className="h-full flex items-center justify-center text-center text-slate-400 p-8">
                          <p className="italic">No messages exchange started yet. Send client a welcoming status check message!</p>
                        </div>
                      ) : (
                        chatMessages
                          .filter((m) => m.bookingId === activeBooking.id)
                          .map((msg) => {
                            const isMe = msg.sender === 'mechanic';
                            return (
                              <div
                                key={msg.id}
                                className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
                                id={`mechanic-msg-${msg.id}`}
                              >
                                <div
                                  className={`max-w-md p-3 rounded-xl shadow-sm text-xs ${
                                    isMe
                                      ? 'bg-brand-500 text-white rounded-br-none'
                                      : 'bg-white text-slate-800 border border-slate-100 rounded-bl-none'
                                  }`}
                                >
                                  <span className="block text-[8px] opacity-75 font-bold uppercase mb-0.5">
                                    {isMe ? 'You (Mechanic)' : 'Client (Driver)'}
                                  </span>
                                  <p className="leading-relaxed font-semibold">{msg.text}</p>
                                  <span className={`text-[7px] float-right mt-1.5 opacity-60 ${isMe ? 'text-white' : 'text-slate-400'}`}>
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

                    {/* Chat messaging keyboard input */}
                    <form onSubmit={handleSendMessage} className="p-3 border-t border-slate-100 bg-white flex gap-2">
                      <input
                        id="mechanic-chat-text-input"
                        type="text"
                        value={typedMessage}
                        onChange={(e) => setTypedMessage(e.target.value)}
                        placeholder="Type a message to the vehicle client..."
                        className="flex-1 bg-slate-50 border border-slate-200 focus:border-brand-500 rounded-xl px-4 text-xs focus:outline-none"
                      />
                      <button
                        id="mechanic-chat-send-btn"
                        type="submit"
                        className="bg-brand-500 hover:bg-brand-600 text-white p-2.5 rounded-xl transition duration-150 cursor-pointer"
                      >
                        <Send className="w-4 h-4" />
                      </button>
                    </form>
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

    </div>
  );
}
