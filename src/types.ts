export interface Vehicle {
  id: string;
  make: string;
  model: string;
  year: number;
  licensePlate: string;
  mileage?: number;
}

export type BookingStatus =
  | 'Pending Approval'
  | 'Approved'
  | 'In Progress'
  | 'Testing'
  | 'Ready for Pickup'
  | 'Completed';

export interface Part {
  id: string;
  name: string;
  price: number;
  quantity: number;
}

export interface Booking {
  id: string;
  vehicleId: string;
  serviceType: string;
  scheduledDate: string;
  scheduledTime: string;
  status: BookingStatus;
  notes: string;
  mechanicNote?: string;
  partsUsed: Part[];
  basePrice: number;
  totalAmount: number;
  rating?: number;
  review?: string;
  mechanicId?: string;
  mechanicName?: string;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  bookingId: string;
  sender: 'customer' | 'mechanic';
  senderName: string;
  text: string;
  timestamp: string;
}

export interface Notification {
  id: string;
  bookingId: string;
  title: string;
  message: string;
  read: boolean;
  timestamp: string;
  type: 'status_change' | 'chat' | 'booking_created' | 'system';
}

export interface AvailableService {
  name: string;
  description: string;
  estimatedPrice: number;
  duration: string;
}
