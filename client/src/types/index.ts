export type Role = 'CUSTOMER' | 'PROVIDER' | 'ADMIN';

export type BookingStatus =
  | 'PENDING'
  | 'ACCEPTED'
  | 'REJECTED'
  | 'ON_THE_WAY'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'CANCELLED';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  phone?: string;
  avatar?: string;
  isSuspended?: boolean;
  providerProfile?: ProviderProfile;
}

export interface ServiceCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
  iconName: string;
  image?: string;
  popularOrder?: number;
  _count?: {
    services: number;
  };
}

export interface Service {
  id: string;
  providerProfileId: string;
  categoryId: string;
  title: string;
  description?: string;
  price: number;
  durationEstimate?: string;
  category?: ServiceCategory;
}

export interface Review {
  id: string;
  bookingId: string;
  customerId: string;
  providerProfileId: string;
  rating: number;
  comment: string;
  createdAt: string;
  customer?: {
    name: string;
    avatar?: string;
  };
  booking?: {
    serviceTitle: string;
    date: string;
  };
}

export interface ProviderProfile {
  id: string;
  userId: string;
  businessName: string;
  bio?: string;
  experienceYears: number;
  address: string;
  area: string;
  city: string;
  lat: number;
  lng: number;
  isVerified: boolean;
  isAvailable: boolean;
  rating: number;
  reviewCount: number;
  workingHours: string;
  minPrice: number;
  maxPrice: number;
  distanceKm?: number;
  user?: User;
  services?: Service[];
  reviews?: Review[];
}

export interface Booking {
  id: string;
  customerId: string;
  providerId: string;
  serviceId?: string;
  serviceTitle: string;
  date: string;
  timeSlot: string;
  address: string;
  issueDescription?: string;
  imageUrl?: string;
  status: BookingStatus;
  totalPrice: number;
  createdAt: string;
  customer?: User;
  provider?: User;
  review?: Review;
}

export interface Message {
  id: string;
  bookingId: string;
  senderId: string;
  receiverId: string;
  content: string;
  createdAt: string;
  sender?: User;
}

export interface Favorite {
  id: string;
  customerId: string;
  providerProfileId: string;
  providerProfile?: ProviderProfile;
}
