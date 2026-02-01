import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
  Home, 
  Search, 
  PlusCircle, 
  MessageCircle, 
  User as UserIcon, 
  Bell, 
  Menu,
  X,
  Mic,
  Volume2,
  Filter,
  LogOut,
  MapPin,
  Camera,
  TriangleAlert,
  Phone,
  ChevronLeft,
  Eye,
  EyeOff,
  Settings,
  Wallet,
  ChevronRight,
  CreditCard,
  Shield,
  HelpCircle,
  CheckCircle,
  Star,
  Lock,
  Users,
  Megaphone,
  HandHeart,
  SearchCheck,
  Move
} from 'lucide-react';
import { MOCK_LISTINGS, MOCK_USERS, MOCK_ANNOUNCEMENTS, MOCK_CHATS, MOCK_REQUESTS, CURRENT_USER_ID } from './constants';
import { Listing, User, Category, Condition, CampusLocation, Announcement, ChatSession, Request } from './types';
import { ListingCard } from './components/ListingCard';
import { Button } from './components/Button';
import { getPriceSuggestion, parseVoiceSearch } from './services/geminiService';

// --- View Definitions ---
type View = 'LOGIN' | 'HOME' | 'DETAILS' | 'CREATE' | 'CHAT' | 'PROFILE' | 'PUBLIC_PROFILE' | 'BOARD' | 'SETTINGS' | 'WALLET';

// --- Components defined outside App to prevent re-mount/state loss ---

interface LoginViewProps {
  allUsers: Record<string, User>;
  setAllUsers: React.Dispatch<React.SetStateAction<Record<string, User>>>;
  setCurrentUser: (u: User) => void;
  setCurrentView: (v: View) => void;
}

const LoginView: React.FC<LoginViewProps> = ({ allUsers, setAllUsers, setCurrentUser, setCurrentView }) => {
  const [mode, setMode] = useState<'LOGIN' | 'SIGNUP'>('LOGIN');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    rollNumber: '',
    password: '',
    confirmPassword: ''
  });
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const validate = () => {
    const email = formData.email.trim();
    const password = formData.password.trim();
    const name = formData.name.trim();
    const rollNumber = formData.rollNumber.trim();

    // Common validations
    if (!email) return "Email is required";
    if (!email.toLowerCase().endsWith('@srmap.edu.in')) {
      return "Email must end with @srmap.edu.in";
    }
    if (!password) return "Password is required";

    // Signup specific
    if (mode === 'SIGNUP') {
      if (!name) return "Name is required";
      
      const rollRegex = /^AP\d{11}$/i; 
      if (!rollRegex.test(rollNumber)) {
        return "Roll No must be 'AP' followed by 11 digits (e.g. AP21110010045)";
      }

      if (password.length < 6) return "Password must be at least 6 characters";
      if (password !== formData.confirmPassword.trim()) {
        return "Passwords do not match";
      }
    }
    return null;
  };

  const handleSubmit = () => {
    setError('');
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    // Normalize inputs
    const emailInput = formData.email.trim().toLowerCase();
    const rollNumberInput = formData.rollNumber.trim().toUpperCase();

    if (mode === 'LOGIN') {
      // Authenticate against allUsers
      const foundUser = Object.values(allUsers).find((u: User) => u.email.toLowerCase() === emailInput);
      
      if (foundUser) {
         setCurrentUser(foundUser);
         setCurrentView('HOME');
      } else {
         setError("Account not found. Please Sign Up first.");
      }
    } else {
      // Create new user
      const exists = Object.values(allUsers).some((u: User) => 
        u.email.toLowerCase() === emailInput || u.rollNumber === rollNumberInput
      );
      
      if (exists) {
        setError("User with this email or roll number already exists. Please Sign In.");
        return;
      }

      const newUser: User = {
        id: `u_${Date.now()}`,
        name: formData.name.trim(),
        email: emailInput,
        rollNumber: rollNumberInput,
        avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(formData.name.trim())}&background=random`,
        verified: true,
        credits: 0, // Initial credits are 0 as per new requirement
        rating: 0
      };

      setAllUsers(prev => ({...prev, [newUser.id]: newUser}));
      setCurrentUser(newUser);
      setCurrentView('HOME');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md transition-all duration-300">
        <div className="text-center mb-6">
          <h1 className="text-3xl font-black text-indigo-600 tracking-tight">UniAdda</h1>
          <p className="text-gray-500 text-sm mt-1">SRM AP Campus Marketplace</p>
        </div>
        
        <div className="space-y-4">
          {error && (
            <div className="bg-red-50 text-red-600 text-sm p-3 rounded-lg flex items-start gap-2">
              <TriangleAlert className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {mode === 'SIGNUP' && (
            <>
              <div>
                <label className="label">Full Name</label>
                <input 
                  type="text"
                  name="name"
                  autoComplete="name"
                  className="input text-gray-900"
                  placeholder="Rahul Sharma"
                  value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                />
              </div>
              <div>
                <label className="label">Roll Number</label>
                <input 
                  type="text"
                  name="rollNumber"
                  className="input text-gray-900"
                  placeholder="AP21110010001"
                  maxLength={13}
                  value={formData.rollNumber}
                  onChange={e => setFormData({...formData, rollNumber: e.target.value.toUpperCase()})}
                />
                <p className="text-[10px] text-gray-400 mt-1">Format: AP followed by 11 digits</p>
              </div>
            </>
          )}

          <div>
            <label className="label">University Email</label>
            <input 
              type="email" 
              name="email"
              autoComplete="username email"
              placeholder="name@srmap.edu.in"
              className="input text-gray-900"
              value={formData.email}
              onChange={e => setFormData({...formData, email: e.target.value})}
            />
          </div>

          <div className="relative">
            <label className="label">Password</label>
            <input 
              type={showPassword ? "text" : "password"}
              name="password"
              autoComplete={mode === 'LOGIN' ? "current-password" : "new-password"}
              placeholder="••••••"
              className="input pr-10 text-gray-900"
              value={formData.password}
              onChange={e => setFormData({...formData, password: e.target.value})}
            />
            <button 
              type="button"
              className="absolute right-3 top-8 text-gray-400 hover:text-gray-600"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <EyeOff className="w-4 h-4"/> : <Eye className="w-4 h-4"/>}
            </button>
          </div>

          {mode === 'SIGNUP' && (
            <div>
              <label className="label">Confirm Password</label>
              <input 
                type="password"
                name="confirmPassword"
                autoComplete="new-password"
                placeholder="••••••"
                className="input text-gray-900"
                value={formData.confirmPassword}
                onChange={e => setFormData({...formData, confirmPassword: e.target.value})}
              />
            </div>
          )}

          <Button 
            className="w-full py-3 text-lg mt-2 shadow-lg shadow-indigo-100" 
            onClick={handleSubmit}
          >
            {mode === 'LOGIN' ? 'Sign In' : 'Create Account'}
          </Button>

          <div className="text-center pt-4 border-t border-gray-100">
            <p className="text-sm text-gray-500">
              {mode === 'LOGIN' ? "New to Campus?" : "Already have an account?"}
            </p>
            <button 
              onClick={() => {
                setMode(mode === 'LOGIN' ? 'SIGNUP' : 'LOGIN');
                setError('');
              }}
              className="text-indigo-600 font-bold hover:underline text-sm mt-1"
            >
              {mode === 'LOGIN' ? "Create an Account" : "Login Here"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- Draggable Back Button Component ---
const DraggableBackButton: React.FC<{ onClick: () => void }> = ({ onClick }) => {
    const [pos, setPos] = useState({ x: window.innerWidth - 70, y: window.innerHeight - 150 });
    const [isDragging, setIsDragging] = useState(false);
    const offsetRef = useRef({ x: 0, y: 0 });
    const startTimeRef = useRef(0);

    const handleStart = (clientX: number, clientY: number) => {
        setIsDragging(true);
        offsetRef.current = { x: clientX - pos.x, y: clientY - pos.y };
        startTimeRef.current = Date.now();
    };

    const handleMove = (clientX: number, clientY: number) => {
        if (!isDragging) return;
        setPos({
            x: clientX - offsetRef.current.x,
            y: clientY - offsetRef.current.y
        });
    };

    const handleEnd = () => {
        setIsDragging(false);
        const duration = Date.now() - startTimeRef.current;
        // If tap was short and didn't move much, treat as click
        if (duration < 200) {
            onClick();
        }
    };

    // Handle Global Mouse Events for smooth dragging
    useEffect(() => {
        const handleGlobalMove = (e: MouseEvent) => {
            if (isDragging) {
                e.preventDefault();
                handleMove(e.clientX, e.clientY);
            }
        };
        const handleGlobalUp = () => {
            if (isDragging) handleEnd();
        };

        if (isDragging) {
            window.addEventListener('mousemove', handleGlobalMove);
            window.addEventListener('mouseup', handleGlobalUp);
        }
        return () => {
            window.removeEventListener('mousemove', handleGlobalMove);
            window.removeEventListener('mouseup', handleGlobalUp);
        };
    }, [isDragging, pos]); // Dependencies for closure freshness

    return (
        <div 
            style={{ 
                left: `${pos.x}px`, 
                top: `${pos.y}px`, 
                touchAction: 'none' // Important for preventing scroll while dragging
            }}
            className="fixed z-[60] cursor-move transition-transform active:scale-95"
            onTouchStart={(e) => handleStart(e.touches[0].clientX, e.touches[0].clientY)}
            onTouchMove={(e) => { e.preventDefault(); handleMove(e.touches[0].clientX, e.touches[0].clientY); }}
            onTouchEnd={handleEnd}
            onMouseDown={(e) => handleStart(e.clientX, e.clientY)}
        >
            <button 
              className="bg-gray-900/90 backdrop-blur-md text-white w-12 h-12 rounded-full shadow-2xl shadow-indigo-500/20 border border-white/10 flex items-center justify-center group"
            >
              <ChevronLeft className="w-6 h-6 group-active:-translate-x-1 transition-transform" />
            </button>
        </div>
    );
};


function App() {
  // --- Global State ---
  // Using v3 keys to ensure fresh, consistent storage
  const [allUsers, setAllUsers] = useState<Record<string, User>>(() => {
    try {
      const savedUsers = localStorage.getItem('uniadda_users_v3');
      const parsedUsers = savedUsers ? JSON.parse(savedUsers) : {};
      // Merge MOCK_USERS with saved users. 
      // Saved users take precedence (in case a mock user was edited), 
      // but we ensure all MOCK_USERS are present initially.
      return { ...MOCK_USERS, ...parsedUsers };
    } catch (e) {
      console.error("Failed to load users from storage", e);
      return MOCK_USERS;
    }
  });

  // Persist allUsers changes to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('uniadda_users_v3', JSON.stringify(allUsers));
    } catch (e) {
      console.error("Failed to save users to storage", e);
    }
  }, [allUsers]);

  // Initialized to null to force Login on reload
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  // Sync currentUser changes back to allUsers state if different
  // We do NOT save to session storage here, enforcing login on reload.
  useEffect(() => {
    try {
      if (currentUser) {
        setAllUsers(prev => {
            const existing = prev[currentUser.id];
            // Sync if user data (like credits) changed during session
            if (JSON.stringify(existing) !== JSON.stringify(currentUser)) {
                return { ...prev, [currentUser.id]: currentUser };
            }
            return prev;
        });
      }
    } catch (e) {
      console.error("Failed to sync session", e);
    }
  }, [currentUser]);

  // Initialized to LOGIN to force Login screen on reload
  const [currentView, setCurrentView] = useState<View>('LOGIN');
  
  // Navigation History
  const [history, setHistory] = useState<View[]>([]);

  // Use this for drill-down navigation (Details, Chat Room, etc.)
  const navigateTo = (view: View) => {
    if (view === currentView) return;
    setHistory(prev => [...prev, currentView]);
    setCurrentView(view);
  };

  // Use this for Tab navigation (Home, Board, Chat List, Profile)
  const switchTab = (view: View) => {
    if (view === currentView) return;
    setHistory([]); // Clear history when switching main contexts
    setCurrentView(view);
    if (view === 'CHAT') setSelectedChatId(null); // Reset chat selection
  };

  const goBack = () => {
    // If inside a specific chat, handle back to chat list
    if (currentView === 'CHAT' && selectedChatId) {
       setSelectedChatId(null);
       return;
    }
    
    if (history.length > 0) {
       const prev = history[history.length - 1];
       setHistory(prev => prev.slice(0, -1));
       setCurrentView(prev);
    } else {
       // Fallback
       switchTab('HOME');
    }
  };

  const [listings, setListings] = useState<Listing[]>(MOCK_LISTINGS);
  const [announcements, setAnnouncements] = useState<Announcement[]>(MOCK_ANNOUNCEMENTS);
  const [requests, setRequests] = useState<Request[]>(MOCK_REQUESTS);
  const [chats, setChats] = useState<ChatSession[]>(MOCK_CHATS);
  const [notifications, setNotifications] = useState<{id: string, text: string, listingId: string}[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);
  
  // --- Navigation & Selection State ---
  const [selectedListing, setSelectedListing] = useState<Listing | null>(null);
  const [selectedChatId, setSelectedChatId] = useState<string | null>(null);
  const [viewProfileId, setViewProfileId] = useState<string | null>(null);

  // --- Filter State ---
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<Category | 'All'>('All');
  const [isListening, setIsListening] = useState(false); // Voice Search

  // --- Notification Logic ---
  useEffect(() => {
    if (!currentUser) return;

    // Check if any listings match the current user's active requests
    const userRequests = requests.filter(r => r.requesterId === currentUser.id && r.status === 'Active');
    const newMatches: {id: string, text: string, listingId: string}[] = [];

    userRequests.forEach(req => {
      listings.forEach(listing => {
        // Simple matching logic: same category and title similarity
        if (listing.category === req.category && listing.status === 'Active') {
          const listingWords = listing.title.toLowerCase().split(' ');
          const requestWords = req.title.toLowerCase().split(' ');
          const hasKeywordMatch = requestWords.some(w => w.length > 3 && listing.title.toLowerCase().includes(w));
          
          if (hasKeywordMatch) {
             // Avoid duplicate notifications
             const exists = notifications.some(n => n.listingId === listing.id && n.text.includes(req.title));
             if (!exists) {
               newMatches.push({
                 id: `n_${Date.now()}_${listing.id}`,
                 text: `Found "${listing.title}" matching your request: "${req.title}"`,
                 listingId: listing.id
               });
             }
          }
        }
      });
    });

    if (newMatches.length > 0) {
      setNotifications(prev => [...newMatches, ...prev]);
    }
  }, [listings, currentUser, requests]); // Re-run when listings change

  const handleLogout = () => {
    setCurrentUser(null);
    setCurrentView('LOGIN');
    setHistory([]);
  };

  // --- Helpers ---
  const getOtherParticipant = (chat: ChatSession) => {
    const otherId = chat.participants.find(p => p !== currentUser?.id);
    return otherId ? allUsers[otherId] : null;
  };

  const startChat = (listing: Listing) => {
    const existingChat = chats.find(c => 
      c.participants.includes(currentUser!.id) && 
      c.participants.includes(listing.sellerId) &&
      c.listingId === listing.id
    );

    if (existingChat) {
      setSelectedChatId(existingChat.id);
    } else {
      const newChat: ChatSession = {
        id: `c_${Date.now()}`,
        participants: [currentUser!.id, listing.sellerId],
        listingId: listing.id,
        messages: [],
        lastMessageAt: Date.now()
      };
      setChats([newChat, ...chats]);
      setSelectedChatId(newChat.id);
    }
    navigateTo('CHAT');
  };

  const startChatFromRequest = (request: Request) => {
    if (!currentUser) return;
    if (request.requesterId === currentUser.id) return;

    const existingChat = chats.find(c => 
        c.participants.includes(currentUser.id) && 
        c.participants.includes(request.requesterId) &&
        c.requestId === request.id
    );

    if (existingChat) {
        setSelectedChatId(existingChat.id);
    } else {
        const newChat: ChatSession = {
            id: `c_${Date.now()}`,
            participants: [currentUser.id, request.requesterId],
            requestId: request.id,
            messages: [{
                id: `m_${Date.now()}`,
                senderId: currentUser.id,
                text: `Hi, I saw your request for "${request.title}". I might have what you need!`,
                timestamp: Date.now()
            }],
            lastMessageAt: Date.now()
        };
        setChats([newChat, ...chats]);
        setSelectedChatId(newChat.id);
    }
    navigateTo('CHAT');
  };

  const startChatFromAnnouncement = (announcement: Announcement) => {
    if (!currentUser) return;
    if (announcement.authorId === currentUser.id) {
       alert("You posted this announcement!");
       return;
    }

    const existingChat = chats.find(c => 
      c.participants.includes(currentUser.id) && 
      c.participants.includes(announcement.authorId) &&
      c.listingId === announcement.id
    );

    if (existingChat) {
      setSelectedChatId(existingChat.id);
    } else {
      const newChat: ChatSession = {
        id: `c_${Date.now()}`,
        participants: [currentUser.id, announcement.authorId],
        listingId: announcement.id,
        messages: [],
        lastMessageAt: Date.now()
      };
      setChats([newChat, ...chats]);
      setSelectedChatId(newChat.id);
    }
    navigateTo('CHAT');
  };

  const handleVoiceSearch = async () => {
    if (!('webkitSpeechRecognition' in window)) {
      alert("Voice search not supported in this browser.");
      return;
    }
    setIsListening(true);
    const recognition = new (window as any).webkitSpeechRecognition();
    recognition.continuous = false;
    recognition.lang = 'en-US';

    recognition.onresult = async (event: any) => {
      const transcript = event.results[0][0].transcript;
      setSearchQuery(transcript);
      setIsListening(false);
      
      const parsed = await parseVoiceSearch(transcript);
      if (parsed.query) setSearchQuery(parsed.query);
      if (parsed.category) setActiveCategory(parsed.category as Category);
    };

    recognition.onerror = () => setIsListening(false);
    recognition.start();
  };

  // --- Filter Logic ---
  const filteredListings = listings.filter(l => {
    const matchCat = activeCategory === 'All' || l.category === activeCategory;
    const matchSearch = l.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                        l.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCat && matchSearch;
  });

  // --- Render Sub-Components ---

  const CreateListingView = () => {
    const [title, setTitle] = useState('');
    const [desc, setDesc] = useState('');
    const [cat, setCat] = useState<Category>('Other');
    const [cond, setCond] = useState<Condition>('Good');
    const [price, setPrice] = useState('');
    const [isThinking, setIsThinking] = useState(false);
    const [aiReasoning, setAiReasoning] = useState('');

    const handleAISuggest = async () => {
      if (!title) return alert("Enter a title first!");
      setIsThinking(true);
      const res = await getPriceSuggestion(title, cond, cat);
      if (res.min > 0) {
        setPrice(res.min.toString());
        setAiReasoning(`AI Suggestion: ₹${res.min} - ₹${res.max}. ${res.reasoning}`);
      }
      setIsThinking(false);
    };

    const handleSubmit = () => {
      const newItem: Listing = {
        id: `l_${Date.now()}`,
        sellerId: currentUser!.id,
        title,
        description: desc,
        category: cat,
        condition: cond,
        price: Number(price),
        images: [`https://picsum.photos/400/300?random=${Date.now()}`],
        type: 'Sell', 
        negotiable: true,
        urgent: false,
        location: 'Hostel A',
        createdAt: Date.now(),
        status: 'Active'
      };
      setListings([newItem, ...listings]);
      switchTab('HOME');
    };

    return (
      <div className="max-w-2xl mx-auto p-4 pb-24">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">List an Item</h2>
        
        <div className="space-y-6">
          <div className="w-full aspect-video bg-gray-100 rounded-xl border-2 border-dashed border-gray-300 flex flex-col items-center justify-center text-gray-500 cursor-pointer hover:bg-gray-50">
            <Camera className="w-8 h-8 mb-2" />
            <span>Tap to add photos</span>
          </div>

          <div>
            <label className="label">Item Name</label>
            <input className="input" value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Casio Calculator" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Category</label>
              <select className="input" value={cat} onChange={e => setCat(e.target.value as Category)}>
                {['Books', 'Electronics', 'Furniture', 'Cycles', 'Clothes', 'Events', 'Other'].map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Condition</label>
              <select className="input" value={cond} onChange={e => setCond(e.target.value as Condition)}>
                {['New', 'Like New', 'Good', 'Fair', 'Poor'].map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
             <label className="label">Description</label>
             <textarea className="input h-24" value={desc} onChange={e => setDesc(e.target.value)} placeholder="Describe defects, age, etc." />
          </div>

          <div className="bg-indigo-50 p-4 rounded-xl border border-indigo-100">
             <div className="flex justify-between items-end mb-2">
                <label className="label mb-0">Price (₹)</label>
                <button onClick={handleAISuggest} disabled={isThinking} className="text-xs font-bold text-indigo-600 flex items-center hover:underline">
                   {isThinking ? 'Thinking...' : '✨ AI Suggest Price'}
                </button>
             </div>
             <input type="number" className="input" value={price} onChange={e => setPrice(e.target.value)} placeholder="0" />
             {aiReasoning && <p className="text-xs text-indigo-600 mt-2">{aiReasoning}</p>}
          </div>

          <Button className="w-full py-4 text-lg shadow-lg shadow-indigo-200" onClick={handleSubmit}>
            Post Listing
          </Button>
        </div>
      </div>
    );
  };

  const DetailsView = () => {
    if (!selectedListing) return null;
    const seller = allUsers[selectedListing.sellerId];
    
    const speakDescription = () => {
      const u = new SpeechSynthesisUtterance(`${selectedListing.title}. Price ${selectedListing.price} rupees. ${selectedListing.description}`);
      window.speechSynthesis.speak(u);
    };

    return (
      <div className="bg-white min-h-screen pb-24">
        {/* Header Image */}
        <div className="relative h-72 bg-gray-200">
           <img src={selectedListing.images[0]} className="w-full h-full object-cover" alt="" />
           <button onClick={goBack} className="absolute top-4 left-4 bg-white/80 p-2 rounded-full backdrop-blur-sm hover:bg-white transition-colors">
             <ChevronLeft className="w-5 h-5" />
           </button>
        </div>

        <div className="p-5 -mt-6 relative bg-white rounded-t-3xl shadow-lg">
           <div className="flex justify-between items-start mb-2">
             <span className="bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide">
               {selectedListing.category}
             </span>
             <div className="flex gap-2">
               <button onClick={speakDescription} className="p-2 text-gray-500 hover:text-indigo-600 bg-gray-100 rounded-full">
                 <Volume2 className="w-4 h-4" />
               </button>
               <button className="p-2 text-gray-500 hover:text-red-600 bg-gray-100 rounded-full">
                 <TriangleAlert className="w-4 h-4" />
               </button>
             </div>
           </div>

           <h1 className="text-2xl font-bold text-gray-900 mb-2">{selectedListing.title}</h1>
           <div className="flex items-center justify-between mb-6">
              <span className="text-3xl font-black text-gray-900">₹{selectedListing.price}</span>
              {selectedListing.negotiable && <span className="text-green-600 text-sm font-medium bg-green-50 px-2 py-1 rounded">Negotiable</span>}
           </div>

           {/* Seller Info */}
           <div className="flex items-center p-4 bg-gray-50 rounded-xl mb-6 cursor-pointer hover:bg-gray-100" onClick={() => {
              setViewProfileId(seller.id);
              navigateTo('PUBLIC_PROFILE');
           }}>
              <img src={seller?.avatar || 'https://ui-avatars.com/api/?name=Unknown'} className="w-12 h-12 rounded-full border-2 border-white shadow-sm" alt="" />
              <div className="ml-3 flex-1">
                 <h4 className="font-bold text-sm text-gray-900">{seller?.name || 'Unknown Student'}</h4>
                 <div className="flex items-center text-xs text-gray-500">
                    <span className="text-yellow-500 font-bold mr-1">★ {seller?.rating || 0}</span>
                    • View Profile
                 </div>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-400" />
           </div>

           <div className="space-y-4 mb-8">
             <div>
               <h3 className="font-bold text-gray-900 mb-1">Description</h3>
               <p className="text-gray-600 text-sm leading-relaxed">{selectedListing.description}</p>
             </div>
             
             <div className="grid grid-cols-2 gap-4">
               <div className="bg-gray-50 p-3 rounded-lg">
                 <span className="block text-xs text-gray-500">Condition</span>
                 <span className="font-medium text-sm">{selectedListing.condition}</span>
               </div>
               <div className="bg-gray-50 p-3 rounded-lg">
                 <span className="block text-xs text-gray-500">Location</span>
                 <span className="font-medium text-sm">{selectedListing.location}</span>
               </div>
             </div>

             {selectedListing.exchangeInterest && (
                <div className="bg-purple-50 p-3 rounded-lg border border-purple-100">
                  <span className="block text-xs text-purple-600 font-bold">WANTS TO EXCHANGE FOR</span>
                  <span className="font-medium text-purple-900">{selectedListing.exchangeInterest}</span>
                </div>
             )}
           </div>
        </div>

        {/* Sticky Action Bar */}
        <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t flex gap-3 items-center z-20">
           <Button variant="outline" className="flex-1" onClick={goBack}>Back</Button>
           <Button className="flex-[2] shadow-lg shadow-indigo-200" onClick={() => startChat(selectedListing)}>
             Chat with Seller
           </Button>
        </div>
      </div>
    );
  };

  const ChatView = () => {
    const activeChat = chats.find(c => c.id === selectedChatId);
    const partner = activeChat ? getOtherParticipant(activeChat) : null;
    const [msgText, setMsgText] = useState('');
    const [isCalling, setIsCalling] = useState(false); 

    const sendMessage = () => {
      if(!msgText.trim() || !activeChat) return;
      const newMsg: any = {
        id: `m_${Date.now()}`,
        senderId: currentUser!.id,
        text: msgText,
        timestamp: Date.now()
      };
      const updatedChat = {
        ...activeChat,
        messages: [...activeChat.messages, newMsg],
        lastMessageAt: Date.now()
      };
      setChats(chats.map(c => c.id === activeChat.id ? updatedChat : c));
      setMsgText('');
    };

    if (!activeChat) {
      return (
        <div className="p-4 pb-24">
          <h2 className="text-2xl font-bold mb-4">Messages</h2>
          {chats.map(c => {
            const other = getOtherParticipant(c);
            const lastMsg = c.messages[c.messages.length - 1];
            return (
              <div key={c.id} onClick={() => setSelectedChatId(c.id)} className="flex items-center gap-4 p-4 bg-white border-b border-gray-100 hover:bg-gray-50 cursor-pointer">
                <img src={other?.avatar} className="w-12 h-12 rounded-full" alt="" />
                <div className="flex-1">
                  <h4 className="font-bold text-gray-900">{other?.name}</h4>
                  <p className="text-sm text-gray-500 truncate">{lastMsg?.text || 'Start chatting...'}</p>
                </div>
                <span className="text-xs text-gray-400">
                  {lastMsg ? new Date(lastMsg.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : ''}
                </span>
              </div>
            );
          })}
          {chats.length === 0 && (
            <div className="text-center text-gray-400 mt-10">
              <MessageCircle className="w-12 h-12 mx-auto mb-2 opacity-20" />
              <p>No messages yet.</p>
            </div>
          )}
        </div>
      );
    }

    return (
      <div className="flex flex-col h-[calc(100vh-64px)] bg-gray-50">
        <div className="bg-white p-4 shadow-sm flex items-center justify-between sticky top-0 z-10">
          <div 
             className="flex items-center gap-3 cursor-pointer hover:bg-gray-50 p-1 -ml-1 pr-3 rounded-lg transition-colors"
             onClick={() => {
                if (partner) {
                    setViewProfileId(partner.id);
                    navigateTo('PUBLIC_PROFILE');
                }
             }}
          >
            <button onClick={goBack} className="md:hidden"><ChevronLeft className="w-6 h-6 text-gray-600"/></button>
            <img src={partner?.avatar} className="w-10 h-10 rounded-full" alt="" />
            <div>
              <h3 className="font-bold text-sm flex items-center gap-1">
                  {partner?.name}
                  <ChevronRight className="w-3 h-3 text-gray-400" />
              </h3>
              <p className="text-xs text-green-500">Online</p>
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={() => setIsCalling(!isCalling)} className={`p-2 rounded-full ${isCalling ? 'bg-red-100 text-red-600' : 'bg-gray-100 text-gray-600'}`}>
              <Phone className={`w-5 h-5 ${isCalling ? 'animate-pulse' : ''}`} />
            </button>
          </div>
        </div>

        {isCalling && (
           <div className="bg-indigo-600 text-white p-2 text-center text-sm animate-pulse">
              Calling {partner?.name}... (Simulated Audio Call)
           </div>
        )}

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {activeChat.messages.map(m => {
            const isMe = m.senderId === currentUser?.id;
            return (
              <div key={m.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] rounded-2xl px-4 py-2 text-sm ${
                  isMe ? 'bg-indigo-600 text-white rounded-br-none' : 'bg-white text-gray-800 shadow-sm rounded-bl-none'
                }`}>
                  {m.text}
                </div>
              </div>
            );
          })}
        </div>

        <div className="p-4 bg-white border-t pb-24 md:pb-4">
          <div className="flex gap-2">
            <input 
              className="flex-1 bg-gray-100 rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="Type a message..."
              value={msgText}
              onChange={e => setMsgText(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && sendMessage()}
            />
            <button onClick={sendMessage} className="bg-indigo-600 text-white p-2 rounded-full hover:bg-indigo-700">
              <MessageCircle className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    );
  };

  const BoardView = () => {
    const [tab, setTab] = useState<'ANNOUNCEMENTS' | 'REQUESTS'>('ANNOUNCEMENTS');
    const [showAddRequest, setShowAddRequest] = useState(false);
    const [reqTitle, setReqTitle] = useState('');
    const [reqDesc, setReqDesc] = useState('');
    const [reqBudget, setReqBudget] = useState('');
    const [reqCat, setReqCat] = useState<Category>('Other');

    const handleAddRequest = () => {
      if(!reqTitle.trim()) return;
      const newReq: Request = {
        id: `r_${Date.now()}`,
        requesterId: currentUser!.id,
        title: reqTitle,
        description: reqDesc,
        category: reqCat,
        budget: Number(reqBudget) || 0,
        createdAt: Date.now(),
        status: 'Active'
      };
      setRequests([newReq, ...requests]);
      setShowAddRequest(false);
      setReqTitle('');
      setReqDesc('');
      setReqBudget('');
    };

    return (
      <div className="pb-24">
        {/* Sticky Header */}
        <div className="bg-white sticky top-14 z-20 px-4 pt-4 pb-2 border-b border-gray-100 shadow-sm">
           <h2 className="text-2xl font-bold mb-4 text-gray-900">Campus Board 📢</h2>
           <div className="flex p-1 bg-gray-100 rounded-xl">
             <button 
               className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${tab === 'ANNOUNCEMENTS' ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
               onClick={() => setTab('ANNOUNCEMENTS')}
             >
               Announcements
             </button>
             <button 
               className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${tab === 'REQUESTS' ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
               onClick={() => setTab('REQUESTS')}
             >
               Student Requests
             </button>
           </div>
        </div>

        <div className="p-4 space-y-4">
          {tab === 'ANNOUNCEMENTS' && announcements.map(a => (
            <div key={a.id} className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm">
              <div className="flex justify-between items-start mb-2">
                 <span className={`text-xs font-bold px-2 py-1 rounded uppercase ${
                   a.type === 'Lost' ? 'bg-red-100 text-red-700' : 
                   a.type === 'Found' ? 'bg-green-100 text-green-700' : 
                   'bg-blue-100 text-blue-700'
                 }`}>{a.type}</span>
                 <span className="text-xs text-gray-400">2h ago</span>
              </div>
              <h3 className="font-bold text-lg mb-1">{a.title}</h3>
              <p className="text-gray-600 text-sm mb-3">{a.description}</p>
              <Button size="sm" variant="outline" className="w-full" onClick={() => startChatFromAnnouncement(a)}>Contact Student</Button>
            </div>
          ))}

          {tab === 'REQUESTS' && (
            <>
              <button 
                onClick={() => setShowAddRequest(!showAddRequest)}
                className="w-full py-3 border-2 border-dashed border-indigo-200 rounded-xl text-indigo-600 font-bold flex items-center justify-center gap-2 hover:bg-indigo-50 transition-colors"
              >
                <PlusCircle className="w-5 h-5"/> Post a Request
              </button>
              
              {showAddRequest && (
                <div className="bg-white p-4 rounded-xl shadow-md border border-indigo-100 animate-in fade-in slide-in-from-top-4">
                   <h3 className="font-bold text-gray-900 mb-3">What are you looking for?</h3>
                   <input className="input mb-3" placeholder="e.g. Scientific Calculator" value={reqTitle} onChange={e => setReqTitle(e.target.value)} />
                   <div className="flex gap-3 mb-3">
                      <select className="input" value={reqCat} onChange={e => setReqCat(e.target.value as Category)}>
                         {['Books', 'Electronics', 'Furniture', 'Cycles', 'Clothes', 'Events', 'Other'].map(c => <option key={c} value={c}>{c}</option>)}
                      </select>
                      <input type="number" className="input" placeholder="Budget (₹)" value={reqBudget} onChange={e => setReqBudget(e.target.value)} />
                   </div>
                   <textarea className="input mb-3 h-20" placeholder="Details..." value={reqDesc} onChange={e => setReqDesc(e.target.value)} />
                   <div className="flex gap-2">
                      <Button className="flex-1" onClick={handleAddRequest}>Post Request</Button>
                      <Button variant="ghost" onClick={() => setShowAddRequest(false)}>Cancel</Button>
                   </div>
                </div>
              )}

              {requests.map(r => {
                const requester = allUsers[r.requesterId];
                return (
                  <div key={r.id} className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-bl from-yellow-100 to-transparent -mr-8 -mt-8 rounded-full"></div>
                    
                    <div className="flex items-center gap-3 mb-3">
                       <img src={requester.avatar} className="w-10 h-10 rounded-full border border-gray-200" alt=""/>
                       <div>
                          <p className="text-xs text-gray-500">REQUESTED BY</p>
                          <p className="font-bold text-sm text-gray-900">{requester.name}</p>
                       </div>
                    </div>
                    
                    <h3 className="font-bold text-lg text-gray-900 mb-1">{r.title}</h3>
                    <p className="text-gray-600 text-sm mb-3">{r.description}</p>
                    
                    <div className="flex justify-between items-center bg-gray-50 p-3 rounded-lg mb-3">
                       <div className="text-xs font-bold text-gray-500 uppercase">Budget</div>
                       <div className="font-bold text-indigo-600">₹{r.budget > 0 ? r.budget : 'Flexible'}</div>
                    </div>

                    {currentUser?.id !== r.requesterId && (
                      <Button className="w-full bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-200" onClick={() => startChatFromRequest(r)}>
                        <HandHeart className="w-4 h-4 mr-2" /> I have this!
                      </Button>
                    )}
                  </div>
                )
              })}
            </>
          )}
        </div>
      </div>
    );
  };

  const PublicProfileView = () => {
    if (!viewProfileId) return null;
    const user = allUsers[viewProfileId];
    if (!user) return <div>User not found</div>;

    const reviews = [
        { id: 1, author: "Rahul S.", rating: 5, text: "Item exactly as described. Helpful!" },
        { id: 2, author: "Amit V.", rating: 4, text: "Good transaction, slightly late." },
        { id: 3, author: "Priya P.", rating: 5, text: "Very polite and honest." }
    ];

    return (
        <div className="bg-gray-50 min-h-screen pb-24">
             <div className="bg-white p-4 sticky top-0 z-10 flex items-center gap-3 shadow-sm border-b border-gray-100">
                <button onClick={goBack} className="p-1 -ml-2 rounded-full hover:bg-gray-100"><ChevronLeft className="w-6 h-6 text-gray-600"/></button>
                <h2 className="font-bold text-lg text-gray-900">Student Profile</h2>
            </div>

            <div className="p-6">
                <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 flex flex-col items-center mb-6">
                    <img src={user.avatar} className="w-24 h-24 rounded-full border-4 border-gray-50 mb-4 shadow-sm" alt=""/>
                    <h1 className="text-2xl font-bold text-gray-900 mb-1">{user.name}</h1>
                    <div className="flex items-center gap-1 bg-green-50 text-green-700 px-3 py-1 rounded-full text-xs font-bold mb-4">
                        <CheckCircle className="w-3 h-3"/> Verified Student
                    </div>
                    
                    <div className="w-full bg-gray-50 rounded-xl p-4 flex justify-between items-center mb-4">
                        <div className="flex items-center gap-2 text-gray-500 text-sm">
                            <Lock className="w-4 h-4" />
                            <span>Contact Details</span>
                        </div>
                        <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Hidden</span>
                    </div>

                    <div className="grid grid-cols-2 gap-4 w-full">
                        <div className="text-center p-3 bg-indigo-50 rounded-xl border border-indigo-100">
                            <div className="text-2xl font-black text-indigo-600">{user.credits}</div>
                            <div className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider">Total Earned Credits</div>
                        </div>
                         <div className="text-center p-3 bg-yellow-50 rounded-xl border border-yellow-100">
                            <div className="text-2xl font-black text-yellow-600 flex justify-center items-center gap-1">
                                {user.rating} <Star className="w-4 h-4 fill-yellow-600"/>
                            </div>
                            <div className="text-[10px] text-yellow-500 font-bold uppercase tracking-wider">Average Rating</div>
                        </div>
                    </div>
                </div>

                <h3 className="font-bold text-gray-900 mb-4 px-1">Reviews on previous dealings</h3>
                <div className="space-y-3">
                    {reviews.map(r => (
                        <div key={r.id} className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
                            <div className="flex justify-between items-center mb-2">
                                <span className="font-bold text-sm text-gray-800">{r.author}</span>
                                <div className="flex text-yellow-400">
                                    {[...Array(5)].map((_, i) => (
                                        <Star key={i} className={`w-3 h-3 ${i < r.rating ? 'fill-current' : 'text-gray-200'}`} />
                                    ))}
                                </div>
                            </div>
                            <p className="text-sm text-gray-600 leading-relaxed">"{r.text}"</p>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
  }

  const SettingsView = () => {
    const [notifState, setNotifState] = useState({
        push: true,
        email: true,
        updates: false
    });
    
    const toggle = (key: keyof typeof notifState) => {
        setNotifState(prev => ({...prev, [key]: !prev[key]}));
    }

    return (
        <div className="bg-gray-50 min-h-screen pb-24">
            <div className="bg-white p-4 sticky top-0 z-10 flex items-center gap-3 shadow-sm border-b border-gray-100">
                <button onClick={goBack} className="p-1 -ml-2 rounded-full hover:bg-gray-100"><ChevronLeft className="w-6 h-6 text-gray-600"/></button>
                <h2 className="font-bold text-lg text-gray-900">Settings</h2>
            </div>
            
            <div className="p-4 space-y-6">
                <section>
                    <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 px-1">Notifications</h3>
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                         <div className="p-4 border-b border-gray-50 flex justify-between items-center">
                            <span className="text-sm font-medium text-gray-700">Push Notifications</span>
                            <button 
                                onClick={() => toggle('push')}
                                className={`w-11 h-6 rounded-full transition-colors relative ${notifState.push ? 'bg-indigo-600' : 'bg-gray-200'}`}
                            >
                                <span className={`absolute top-1 bg-white w-4 h-4 rounded-full transition-transform shadow-sm ${notifState.push ? 'left-6' : 'left-1'}`} />
                            </button>
                         </div>
                         <div className="p-4 border-b border-gray-50 flex justify-between items-center">
                            <span className="text-sm font-medium text-gray-700">Email Alerts</span>
                            <button 
                                onClick={() => toggle('email')}
                                className={`w-11 h-6 rounded-full transition-colors relative ${notifState.email ? 'bg-indigo-600' : 'bg-gray-200'}`}
                            >
                                <span className={`absolute top-1 bg-white w-4 h-4 rounded-full transition-transform shadow-sm ${notifState.email ? 'left-6' : 'left-1'}`} />
                            </button>
                         </div>
                    </div>
                </section>
                
                <section>
                    <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 px-1">Account</h3>
                     <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 space-y-4">
                        <div>
                            <label className="label text-xs">Full Name</label>
                            <input className="input" value={currentUser?.name} readOnly />
                        </div>
                         <div>
                            <label className="label text-xs">University Email</label>
                            <input className="input bg-gray-50 text-gray-500" value={currentUser?.email} readOnly disabled />
                        </div>
                     </div>
                </section>

                <section>
                    <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 px-1">Support</h3>
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                        <div className="p-4 border-b border-gray-50 flex items-center justify-between cursor-pointer hover:bg-gray-50">
                             <div className="flex items-center gap-3">
                                 <HelpCircle className="w-5 h-5 text-gray-400" />
                                 <span className="text-sm font-medium text-gray-700">Help Center</span>
                             </div>
                             <ChevronRight className="w-4 h-4 text-gray-300" />
                        </div>
                        <div className="p-4 flex items-center justify-between cursor-pointer hover:bg-gray-50">
                             <div className="flex items-center gap-3">
                                 <Shield className="w-5 h-5 text-gray-400" />
                                 <span className="text-sm font-medium text-gray-700">Privacy Policy</span>
                             </div>
                             <ChevronRight className="w-4 h-4 text-gray-300" />
                        </div>
                    </div>
                </section>
            </div>
        </div>
    )
  }

  const WalletView = () => {
    const transactions = [
        { id: 1, type: 'Credit', desc: 'Listing Sold (Eng. Math)', amount: 10, date: 'Feb 12, 2024' },
    ];

    return (
        <div className="bg-gray-50 min-h-screen pb-24">
             <div className="bg-white p-4 sticky top-0 z-10 flex items-center gap-3 shadow-sm border-b border-gray-100">
                <button onClick={goBack} className="p-1 -ml-2 rounded-full hover:bg-gray-100"><ChevronLeft className="w-6 h-6 text-gray-600"/></button>
                <h2 className="font-bold text-lg text-gray-900">My Wallet</h2>
            </div>

            <div className="p-4">
                <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl p-6 text-white shadow-xl shadow-indigo-200 mb-6 relative overflow-hidden">
                    <div className="relative z-10">
                        <p className="text-indigo-100 text-sm font-medium mb-1 flex items-center gap-1"><Wallet className="w-4 h-4"/> Total Balance</p>
                        <h1 className="text-4xl font-black mb-6 tracking-tight">{currentUser?.credits} <span className="text-lg font-normal opacity-80">Credits</span></h1>
                        <div className="flex gap-3">
                            <button className="flex-1 bg-white/20 hover:bg-white/30 backdrop-blur-sm py-2.5 rounded-xl text-sm font-bold transition-colors border border-white/10">Add Credits</button>
                             <button className="flex-1 bg-white text-indigo-600 py-2.5 rounded-xl text-sm font-bold shadow-sm hover:bg-gray-50 transition-colors">Redeem</button>
                        </div>
                    </div>
                    <div className="absolute top-0 right-0 -mt-10 -mr-10 w-40 h-40 bg-white opacity-10 rounded-full blur-2xl"></div>
                    <div className="absolute bottom-0 left-0 -mb-10 -ml-10 w-32 h-32 bg-purple-400 opacity-20 rounded-full blur-2xl"></div>
                </div>

                <h3 className="font-bold text-gray-900 mb-4 px-1">Transaction History</h3>
                <div className="space-y-3">
                    {transactions.map(t => (
                        <div key={t.id} className="bg-white p-4 rounded-xl border border-gray-100 flex justify-between items-center shadow-sm">
                            <div className="flex items-center gap-3">
                                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${t.amount > 0 ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                                    {t.amount > 0 ? <PlusCircle className="w-5 h-5"/> : <CreditCard className="w-5 h-5"/>}
                                </div>
                                <div>
                                    <h4 className="font-bold text-sm text-gray-900">{t.desc}</h4>
                                    <p className="text-xs text-gray-400">{t.date}</p>
                                </div>
                            </div>
                            <span className={`font-bold ${t.amount > 0 ? 'text-green-600' : 'text-gray-900'}`}>
                                {t.amount > 0 ? '+' : ''}{t.amount}
                            </span>
                        </div>
                    ))}
                    {transactions.length === 0 && (
                        <div className="text-center py-8 text-gray-400 text-sm">No transactions yet.</div>
                    )}
                </div>
            </div>
        </div>
    )
  }

  const ProfileView = () => {
    if (!currentUser) return null;
    
    const [showSoldModal, setShowSoldModal] = useState(false);
    const [soldListingId, setSoldListingId] = useState<string | null>(null);

    const myListings = listings.filter(l => l.sellerId === currentUser.id);

    const getBuyers = (listingId: string) => {
       const chatSessions = chats.filter(c => c.listingId === listingId);
       const buyerIds = Array.from(new Set(
           chatSessions.flatMap(c => c.participants).filter(p => p !== currentUser.id)
       ));
       return buyerIds.map(id => allUsers[id]).filter(Boolean);
    };

    const handleMarkSoldClick = (listingId: string) => {
        const potentialBuyers = getBuyers(listingId);
        if (potentialBuyers.length > 0) {
            setSoldListingId(listingId);
            setShowSoldModal(true);
        } else {
             if(window.confirm("Mark this item as sold? You will earn 10 credits!")) {
                 completeSale(listingId, null);
             }
        }
    };

    const completeSale = (listingId: string, buyerId: string | null) => {
        setListings(prev => prev.map(l => l.id === listingId ? {...l, status: 'Sold'} : l));
        
        const sellerReward = 10;
        const newCredits = currentUser.credits + sellerReward;
        const updatedSeller = { ...currentUser, credits: newCredits };
        setCurrentUser(updatedSeller);
        
        let message = `Item sold! ${sellerReward} Credits added to your wallet.`;
        
        if (buyerId) {
            setAllUsers(prev => {
                const buyer = prev[buyerId];
                if (!buyer) return prev;
                return {
                    ...prev,
                    [buyerId]: { ...buyer, credits: buyer.credits + 10 }
                };
            });
            message += " Buyer also rewarded 10 Credits!";
        }
        
        alert(message);
        setShowSoldModal(false);
        setSoldListingId(null);
    }

    return (
      <div className="pb-24 relative">
        {showSoldModal && soldListingId && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden animate-in fade-in zoom-in duration-200">
                    <div className="p-4 border-b bg-gray-50 flex justify-between items-center">
                        <h3 className="font-bold text-lg">Who bought this?</h3>
                        <button onClick={() => setShowSoldModal(false)} className="p-1 hover:bg-gray-200 rounded-full">
                            <X className="w-5 h-5 text-gray-500"/>
                        </button>
                    </div>
                    <div className="p-4">
                        <p className="text-sm text-gray-500 mb-4">Select the student you sold this item to. Both of you will earn credits!</p>
                        <div className="space-y-2 max-h-60 overflow-y-auto">
                            {getBuyers(soldListingId).map(buyer => (
                                <button 
                                    key={buyer.id}
                                    onClick={() => completeSale(soldListingId, buyer.id)}
                                    className="w-full flex items-center gap-3 p-3 rounded-xl border border-gray-100 hover:bg-indigo-50 hover:border-indigo-100 transition-all text-left group"
                                >
                                    <img src={buyer.avatar} className="w-10 h-10 rounded-full" alt=""/>
                                    <div className="flex-1">
                                        <div className="font-bold text-gray-900 group-hover:text-indigo-700">{buyer.name}</div>
                                        <div className="text-xs text-gray-400">{buyer.rollNumber}</div>
                                    </div>
                                    <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-indigo-400"/>
                                </button>
                            ))}
                        </div>
                        
                        <div className="mt-4 pt-4 border-t border-dashed">
                            <button 
                                onClick={() => completeSale(soldListingId, null)}
                                className="w-full py-3 text-sm font-medium text-gray-500 hover:text-gray-700 hover:bg-gray-50 rounded-xl"
                            >
                                Sold to someone else / Outside App
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        )}

        <div className="h-32 bg-indigo-600 rounded-b-[2.5rem] relative mb-16">
          <div className="absolute -bottom-12 left-1/2 transform -translate-x-1/2">
             <div className="relative">
               <img 
                 src={currentUser.avatar} 
                 alt="Profile" 
                 className="w-24 h-24 rounded-full border-4 border-white shadow-lg"
               />
               {currentUser.verified && (
                 <div className="absolute bottom-1 right-1 bg-green-500 text-white p-1 rounded-full border-2 border-white">
                   <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                   </svg>
                 </div>
               )}
             </div>
          </div>
        </div>

        <div className="text-center px-4 mb-8">
          <h1 className="text-2xl font-bold text-gray-900">{currentUser.name}</h1>
          <p className="text-gray-500 text-sm">{currentUser.rollNumber}</p>
          <p className="text-gray-400 text-xs">{currentUser.email}</p>
        </div>

        <div className="flex justify-center gap-6 mb-8 px-4">
          <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex-1 max-w-[10rem] text-center">
            <div className="text-indigo-600 font-bold text-xl mb-1">{currentUser.credits}</div>
            <div className="text-xs text-gray-400 uppercase tracking-wide font-bold">Credits</div>
          </div>
          <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex-1 max-w-[10rem] text-center">
            <div className="text-yellow-500 font-bold text-xl mb-1 flex justify-center items-center gap-1">
              {currentUser.rating} <span className="text-sm">★</span>
            </div>
            <div className="text-xs text-gray-400 uppercase tracking-wide font-bold">Rating</div>
          </div>
        </div>

        <div className="bg-white mx-4 rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-8">
          <div 
            className="p-4 border-b border-gray-50 flex items-center justify-between cursor-pointer hover:bg-gray-50 transition-colors"
            onClick={() => navigateTo('SETTINGS')}
          >
            <div className="flex items-center gap-3">
              <Settings className="w-5 h-5 text-gray-500" />
              <span className="text-sm font-medium text-gray-700">Settings</span>
            </div>
            <ChevronRight className="w-4 h-4 text-gray-400" />
          </div>
          <div 
            className="p-4 border-b border-gray-50 flex items-center justify-between cursor-pointer hover:bg-gray-50 transition-colors"
            onClick={() => navigateTo('WALLET')}
          >
            <div className="flex items-center gap-3">
              <Wallet className="w-5 h-5 text-gray-500" />
              <span className="text-sm font-medium text-gray-700">Wallet & Transactions</span>
            </div>
             <ChevronRight className="w-4 h-4 text-gray-400" />
          </div>
        </div>

        <div className="px-4 mb-8">
           <h3 className="font-bold text-gray-900 mb-4 text-lg">My Listings</h3>
           {myListings.length > 0 ? (
             <div className="space-y-3">
               {myListings.map(l => (
                 <div key={l.id} className="bg-white p-3 rounded-xl border border-gray-100 flex gap-3">
                   <img src={l.images[0]} className="w-16 h-16 rounded-lg object-cover bg-gray-100" />
                   <div className="flex-1">
                     <h4 className="font-bold text-sm text-gray-900 line-clamp-1">{l.title}</h4>
                     <p className="text-indigo-600 font-bold text-sm">₹{l.price}</p>
                     <div className="flex justify-between items-center mt-1">
                       <span className={`text-[10px] px-2 py-0.5 rounded-full ${l.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                         {l.status}
                       </span>
                       {l.status === 'Active' && (
                           <button 
                             className="text-xs text-indigo-600 font-bold hover:text-indigo-800 bg-indigo-50 px-2 py-1 rounded border border-indigo-100"
                             onClick={() => handleMarkSoldClick(l.id)}
                           >
                             Mark Sold
                           </button>
                       )}
                     </div>
                   </div>
                 </div>
               ))}
             </div>
           ) : (
             <div className="text-center p-8 bg-gray-50 rounded-xl border-dashed border-2 border-gray-200">
               <p className="text-gray-400 text-sm">You haven't listed anything yet.</p>
               <Button variant="ghost" size="sm" className="mt-2 text-indigo-600" onClick={() => navigateTo('CREATE')}>
                 Start Selling
               </Button>
             </div>
           )}
        </div>

        <div className="px-4">
          <Button variant="danger" className="w-full bg-red-50 text-red-600 hover:bg-red-100 border border-red-100 shadow-none" onClick={handleLogout}>
            <LogOut className="w-4 h-4 mr-2" />
            Sign Out
          </Button>
        </div>
      </div>
    );
  };

  if (currentView === 'LOGIN' || !currentUser) {
    return <LoginView 
      allUsers={allUsers} 
      setAllUsers={setAllUsers} 
      setCurrentUser={setCurrentUser} 
      setCurrentView={setCurrentView} 
    />;
  }

  // Helper to determine if we are in a sub-view where the floating back button should appear
  // Appear on: DETAILS, PUBLIC_PROFILE, SETTINGS, WALLET, CREATE
  // CHAT: Only if selectedChatId is set (meaning we are in a chat room, not the list)
  const isSubView = ['DETAILS', 'PUBLIC_PROFILE', 'SETTINGS', 'WALLET', 'CREATE'].includes(currentView) || (currentView === 'CHAT' && selectedChatId !== null);

  return (
    <div className="bg-gray-50 min-h-screen font-sans text-gray-900">
      
      {/* Draggable Moving Back Button */}
      {isSubView && (
        <DraggableBackButton onClick={goBack} />
      )}

      {/* Top Navbar */}
      <nav className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-gray-200 px-4 py-3 flex justify-between items-center relative">
        <div className="flex items-center gap-2" onClick={() => switchTab('HOME')}>
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold text-xl">U</div>
          <span className="font-bold text-xl tracking-tight text-indigo-900">UniAdda</span>
        </div>
        
        <div className="flex items-center gap-3">
          <button 
             className="p-2 text-gray-600 hover:bg-gray-100 rounded-full relative"
             onClick={() => setShowNotifications(!showNotifications)}
          >
            <Bell className="w-5 h-5" />
            {notifications.length > 0 && (
               <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 rounded-full text-[10px] text-white flex items-center justify-center font-bold">
                 {notifications.length}
               </span>
            )}
          </button>
          <img 
            src={currentUser.avatar} 
            alt="Profile" 
            className="w-8 h-8 rounded-full border border-gray-200 cursor-pointer"
            onClick={() => switchTab('PROFILE')}
          />
        </div>

        {/* Notification Dropdown */}
        {showNotifications && (
           <div className="absolute top-full right-2 w-80 bg-white shadow-xl rounded-xl border border-gray-100 mt-2 z-50 overflow-hidden animate-in fade-in slide-in-from-top-2">
              <div className="p-3 border-b bg-gray-50 flex justify-between items-center">
                 <h4 className="font-bold text-gray-900 text-sm">Notifications</h4>
                 {notifications.length > 0 && (
                   <button onClick={() => setNotifications([])} className="text-xs text-indigo-600 font-bold hover:underline">Clear All</button>
                 )}
              </div>
              <div className="max-h-80 overflow-y-auto">
                 {notifications.length === 0 ? (
                    <div className="p-8 text-center text-gray-400 text-sm">
                       No new notifications
                    </div>
                 ) : (
                    notifications.map(n => (
                       <div 
                         key={n.id} 
                         className="p-3 border-b border-gray-50 hover:bg-indigo-50 cursor-pointer transition-colors"
                         onClick={() => {
                            const listing = listings.find(l => l.id === n.listingId);
                            if (listing) {
                               setSelectedListing(listing);
                               navigateTo('DETAILS');
                               setShowNotifications(false);
                            }
                         }}
                       >
                          <div className="flex gap-3">
                             <div className="mt-1 bg-green-100 text-green-600 p-1.5 rounded-full h-fit">
                                <SearchCheck className="w-4 h-4" />
                             </div>
                             <div>
                                <p className="text-sm text-gray-800 leading-tight">{n.text}</p>
                                <span className="text-[10px] text-gray-400 mt-1 block">Just now</span>
                             </div>
                          </div>
                       </div>
                    ))
                 )}
              </div>
           </div>
        )}
      </nav>

      {/* Main Content Area */}
      <main className="max-w-md mx-auto min-h-screen">
        
        {/* Conditional Views */}
        {currentView === 'HOME' && (
          <>
            <div className="bg-white p-4 pb-2 sticky top-14 z-30 shadow-sm">
              <div className="relative">
                <Search className="absolute left-3 top-3 text-gray-400 w-5 h-5" />
                <input 
                  type="text" 
                  placeholder="Search books, hostel items..." 
                  className="w-full pl-10 pr-10 py-2.5 bg-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <button 
                  onClick={handleVoiceSearch}
                  className={`absolute right-2 top-2 p-1 rounded-full ${isListening ? 'bg-red-500 text-white animate-pulse' : 'text-gray-500 hover:bg-gray-200'}`}
                >
                  <Mic className="w-4 h-4" />
                </button>
              </div>

              <div className="flex gap-2 overflow-x-auto py-3 no-scrollbar">
                {['All', 'Books', 'Electronics', 'Furniture', 'Cycles', 'Clothes', 'Events'].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setActiveCategory(cat as any)}
                    className={`whitespace-nowrap px-4 py-1.5 rounded-full text-xs font-medium transition-colors ${
                      activeCategory === cat 
                        ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200' 
                        : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-4 space-y-4 pb-24">
              <div className="flex justify-between items-end">
                <h2 className="font-bold text-gray-800">Fresh Recommendations</h2>
                <button className="text-xs text-indigo-600 font-medium">View All</button>
              </div>
              
              <div className="grid grid-cols-2 gap-3">
                {filteredListings.map(item => (
                  <ListingCard 
                    key={item.id} 
                    listing={item} 
                    onClick={() => {
                      setSelectedListing(item);
                      navigateTo('DETAILS');
                    }} 
                  />
                ))}
              </div>

               {filteredListings.length === 0 && (
                 <div className="text-center py-10 text-gray-500">
                    <p>No items found matching "{searchQuery}"</p>
                 </div>
               )}
            </div>
          </>
        )}

        {currentView === 'DETAILS' && <DetailsView />}
        {currentView === 'CREATE' && <CreateListingView />}
        {currentView === 'CHAT' && <ChatView />}
        {currentView === 'PUBLIC_PROFILE' && <PublicProfileView />}
        {currentView === 'BOARD' && <BoardView />}
        {currentView === 'PROFILE' && <ProfileView />}
        {currentView === 'SETTINGS' && <SettingsView />}
        {currentView === 'WALLET' && <WalletView />}

      </main>

      {(currentView !== 'CHAT' || selectedChatId === null) && 
       currentView !== 'DETAILS' && 
       currentView !== 'PUBLIC_PROFILE' && 
       currentView !== 'SETTINGS' && 
       currentView !== 'WALLET' && (
        <div className="fixed bottom-0 w-full bg-white border-t border-gray-200 pb-safe z-50">
          <div className="max-w-md mx-auto flex justify-around items-center h-16">
            <button 
              onClick={() => switchTab('HOME')}
              className={`flex flex-col items-center gap-1 w-1/5 ${currentView === 'HOME' ? 'text-indigo-600' : 'text-gray-400'}`}
            >
              <Home className="w-6 h-6" />
              <span className="text-[10px] font-medium">Home</span>
            </button>
            <button 
               onClick={() => switchTab('BOARD')}
               className={`flex flex-col items-center gap-1 w-1/5 ${currentView === 'BOARD' ? 'text-indigo-600' : 'text-gray-400'}`}
            >
              <Bell className="w-6 h-6" />
              <span className="text-[10px] font-medium">Board</span>
            </button>
            
            <div className="w-1/5 flex justify-center -mt-6">
              <button 
                onClick={() => navigateTo('CREATE')}
                className="bg-indigo-600 text-white rounded-full p-4 shadow-lg shadow-indigo-300 hover:scale-105 transition-transform"
              >
                <PlusCircle className="w-7 h-7" />
              </button>
            </div>

            <button 
               onClick={() => switchTab('CHAT')}
               className={`flex flex-col items-center gap-1 w-1/5 ${currentView === 'CHAT' ? 'text-indigo-600' : 'text-gray-400'}`}
            >
              <MessageCircle className="w-6 h-6" />
              <span className="text-[10px] font-medium">Chat</span>
            </button>
            <button 
               onClick={() => switchTab('PROFILE')}
               className={`flex flex-col items-center gap-1 w-1/5 ${currentView === 'PROFILE' ? 'text-indigo-600' : 'text-gray-400'}`}
            >
              <UserIcon className="w-6 h-6" />
              <span className="text-[10px] font-medium">Profile</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;