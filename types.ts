export type User = {
  id: string;
  name: string;
  email: string; // Must be .edu or university domain
  rollNumber: string;
  avatar: string;
  verified: boolean;
  credits: number;
  rating: number;
};

export type Category = 
  | 'Books' 
  | 'Electronics' 
  | 'Furniture' 
  | 'Cycles' 
  | 'Clothes' 
  | 'Events' 
  | 'Stationery'
  | 'Other';

export type ListingType = 'Sell' | 'Rent' | 'Exchange';

export type Condition = 'New' | 'Like New' | 'Good' | 'Fair' | 'Poor';

export type CampusLocation = 'Library' | 'Main Gate' | 'Hostel A' | 'Hostel B' | 'Canteen' | 'Sports Complex';

export type Listing = {
  id: string;
  sellerId: string;
  title: string;
  description: string;
  price: number;
  originalPrice?: number;
  images: string[];
  category: Category;
  type: ListingType;
  condition: Condition;
  negotiable: boolean;
  urgent: boolean;
  exchangeInterest?: string; // What they want in return
  location: CampusLocation;
  createdAt: number;
  status: 'Active' | 'Sold' | 'Rented';
};

export type Announcement = {
  id: string;
  authorId: string;
  type: 'Lost' | 'Found' | 'Roommate' | 'General';
  title: string;
  description: string;
  createdAt: number;
};

export type Request = {
  id: string;
  requesterId: string;
  title: string;
  description: string;
  category: Category;
  budget: number;
  createdAt: number;
  status: 'Active' | 'Fulfilled';
};

export type Message = {
  id: string;
  senderId: string;
  text: string;
  timestamp: number;
  isSystem?: boolean;
};

export type ChatSession = {
  id: string;
  participants: string[];
  listingId?: string;
  requestId?: string;
  messages: Message[];
  lastMessageAt: number;
};