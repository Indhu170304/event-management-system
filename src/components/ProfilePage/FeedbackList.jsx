import React from 'react';

const FeedbackList = ({ items, onTicketClick, onGiveFeedback, feedbackData, allowFeedback }) => {
  // if (!items || items.length === 0) {
  //   return <p className="text-center text-gray-400 italic">No events to show in this category.</p>;
  // }
  return (
    <div className="bg-white/5 backdrop-blur-md p-6 rounded-lg shadow-lg space-y-4 border border-white/10">
      {items.map(item => {
        const feedback = feedbackData[item.eventId];
        const hasEventPassed = new Date() > new Date(item.eventDate);

        return (
          <div key={item.id} className="w-full bg-white/10 p-4 rounded-md shadow-sm border border-white/10">
            <button onClick={() => onTicketClick(item)} className="w-full text-left">
              <p className="font-bold text-accent">{item.eventName}</p>
              <p className="text-sm text-gray-300">Ticket ID: {item.id}</p>
            </button>
            {allowFeedback && hasEventPassed && (
              <div className="mt-4 pt-4 border-t border-dashed border-white/20">
                {!feedback ? (
                   <button onClick={() => onGiveFeedback(item)} className="w-full bg-accent text-white font-bold py-2 rounded-lg text-sm hover:bg-[#900433]">
                    Give Feedback</button>
                ) : (
                   <div className="text-center">
                     <p className="text-sm text-green-400 font-semibold mb-2">Feedback Submitted ✓</p>
                   </div>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default FeedbackList;