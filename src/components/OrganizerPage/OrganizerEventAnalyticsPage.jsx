import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { Star } from 'lucide-react';
import OrgNav from './OrgNav';

const OrganizerEventAnalyticsPage = () => {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [feedback, setFeedback] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [eventRes, feedbackRes] = await Promise.all([
          axios.get(`http://localhost:3001/events/${id}`),
          axios.get(`http://localhost:3001/feedback?eventId=${id}`)
        ]);
        setEvent(eventRes.data);
        setFeedback(feedbackRes.data);
      } catch (error) {
        console.error("Failed to fetch analytics data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  if (loading) return <div className="bg-slate-100 min-h-screen flex items-center justify-center">Loading Analytics...</div>;
  if (!event) return <div className="bg-slate-100 min-h-screen flex items-center justify-center">Event not found.</div>;

  const revenue = (event.ticketsSold || 0) * event.ticketPrice;
  const averageRating = feedback.length > 0 ? (feedback.reduce((sum, f) => sum + f.rating, 0) / feedback.length).toFixed(1) : 'N/A';

  return (
    <div className="bg-ink min-h-screen">
      <div className="absolute top-0 left-0 w-full z-20">
        <OrgNav />
    </div>
      <main className="max-w-5xl mx-auto py-24 px-4 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-8">
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-xl font-bold text-slate-800 mb-4">Feedback ({feedback.length})</h2>
            <div className="space-y-4 max-h-96 overflow-y-auto">
              {feedback.length > 0 ? feedback.map(fb => (
                <div key={fb.id} className="border-b border-slate-200 pb-3">
                  <div className="flex items-center gap-1">{[...Array(5)].map((_, i) => <Star key={i} size={16} className={i < fb.rating ? 'text-yellow-400 fill-current' : 'text-gray-300'} />)}</div>
                  <p className="text-slate-700 mt-2">{fb.comments}</p>
                </div>
              )) : <p className="text-slate-500">No feedback has been submitted for this event yet.</p>}
            </div>
          </div>
        </div>
        <div className="space-y-8">
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-xl font-bold text-slate-800 mb-4">Stats</h2>
            <div className="space-y-3">
              <div className="flex justify-between items-baseline"><span className="text-slate-600">Tickets Sold</span> <span className="font-bold text-lg">{event.ticketsSold || 0}</span></div>
              <div className="flex justify-between items-baseline"><span className="text-slate-600">Revenue</span> <span className="font-bold text-lg">₹{revenue.toLocaleString('en-IN')}</span></div>
              <div className="flex justify-between items-baseline"><span className="text-slate-600">Avg. Rating</span> <span className="font-bold text-lg">{averageRating} / 5</span></div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default OrganizerEventAnalyticsPage;