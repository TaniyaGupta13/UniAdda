import { Listing, User, Announcement, ChatSession, Request } from './types';

export const CURRENT_USER_ID = 'user_1';

export const MOCK_USERS: Record<string, User> = {
  'user_1': {
    id: 'user_1',
    name: 'Rahul Sharma',
    email: 'rahul.s@srmap.edu.in',
    rollNumber: 'AP21110010045',
    avatar: 'https://picsum.photos/200/200?random=1',
    verified: true,
    credits: 120,
    rating: 4.8
  },
  'user_2': {
    id: 'user_2',
    name: 'Priya Patel',
    email: 'priya.p@srmap.edu.in',
    rollNumber: 'AP21110010012',
    avatar: 'https://picsum.photos/200/200?random=2',
    verified: true,
    credits: 50,
    rating: 4.5
  },
  'user_3': {
    id: 'user_3',
    name: 'Amit Verma',
    email: 'amit.v@srmap.edu.in',
    rollNumber: 'AP20110010033',
    avatar: 'https://picsum.photos/200/200?random=3',
    verified: true,
    credits: 200,
    rating: 5.0
  }
};

export const MOCK_LISTINGS: Listing[] = [
  {
    id: 'l1',
    sellerId: 'user_2',
    title: 'Engineering Mathematics by HK Dass',
    description: 'Used for 1 semester. Good condition, no highlighting.',
    price: 350,
    originalPrice: 800,
    images: ['https://picsum.photos/400/300?random=10'],
    category: 'Books',
    type: 'Exchange',
    condition: 'Good',
    negotiable: true,
    urgent: false,
    exchangeInterest: 'Thermodynamics Book',
    location: 'Library',
    createdAt: Date.now() - 86400000,
    status: 'Active'
  },
  {
    id: 'l2',
    sellerId: 'user_3',
    title: 'Scientific Calculator fx-991EX',
    description: 'Classwiz. Essential for exams. Renting it out as I am done with exams.',
    price: 50, // per day/week implied
    originalPrice: 1200,
    images: ['https://picsum.photos/400/300?random=11'],
    category: 'Electronics',
    type: 'Rent',
    condition: 'Like New',
    negotiable: false,
    urgent: true,
    location: 'Hostel A',
    createdAt: Date.now() - 172800000,
    status: 'Active'
  },
  {
    id: 'l3',
    sellerId: 'user_2',
    title: 'Hercules Cycle - 21 Gear',
    description: 'Moving out, need to sell urgent. Brakes recently serviced.',
    price: 4500,
    images: ['https://picsum.photos/400/300?random=12'],
    category: 'Cycles',
    type: 'Sell',
    condition: 'Fair',
    negotiable: true,
    urgent: true,
    location: 'Main Gate',
    createdAt: Date.now() - 43200000,
    status: 'Active'
  },
  {
    id: 'l4',
    sellerId: 'user_3',
    title: 'Study Table Lamp',
    description: 'Rechargeable LED lamp.',
    price: 300,
    images: ['https://picsum.photos/400/300?random=13'],
    category: 'Furniture',
    type: 'Sell',
    condition: 'Good',
    negotiable: false,
    urgent: false,
    location: 'Hostel B',
    createdAt: Date.now() - 20000000,
    status: 'Active'
  }
];

export const MOCK_ANNOUNCEMENTS: Announcement[] = [
  {
    id: 'a1',
    authorId: 'user_2',
    type: 'Lost',
    title: 'Lost Blue Water Bottle',
    description: 'Left it in LH-2 yesterday. Has a sticker on it.',
    createdAt: Date.now() - 3600000
  },
  {
    id: 'a2',
    authorId: 'user_3',
    type: 'Roommate',
    title: 'Need Roommate for Flat',
    description: '2BHK near Back Gate. Rent 5k.',
    createdAt: Date.now() - 90000000
  }
];

export const MOCK_REQUESTS: Request[] = [
  {
    id: 'r1',
    requesterId: 'user_1',
    title: 'Need 1st Sem Physics Book',
    description: 'Looking for Halliday Resnick. Willing to pay around 400.',
    category: 'Books',
    budget: 400,
    createdAt: Date.now() - 100000,
    status: 'Active'
  },
  {
    id: 'r2',
    requesterId: 'user_3',
    title: 'Phone Charger Type C',
    description: 'Mine broke. Urgent.',
    category: 'Electronics',
    budget: 150,
    createdAt: Date.now() - 200000,
    status: 'Active'
  },
  {
    id: 'r3',
    requesterId: 'user_1',
    title: 'Scientific Calculator',
    description: 'Need one for tomorrow exam. Can buy or rent.',
    category: 'Electronics',
    budget: 500,
    createdAt: Date.now() - 360000000,
    status: 'Active'
  }
];

export const MOCK_CHATS: ChatSession[] = [
  {
    id: 'c1',
    participants: ['user_1', 'user_2'],
    listingId: 'l1',
    lastMessageAt: Date.now(),
    messages: [
      { id: 'm1', senderId: 'user_1', text: 'Hi, is the math book available?', timestamp: Date.now() - 3600000 },
      { id: 'm2', senderId: 'user_2', text: 'Yes it is! Do you have the Thermodynamics book to swap?', timestamp: Date.now() - 3500000 }
    ]
  }
];