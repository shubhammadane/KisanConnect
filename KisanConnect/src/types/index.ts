// Core domain types for KisanConnect.
// These mirror the future FastAPI / PostgreSQL schema so that services can be swapped for API calls.

export type Role = 'farmer' | 'buyer' | 'admin';
export type Lang = 'en' | 'mr' | 'hi';
export type VerificationStatus = 'verified' | 'pending' | 'rejected';
export type Category = 'vegetables' | 'fruits' | 'grains' | 'pulses' | 'oilseeds' | 'spices' | 'cashCrops';
export type Unit = 'kg' | 'quintal' | 'ton';
export type Grade = 'A' | 'B' | 'C';
export type AvailabilityType = 'ready' | 'upcoming';
export type ListingStatus = 'active' | 'inactive' | 'pendingApproval' | 'removed';
export type CropStage = 'sowing' | 'vegetative' | 'flowering' | 'fruiting' | 'maturing' | 'harvestReady';
export type BusinessType =
  | 'hotel' | 'restaurant' | 'mess' | 'canteen' | 'hostel' | 'catering' | 'hospital' | 'contractor';

export type OrderStatus =
  | 'pending' | 'negotiation' | 'confirmed' | 'preparing' | 'readyForDispatch' | 'delivered' | 'cancelled';

export type EnquiryStatus = 'pending' | 'accepted' | 'rejected';
export type NegotiationStatus = 'open' | 'agreed' | 'rejected' | 'dealConfirmed';
export type OfferStatus = 'pending' | 'accepted' | 'rejected' | 'countered';

export interface Location {
  district: string;
  taluka: string;
  village: string;
}

export interface User {
  id: string;
  name: string;
  mobile: string;
  email: string;
  password: string; // prototype only – never store plain passwords in production
  role: Role;
  businessName: string;
  businessType?: BusinessType;
  location: Location;
  address: string;
  photo?: string; // data URL
  documentName?: string;
  verification: VerificationStatus;
  createdAt: string;
  savedListingIds: string[];
  recentlyViewedFarmerIds: string[];
}

export interface Listing {
  id: string;
  farmerId: string;
  productKey: string; // catalogue key, e.g. "onion" (translated in UI)
  customName?: string; // used if productKey === 'other'
  category: Category;
  images: string[]; // data URLs; empty -> generated illustration
  description: string;
  quantity: number;
  unit: Unit;
  price: number; // ₹ per unit
  grade: Grade;
  location: Location;
  availability: AvailabilityType;
  dispatchDate?: string; // ready stock
  harvestDate?: string; // upcoming harvest
  cropStage?: CropStage;
  status: ListingStatus;
  createdAt: string;
  views: number;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  text: string;
  createdAt: string;
  kind: 'text' | 'offer' | 'system';
  offer?: Offer;
}

export interface Offer {
  id: string;
  byUserId: string;
  price: number;
  quantity: number;
  deliveryDate: string;
  status: OfferStatus;
}

export interface Conversation {
  id: string;
  listingId: string;
  farmerId: string;
  buyerId: string;
  messages: ChatMessage[];
  enquiryStatus: EnquiryStatus;
  negotiationStatus: NegotiationStatus;
  agreedOfferId?: string;
  orderId?: string;
  unread: Record<string, number>; // userId -> unread count
  createdAt: string;
  updatedAt: string;
}

export interface Order {
  id: string; // e.g. KC-2026-0001
  conversationId?: string;
  listingId: string;
  farmerId: string;
  buyerId: string;
  productKey: string;
  productName?: string;
  quantity: number;
  unit: Unit;
  price: number;
  total: number;
  deliveryDate: string;
  status: OrderStatus;
  createdAt: string;
  history: { status: OrderStatus; at: string }[];
}

export interface Review {
  id: string;
  orderId: string;
  fromUserId: string;
  toUserId: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface BulkRequirement {
  id: string;
  buyerId: string;
  productKey: string;
  customName?: string;
  quantity: number;
  unit: Unit;
  maxPrice: number;
  deliveryDate: string;
  grade: Grade;
  district: string;
  taluka: string;
  businessName: string;
  instructions: string;
  status: 'open' | 'closed';
  createdAt: string;
}

export type NotificationType =
  | 'enquiry' | 'reply' | 'counterOffer' | 'offerAccepted' | 'offerRejected' | 'dealConfirmed'
  | 'listingApproved' | 'listingRemoved' | 'verification' | 'orderStatus' | 'review' | 'requirement';

export interface AppNotification {
  id: string;
  userId: string;
  type: NotificationType;
  params: Record<string, string | number>;
  link?: string;
  read: boolean;
  createdAt: string;
}

export interface Complaint {
  id: string;
  fromUserId: string;
  againstUserId?: string;
  listingId?: string;
  subject: string;
  message: string;
  status: 'open' | 'resolved' | 'dismissed';
  createdAt: string;
}

export interface ListingReport {
  id: string;
  listingId: string;
  byUserId: string;
  reason: string;
  status: 'open' | 'resolved';
  createdAt: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  message: string;
  createdAt: string;
}

export interface Database {
  version: number;
  users: User[];
  listings: Listing[];
  conversations: Conversation[];
  orders: Order[];
  reviews: Review[];
  requirements: BulkRequirement[];
  notifications: AppNotification[];
  complaints: Complaint[];
  reports: ListingReport[];
  contacts: ContactMessage[];
}
