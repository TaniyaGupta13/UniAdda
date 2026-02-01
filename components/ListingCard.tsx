import React from 'react';
import { Listing } from '../types';
import { MapPin, Clock, RefreshCw, AlertCircle } from 'lucide-react';

interface ListingCardProps {
  listing: Listing;
  onClick: (listing: Listing) => void;
  onQuickChat?: (listing: Listing) => void;
}

export const ListingCard: React.FC<ListingCardProps> = ({ listing, onClick, onQuickChat }) => {
  const isRent = listing.type === 'Rent';
  const isExchange = listing.type === 'Exchange';

  return (
    <div 
      className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow cursor-pointer group"
      onClick={() => onClick(listing)}
    >
      <div className="relative aspect-[4/3] bg-gray-100 overflow-hidden">
        <img 
          src={listing.images[0]} 
          alt={listing.title} 
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        
        {/* Type Badge */}
        <div className="absolute top-2 left-2 flex gap-1">
          {listing.urgent && (
            <span className="bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full flex items-center shadow-sm">
              <Clock className="w-3 h-3 mr-1" /> URGENT
            </span>
          )}
          {isExchange && (
            <span className="bg-purple-500 text-white text-xs font-bold px-2 py-1 rounded-full flex items-center shadow-sm">
              <RefreshCw className="w-3 h-3 mr-1" /> SWAP
            </span>
          )}
          {isRent && (
            <span className="bg-blue-500 text-white text-xs font-bold px-2 py-1 rounded-full shadow-sm">
              RENT
            </span>
          )}
        </div>
        
        {/* Price Tag */}
        <div className="absolute bottom-2 right-2 bg-black/70 backdrop-blur-md text-white px-2 py-1 rounded-lg text-sm font-semibold">
           {isExchange ? 'Exchange' : `₹${listing.price}${isRent ? '/day' : ''}`}
        </div>
      </div>

      <div className="p-4">
        <div className="flex justify-between items-start">
            <h3 className="font-semibold text-gray-900 line-clamp-1">{listing.title}</h3>
        </div>
        
        <p className="text-gray-500 text-xs mt-1 line-clamp-2 min-h-[2.5em]">{listing.description}</p>
        
        <div className="mt-3 flex items-center justify-between text-xs text-gray-500">
          <div className="flex items-center">
            <MapPin className="w-3 h-3 mr-1" />
            {listing.location}
          </div>
          <span className={`px-2 py-0.5 rounded text-[10px] font-medium border ${
            listing.condition === 'New' ? 'bg-green-50 text-green-700 border-green-200' : 
            'bg-gray-50 text-gray-600 border-gray-200'
          }`}>
            {listing.condition}
          </span>
        </div>

        {onQuickChat && (
          <button 
            onClick={(e) => {
              e.stopPropagation();
              onQuickChat(listing);
            }}
            className="w-full mt-3 py-2 bg-indigo-50 text-indigo-600 text-sm font-medium rounded-lg hover:bg-indigo-100 transition-colors"
          >
            Chat with Student
          </button>
        )}
      </div>
    </div>
  );
};
