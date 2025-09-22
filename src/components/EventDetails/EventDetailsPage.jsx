import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import axios from 'axios'; // 1. Import axios
import NavBar from '../EventExplore/NavBar';

const EventDetailPage = () => {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const response = await axios.get(`http://localhost:3001/events/${id}`);
        setEvent(response.data);
      } catch (e) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    };
    fetchEvent();
  }, [id]);

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-GB', {
      day: '2-digit', month: '2-digit', year: 'numeric',
    });
  };

  if (loading) return <div className="bg-[#1f0736] h-screen text-white text-center p-10 pt-24">Loading Event Details...</div>;
  if (error) return <div className="bg-[#1f0736] h-screen text-red-500 text-center p-10 pt-24">Error: {error}</div>;
  if (!event) return null; 
  return (
    <div className="bg-[#1f0736] text-white min-h-screen sm:p-28 pt-28">
            <div className="absolute top-0 left-0 w-full z-20">
        <NavBar />
      </div>
      <div className="container mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-1">
          <img src={event.imageData} alt={event.eventName} className="w-full h-auto object-cover rounded-lg shadow-lg" />
        </div>
        <div className="md:col-span-2 space-y-6">
          <h1 className="text-2xl md:text-3xl font-bold">{event.eventName}</h1>
          <div className="bg-white/5 p-6 rounded-lg">
            <div className="grid grid-cols-2 gap-4">
              <div><p className="text-gray-400 text-sm">Start Date</p><p className="font-semibold text-base">{formatDate(event.startDate)}</p></div>
              <div><p className="text-gray-400 text-sm">Start Time</p><p className="font-semibold text-base">{event.startTime}</p></div>
              <div><p className="text-gray-400 text-sm">End Date</p><p className="font-semibold text-base">{formatDate(event.endDate)}</p></div>
              <div><p className="text-gray-400 text-sm">End Time</p><p className="font-semibold text-base">{event.endTime}</p></div>
            </div>
          </div>
          <div className="bg-white/5 p-6 rounded-lg">
            <h2 className="text-xl font-bold mb-4">Event Details</h2>
            <p className="text-gray-400 text-sm">Location</p><p className="font-semibold mb-4">{event.location}</p>
            <p className="text-gray-400 text-sm">Description</p><p>{event.description}</p>
          </div>
          <div className="bg-white/5 p-6 rounded-lg">
             <h2 className="text-xl font-bold mb-4">Event Options</h2>
             <div className="space-y-3">
                <div className="flex justify-between items-center"><span className="text-gray-400">Tickets</span> <span className="font-bold text-blue-400">₹{event.ticketPrice}</span></div>
                <div className="flex justify-between items-center border-t border-white/10 pt-3"><span className="text-gray-400">Category</span> <span className="font-bold text-blue-400">{event.category}</span></div>
             </div>
          </div>
          <Link to="/payment" state={{ event }} className='flex'>
            <button className="w-full bg-secondary-accent hover:bg-white/20 text-white font-bold py-3 px-4 rounded-lg transition-colors">Book Tickets</button>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default EventDetailPage;