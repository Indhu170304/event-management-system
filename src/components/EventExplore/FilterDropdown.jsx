import React, { useRef, useEffect } from 'react';
import { X } from 'lucide-react';

const categories = ['All', 'Music', 'Technology', 'Workshop', 'Community', 'Entertainment & Arts'];
const dateRanges = ['Any Date', 'Today', 'This Week', 'This Month'];
const priceRanges = ['Any Price', 'Free', 'Under ₹500', '₹500 - ₹1500', 'Above ₹1500'];

const FilterDropdown = ({ filters, onFilterChange, onApply, onClear, onClose }) => {
  const dropdownRef = useRef(null);

  // Close the dropdown if a click is detected outside of it
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        onClose();
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [onClose]);

  return (
    <div 
      ref={dropdownRef}
      className="absolute top-12 right-0 w-80 bg-gray-900/80 backdrop-blur-lg border border-white/20 rounded-xl shadow-2xl text-accent z-40 p-6"
    >
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-bold text-lg">Filters</h3>
        <button onClick={onClose}><X size={20} /></button>
      </div>

      <div className="space-y-4">
        {/* Category Filter */}
        <div>
          <label className="text-sm font-semibold text-gray-300 block mb-2">Category</label>
          <select 
            value={filters.category}
            onChange={(e) => onFilterChange('category', e.target.value)}
            className="w-full bg-white/10 border border-white/20 rounded-lg py-2 px-3 focus:ring-2 focus:ring-purple-500 focus:outline-none"
          >
            {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
          </select>
        </div>

        {/* Date Range Filter */}
        <div>
          <label className="text-sm font-semibold text-gray-300 block mb-2">Date</label>
          <select 
            value={filters.dateRange}
            onChange={(e) => onFilterChange('dateRange', e.target.value)}
            className="w-full bg-white/10 border border-white/20 rounded-lg py-2 px-3 focus:ring-2 focus:ring-purple-500 focus:outline-none"
          >
            {dateRanges.map(date => <option key={date} value={date}>{date}</option>)}
          </select>
        </div>

        {/* Price Range Filter */}
        <div>
          <label className="text-sm font-semibold text-gray-300 block mb-2">Price</label>
          <select 
            value={filters.priceRange}
            onChange={(e) => onFilterChange('priceRange', e.target.value)}
            className="w-full bg-white/10 border border-white/20 rounded-lg py-2 px-3 focus:ring-2 focus:ring-purple-500 focus:outline-none"
          >
            {priceRanges.map(price => <option key={price} value={price}>{price}</option>)}
          </select>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-4 mt-6">
        <button onClick={onClear} className="w-1/2 py-2 bg-white/20 text-white font-bold rounded-lg text-sm hover:bg-white/30 transition-colors">
          Clear
        </button>
        <button onClick={onApply} className="w-1/2 py-2 bg-purple-600 text-white font-bold rounded-lg text-sm hover:bg-purple-500 transition-colors">
          Apply
        </button>
      </div>
    </div>
  );
};

export default FilterDropdown;