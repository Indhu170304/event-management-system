// import React, { useState, useEffect } from 'react';

// const FeedbackModal = ({ onClose, onSubmit, initialFeedback }) => {
//   const [rating, setRating] = useState(0);
//   const [comments, setComments] = useState('');

//   useEffect(() => {
//     if (initialFeedback) {
//       setRating(initialFeedback.rating || 0);
//       setComments(initialFeedback.comments || '');
//     }
//   }, [initialFeedback]);

//   const handleSubmit = (e) => {
//     e.preventDefault();
//     if (rating === 0) {
//       alert("Please select a star rating.");
//       return;
//     }
//     onSubmit({ rating, comments });
//     onClose();
//   };

//   return (
//     <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
//       <div className="w-full max-w-md rounded-2xl bg-gradient-to-br from-purple-900/40 to-indigo-900/40 backdrop-blur-lg border border-white/20 shadow-2xl text-white">
//         <div className="p-8 relative">
//           <button onClick={onClose} className="absolute top-4 right-4 text-white/70 hover:text-white transition-colors">
//             <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
//           </button>
//           <h2 className="text-3xl font-bold text-center mb-6">Give Feedback</h2>
//           <form onSubmit={handleSubmit}>
//             <div className="mb-6">
//               <label className="block text-center text-white/80 mb-3">How was your experience?</label>
//               <div className="flex justify-center my-2 space-x-2">
//                 {[1, 2, 3, 4, 5].map((star) => (
//                   <button type="button" key={star} onClick={() => setRating(star)} className={`text-4xl transition-all duration-200 transform hover:scale-125 ${rating >= star ? 'text-yellow-400 scale-110' : 'text-gray-500'}`}>
//                     ★
//                   </button>
//                 ))}
//               </div>
//             </div>
//             <div className="mb-6">
//               <label htmlFor="comments" className="block text-sm font-medium text-white/80 mb-2">Comments (optional)</label>
//               <textarea id="comments" value={comments} onChange={(e) => setComments(e.target.value)} className="w-full p-3 border border-white/20 bg-white/10 rounded-lg focus:ring-2 focus:ring-[#d81e5b] focus:border-[#d81e5b] transition-colors" rows="4" placeholder="Tell us more..."></textarea>
//             </div>
//             <button type="submit" className="w-full bg-[#d81e5b] text-white font-bold py-3 px-6 rounded-lg text-lg hover:bg-opacity-90 transition-transform transform hover:scale-105">
//               Submit Feedback
//             </button>
//           </form>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default FeedbackModal;

import React, { useState, useEffect } from 'react';

const FeedbackModal = ({ onClose, onSubmit }) => {
  const [rating, setRating] = useState(0);
  const [comments, setComments] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (rating === 0) {
        alert("Please select a star rating before submitting.");
        return;
    }
    onSubmit({ rating, comments });
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="w-full max-w-md rounded-2xl bg-gradient-to-br from-purple-900/40 to-indigo-900/40 backdrop-blur-lg border border-white/20 shadow-2xl text-white">
        <div className="p-8 relative">
          <button onClick={onClose} className="absolute top-4 right-4 text-white/70 hover:text-white">
          <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
          <h2 className="text-3xl font-bold text-center mb-6">Give Feedback</h2>
          <form onSubmit={handleSubmit}>
            <div className="mb-6"><label className="block text-center text-white/80 mb-3">
            How was your experience?
            </label>
            <div className="flex justify-center my-2 space-x-2">
              {[1, 2, 3, 4, 5].map((star) => 
                (<button key={star} type="button" onClick={() => setRating(star)} 
                className={`text-4xl transition-all duration-200 transform hover:scale-125 
                ${rating >= star ? 'text-yellow-400 scale-110' : 'text-gray-500'}`}>★</button>))}
              </div>
            </div>
            <div className="mb-6"><label htmlFor="comments" 
            className="block text-sm font-medium text-white/80 mb-2">
              Comments (optional)
              </label>
              <textarea id="comments" value={comments} onChange={(e) => setComments(e.target.value)} 
              className="w-full p-3 border border-white/20 bg-white/10 rounded-lg focus:ring-2 focus:ring-accent" rows="4" placeholder="e.g. The event was well organized...">
              </textarea></div>
            <button type="submit" className="w-full bg-accent text-white font-bold py-3 px-6 rounded-lg text-lg hover:bg-[#900433]">Submit Feedback</button>
          </form>
        </div>
      </div>
    </div>
  );
};
export default FeedbackModal;