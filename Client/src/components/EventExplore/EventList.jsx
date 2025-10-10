import React, { useState, useMemo } from 'react';
import SearchOutlinedIcon from '@mui/icons-material/SearchOutlined';
import { groupEventsByDate } from '../../utils/formatters';
import EventCard from '../EventCard';
import FilterDropdown from './FilterDropDown';
import { Filter, Search } from 'lucide-react';


const EventList = ({ events }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [filters, setFilters] = useState({
    category: 'All',
    dateRange: 'Any Date',
    priceRange: 'Any Price',
  });

  const handleFilterChange = (filterName, value) => {
    setFilters(prev => ({ ...prev, [filterName]: value }));
  };

  const handleClearFilters = () => {
    setFilters({ category: 'All', dateRange: 'Any Date', priceRange: 'Any Price' });
    setIsFilterOpen(false); 
  };

  const filteredAndGroupedEvents = useMemo(() => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    const filtered = events.filter(event => {
      // Exclude events that have already ended
      const eventEndDateTime = new Date(`${event.endDate || event.startDate}T${(event.endTime || event.startTime || '23:59')}:00`);
      if (eventEndDateTime < now) return false;

      const categoryMatch = filters.category === 'All' || event.category === filters.category;

      const eventDate = new Date(event.startDate);
      let dateMatch = true;
      if (filters.dateRange === 'Today') {
        dateMatch = eventDate.toDateString() === today.toDateString();
      } else if (filters.dateRange === 'This Week') {
        const endOfWeek = new Date(today);
        endOfWeek.setDate(today.getDate() + 7);
        dateMatch = eventDate >= today && eventDate <= endOfWeek;
      } else if (filters.dateRange === 'This Month') {
        dateMatch = eventDate.getMonth() === today.getMonth() && eventDate.getFullYear() === today.getFullYear();
      }

      const price = event.ticketPrice;
      let priceMatch = true;
      if (filters.priceRange === 'Free') {
        priceMatch = price === 0;
      } else if (filters.priceRange === 'Under ₹500') {
        priceMatch = price > 0 && price < 500;
      } else if (filters.priceRange === '₹500 - ₹1500') {
        priceMatch = price >= 500 && price <= 1500;
      } else if (filters.priceRange === 'Above ₹1500') {
        priceMatch = price > 1500;
      }

      const searchTermLower = searchTerm.toLowerCase();
      const searchMatch = searchTerm === '' ||
        event.eventName.toLowerCase().includes(searchTermLower) ||
        event.location.toLowerCase().includes(searchTermLower);

      return categoryMatch && dateMatch && priceMatch && searchMatch;
    });
    
    return groupEventsByDate(filtered);
  }, [events, searchTerm, filters]);

  return (
    <div>
      <div className="flex flex-col sm:flex-row justify-between items-center mb-8 gap-4">
        <h2 className="text-3xl font-bold text-white">Events</h2>
        <div className="flex gap-4 w-full sm:w-auto">

          <div className="relative flex-grow">
            <Search size={20} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input 
              type="text"
              placeholder="Search events..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white/10 border border-white/20 rounded-full py-2 pl-10 pr-4 text-white placeholder-gray-400"
            />
          </div>

          <div className="relative">
            <button
              onClick={() => setIsFilterOpen(prev => !prev)}
              className="flex items-center gap-2 bg-white/10 border border-white/20 rounded-full py-2 px-4 text-white hover:bg-white/20"
            >
              <Filter size={16} />
              <span className="text-sm font-semibold">Filter</span>
            </button>
            {isFilterOpen && (
              <FilterDropdown 
                filters={filters}
                onFilterChange={handleFilterChange}
                onApply={() => setIsFilterOpen(false)}
                onClear={handleClearFilters}
                onClose={() => setIsFilterOpen(false)}
              />
            )}
          </div>
        </div>
      </div>
      
      <div className="space-y-8">
        {Object.keys(filteredAndGroupedEvents).length > 0 ? (
          Object.keys(filteredAndGroupedEvents).map((dateKey) => (
            <div key={dateKey}>
              <div className="flex items-center space-x-4 mb-4">
                <div className="w-3 h-3 bg-purple-600 rounded-full"></div>
                <h3 className="text-xl font-semibold text-white">{dateKey}</h3>
              </div>
              <div className="space-y-6">
                {filteredAndGroupedEvents[dateKey].map((event) => (
                  <EventCard key={event.id} event={event} />
                ))}
              </div>
            </div>
          ))
        ) : (
          <p className="text-center text-white py-12">No events found matching your criteria.</p>
        )}
      </div>
    </div>
  );
};

export default EventList;