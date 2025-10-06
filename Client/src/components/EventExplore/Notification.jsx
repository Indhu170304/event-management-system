// import React, { useEffect, useRef } from 'react';
// import { Link } from 'react-router-dom';

// const NotificationPopup = ({ pendingFeedback, onClose }) => {
//   const popupRef = useRef();

//   useEffect(() => {
//     const handleClickOutside = (event) => {
//       if (popupRef.current && !popupRef.current.contains(event.target)) {
//         onClose();
//       }
//     };
//     document.addEventListener("mousedown", handleClickOutside);
//     return () => document.removeEventListener("mousedown", handleClickOutside);
//   }, [onClose]);

//   return (
//     <div 
//       ref={popupRef}
//       className="absolute top-16 right-0 w-80 bg-gray-900/80 backdrop-blur-lg border border-white/20 rounded-xl shadow-2xl text-white z-40"
//     >
//       <div className="p-4 border-b border-white/10">
//         <h3 className="font-bold text-lg">Notifications</h3>
//       </div>
//       <div className="p-2 max-h-80 overflow-y-auto">
//         {pendingFeedback.length > 0 ? (
//           pendingFeedback.map(item => (

//             <Link 
//               key={item.id} 
//               to="/profile" 
//               onClick={onClose}
//               className="block p-3 rounded-lg hover:bg-white/10"
//             >
//               <p className="font-semibold text-sm">{item.eventName}</p>
//               <p className="text-xs text-gray-400">You attended this event. Please leave a review!</p>
//             </Link>
//           ))
//         ) : (
//           <div className="p-4 text-center">
//             <p className="text-sm text-gray-400">No new notifications.</p>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// };

// export default NotificationPopup;

import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';

const NotificationPopup = ({ pendingFeedback, onClose }) => {
  const popupRef = useRef();

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (popupRef.current && !popupRef.current.contains(event.target)) {
        onClose();
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [onClose]);

  return (
    <div 
      ref={popupRef}
      className="absolute top-16 right-0 w-80 bg-gray-900/80 backdrop-blur-lg border border-white/20 rounded-xl shadow-2xl text-white z-40"
    >
      <div className="p-4 border-b border-white/10">
        <h3 className="font-bold text-lg">Notifications</h3>
      </div>
      <div className="p-2 max-h-80 overflow-y-auto">
        {pendingFeedback.length > 0 ? (
          pendingFeedback.map(item => (

            <Link 
              key={item.id} 
              to="/profile" 
              onClick={onClose}
              className="block p-3 rounded-lg hover:bg-white/10"
            >
              <p className="font-semibold text-sm">{item.eventName}</p>
              <p className="text-xs text-gray-400">You attended this event. Please leave a review!</p>
            </Link>
          ))
        ) : (
          <div className="p-4 text-center">
            <p className="text-sm text-gray-400">No new notifications.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default NotificationPopup;