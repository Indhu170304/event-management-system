import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { Star } from 'lucide-react';
import OrgNav from './OrgNav';
import { api } from '../../utils/api';


const RatingsChart = ({ averageRating, totalReviews, distribution }) => {
    if (totalReviews === 0) {
        return null; 
    }

    const ratingLevels = [5, 4, 3, 2, 1];

    return (
        <div className="flex gap-4 sm:gap-6 items-center border-b border-white-200 pb-4 mb-4">
            <div className="flex-shrink-0 text-center">
                <p className="text-5xl font-bold text-white">{averageRating}</p>
                <div className="flex justify-center mt-1">
                    {[...Array(5)].map((_, i) => (
                        <Star key={i} size={16} className={i < Math.round(averageRating) ? 'text-yellow-400 fill-current' : 'text-gray-300'} />
                    ))}
                </div>
                <p className="text-sm text-white mt-1">{totalReviews} reviews</p>
            </div>
            <div className="w-full">
                {ratingLevels.map(level => {
                    const count = distribution[level] || 0;
                    const percentage = (count / totalReviews) * 100;
                    return (
                        <div key={level} className="flex items-center gap-2 my-1.5">
                            <span className="text-sm font-medium text-white w-4">{level}</span>
                            <div className="w-full bg-white-200 rounded-full h-2.5">
                                <div
                                    className="bg-accent h-2.5 rounded-full"
                                    style={{ width: `${percentage}%` }}
                                ></div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};


const OrganizerEventAnalyticsPage = () => {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [feedback, setFeedback] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [eventRes, feedbackRes] = await Promise.all([
          api.get(`/events/${id}`),
          api.get(`/feedback/event/${id}`)  
        ]);
        setEvent(eventRes.data);
        const feedbackData = feedbackRes.data;
        setFeedback(Array.isArray(feedbackData) ? feedbackData : []);
      } catch (error) {
        console.error("Failed to fetch analytics data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  if (loading) return <div className="bg-white-100 min-h-screen flex items-center justify-center">Loading Analytics...</div>;
  if (!event) return <div className="bg-white-100 min-h-screen flex items-center justify-center">Event not found.</div>;

  const revenue = (event.ticketsSold || 0) * event.ticketPrice;
  const averageRating = feedback.length > 0 ? (feedback.reduce((sum, f) => sum + f.rating, 0) / feedback.length).toFixed(1) : 'NA';

  const ratingDistribution = feedback.reduce((acc, f) => {
    acc[f.rating] = (acc[f.rating] || 0) + 1;
    return acc;
  }, { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 });


  return (
    <div className="bg-ink min-h-screen">
      <div className="absolute top-0 left-0 w-full z-20">
        <OrgNav />
    </div>
      <main className="max-w-5xl mx-auto py-24 px-4 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-8">
          <div className="bg-accent/20 p-6 rounded-lg shadow-md">
            <h2 className="text-xl font-bold text-white mb-4">Feedback ({feedback.length})</h2>
              <RatingsChart 
                averageRating={averageRating}
                totalReviews={feedback.length}
                distribution={ratingDistribution}
              />
            <div className="space-y-4 max-h-96 overflow-y-auto">
              {feedback.length > 0 ? feedback.map(fb => (
                <div key={fb.id} className="border-b border-white pb-3">
                  <div className="flex items-center gap-1">{[...Array(5)].map((_, i) => <Star key={i} size={16} className={i < fb.rating ? 'text-yellow-400 fill-current' : 'text-gray-300'} />)}</div>
                  <p className="text-white mt-2">{fb.comments}</p>
                </div>
              )) : <p className="text-white">No feedback has been submitted for this event yet.</p>}
            </div>
          </div>
        </div>
        <div className="space-y-8">
          <div className="bg-accent/20 p-6 rounded-lg shadow-md">
            <h2 className="text-xl font-bold text-white mb-4">Stats</h2>
            <div className="space-y-3">
              <div className="flex justify-between items-baseline"><span className="text-white">Tickets Sold</span> <span className="font-bold text-lg text-white">{event.ticketsSold || 0}</span></div>
              <div className="flex justify-between items-baseline"><span className="text-white">Revenue</span> <span className="font-bold text-lg text-white">₹{revenue.toLocaleString('en-IN')}</span></div>
              <div className="flex justify-between items-baseline"><span className="text-white">Avg. Rating</span> <span className="font-bold text-lg text-white">{averageRating} / 5</span></div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default OrganizerEventAnalyticsPage;