import { Vehicle, Booking, ChatMessage, AvailableService, Notification } from './types';

export const INITIAL_VEHICLES: Vehicle[] = [
  {
    id: 'v1',
    make: 'Honda',
    model: 'Civic',
    year: 2019,
    licensePlate: 'NHW212',
    mileage: 45200,
  },
  {
    id: 'v2',
    make: 'Tesla',
    model: 'Model 3',
    year: 2021,
    licensePlate: '8YTR42',
    mileage: 28900,
  },
  {
    id: 'v3',
    make: 'Ducati',
    model: 'Monster',
    year: 2023,
    licensePlate: 'DUC-999',
    mileage: 4200,
  }
];

export const AVAILABLE_SERVICES: AvailableService[] = [
  {
    name: 'Standard Logbook Maintenance',
    description: 'Comprehensive multi-point inspection, coolant levels, fluid top-up, and mechanical check.',
    estimatedPrice: 150,
    duration: '2-3 hours'
  },
  {
    name: 'Synthetic Oil Change & Filter',
    description: 'Premium synthetic oil replacement, new high-performance oil filter, and service light reset.',
    estimatedPrice: 75,
    duration: '45 mins'
  },
  {
    name: 'Brake Pad & Rotor Replacement',
    description: 'Fresh ceramic brake pads installed and brand new brake rotors on the front or rear axle.',
    estimatedPrice: 220,
    duration: '2 hours'
  },
  {
    name: 'Engine Diagnostic & Diagnostic Scan',
    description: 'Full ECU scan to read warning lights, analyze engine sensor outputs, and diagnose faults.',
    estimatedPrice: 90,
    duration: '1-2 hours'
  },
  {
    name: 'Suspension & Steering Alignment',
    description: 'Laser-guided wheel alignment, suspension bushing check, and steering column adjustment.',
    estimatedPrice: 110,
    duration: '1 hour'
  }
];

export const INITIAL_BOOKINGS: Booking[] = [
  {
    id: 'b1',
    vehicleId: 'v1',
    serviceType: 'Brake Pad & Rotor Replacement',
    scheduledDate: '2026-05-15',
    scheduledTime: '10:00 AM',
    status: 'Completed',
    notes: 'Squeaking sound coming from front-right wheel when braking.',
    mechanicNote: 'Replaced heavily worn front brake pads and installed smooth new rotors. Tested on road, working brilliantly.',
    partsUsed: [
      { id: 'p1', name: 'Ceramic Brake Pads (Front)', price: 75, quantity: 1 },
      { id: 'p2', name: 'High-Performance Rotors', price: 95, quantity: 2 }
    ],
    basePrice: 220,
    totalAmount: 485, // 220 base + 75 + 190
    rating: 5,
    review: 'Squeaking is completely gone, very quick service and great mechanic notes!',
    mechanicId: 'm1',
    mechanicName: 'Alex Rivera',
    createdAt: '2026-05-14T08:30:00Z'
  },
  {
    id: 'b2',
    vehicleId: 'v3',
    serviceType: 'Engine Diagnostic & Diagnostic Scan',
    scheduledDate: '2026-05-31',
    scheduledTime: '01:30 PM',
    status: 'In Progress',
    notes: 'Check engine light on. Bike is vibrating slightly more than usual at idle.',
    mechanicNote: 'Found a minor oxygen sensor fault. Ordering replacement part.',
    partsUsed: [
      { id: 'p3', name: 'O2 Sensor (Bosch)', price: 120, quantity: 1 }
    ],
    basePrice: 90,
    totalAmount: 210, // 90 base + 120
    mechanicId: 'm1',
    mechanicName: 'Alex Rivera',
    createdAt: '2026-05-30T10:00:00Z'
  },
  {
    id: 'b3',
    vehicleId: 'v2',
    serviceType: 'Standard Logbook Maintenance',
    scheduledDate: '2026-06-03',
    scheduledTime: '09:00 AM',
    status: 'Pending Approval',
    notes: 'Standard 30,000 mile checkup. Please rotate the tires if possible.',
    partsUsed: [],
    basePrice: 150,
    totalAmount: 150,
    createdAt: '2026-05-31T09:12:00Z'
  }
];

export const INITIAL_CHAT_MESSAGES: ChatMessage[] = [
  {
    id: 'c1',
    bookingId: 'b2',
    sender: 'mechanic',
    senderName: 'Alex Rivera (Mechanic)',
    text: 'Hi there! I scanned your Ducati and found a fault code for the oxygen sensor. It needs to be replaced. I’ve added it to the invoice parts list. Is that alright with you?',
    timestamp: '2026-05-31T10:15:00Z'
  },
  {
    id: 'c2',
    bookingId: 'b2',
    sender: 'customer',
    senderName: 'Bps Friends',
    text: 'Oh, I see. Yes, please go ahead and change it. Will it be ready by this evening?',
    timestamp: '2026-05-31T10:20:00Z'
  },
  {
    id: 'c3',
    bookingId: 'b2',
    sender: 'mechanic',
    senderName: 'Alex Rivera (Mechanic)',
    text: 'Yes! The part is arriving in 30 minutes. I will install, run a diagnostics clean, test drive, and have it ready around 4:00 PM today.',
    timestamp: '2026-05-31T10:25:00Z'
  }
];

export const INITIAL_NOTIFICATIONS: Notification[] = [
  {
    id: 'n1',
    bookingId: 'b1',
    title: 'Service Completed 🎉',
    message: 'Your Honda Civic service is complete and ready for pickup!',
    read: true,
    timestamp: '2026-05-15T12:00:00Z',
    type: 'status_change'
  },
  {
    id: 'n2',
    bookingId: 'b2',
    title: 'Ducati Moved to "In Progress"',
    message: 'Mechanic Alex Rivera has started diagnosing your Ducati Monster.',
    read: false,
    timestamp: '2026-05-31T10:05:00Z',
    type: 'status_change'
  }
];
