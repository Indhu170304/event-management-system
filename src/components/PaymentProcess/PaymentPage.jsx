// import React, { useState, useEffect } from 'react';
// import visaIcon from '../../assets/visa.png';
// import mastercardIcon from '../../assets/mastercard.png';
// import rupayIcon from '../../assets/rupay.png';
// import gpayIcon from '../../assets/gpay.png';
// import paytmIcon from '../../assets/paytm.png';
// import {useAuth} from '../../context/AuthContext'
// import axios from 'axios';
// import { useLocation, useNavigate } from 'react-router-dom';
// import { formatTime, formatDate } from '../../utils/formatters';
// import TicketSummary from './TicketSummary';
// import NavBar from '../EventExplore/NavBar';


// const PaymentFlowModal = ({ initialStep, event, onClose, onCancel, onPaymentSuccess }) => {
//   const [step, setStep] = useState(initialStep);
  
//   // This effect simulates the payment processing delay
//   useEffect(() => {
//     if (step === 'processing') {
//       const timer = setTimeout(() => {
//         onPaymentSuccess(); 
//         setStep('confirmed');
//       }, 2000); 
//       return () => clearTimeout(timer);
//     }
//   }, [step, onPaymentSuccess]);

//   const handleAction = () => {
//     setStep('processing');
//   };

//   return (
//     <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4">
//       <div className="bg-white rounded-lg shadow-2xl p-8 w-full max-w-sm relative text-center text-slate-800">
//         <button onClick={step === 'confirmed' ? onClose : onCancel} className="absolute top-2 right-4 text-3xl font-bold text-gray-700 hover:text-black">&times;</button>
        
//         {step === 'upi-qr' && (
//           <>
//             <h3 className="font-bold text-xl mb-4">Scan QR to Pay</h3>
//             <img src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=upi://pay?pa=event@wehopp&am=${event.ticketPrice}`} alt="QR Code" className="rounded-lg mx-auto" />
//             <button onClick={handleAction} className="w-full mt-4 bg-purple-600 text-white font-bold py-3 px-6 rounded-lg text-lg hover:bg-opacity-90">Confirm Payment</button>
//           </>
//         )}
//         {step === 'upi-id' && (
//           <>
//             <h3 className="font-bold text-xl mb-4">Pay with UPI ID</h3>
//             <p className="text-gray-600 mb-4">Enter your UPI ID to receive a payment request.</p>
//             <input type="text" placeholder="your-upi-id@bank" className="w-full p-3 border rounded-lg text-center" />
//             <button onClick={handleAction} className="w-full mt-4 bg-purple-600 text-white font-bold py-3 px-6 rounded-lg text-lg hover:bg-opacity-90">Send Request</button>
//           </>
//         )}
//         {step === 'processing' && (
//           <>
//             <div className="w-16 h-16 border-4 border-dashed rounded-full animate-spin border-purple-600 mx-auto"></div>
//             <p className="text-xl font-medium mt-6">Processing Payment...</p>
//             <p className="text-gray-500">Please wait...</p>
//           </>
//         )}
//         {step === 'confirmed' && (
//           <>
//             <h2 className="text-3xl font-bold text-green-600 mb-4">Booking Confirmed!</h2>
//             <p className="text-gray-600">Your ticket has been generated successfully.</p>
//             <button onClick={onClose} className="w-full mt-6 bg-accent text-white font-bold py-3 rounded-lg text-lg hover:bg-opacity-90">
//               View My Tickets
//             </button>
//           </>
//         )}
//       </div>
//     </div>
//   );
// };

// const PaymentPage = () => {
//   const { state } = useLocation();
//   const navigate = useNavigate();
//   const { currentUser } = useAuth();
//   const event = state?.event;

//   const [paymentMethod, setPaymentMethod] = useState('card');
//   const [upiStep, setUpiStep] = useState('select');
//   const [isModalOpen, setIsModalOpen] = useState(false);
//   const [modalContent, setModalContent] = useState('');
//   const [expiryDate, setExpiryDate] = useState('');

//   useEffect(() => {
//     if (!event) {
//       navigate('/explore');
//     }
//   }, [event, navigate]);

//   const handlePaymentSuccess = async () => {
//     if (!currentUser) return;
//     try {
//       const newTicket = {
//         id: `T${Math.floor(1000 + Math.random() * 9000)}`,
//         eventId: event.id,
//         userId: currentUser.id,
//         bookingDate: new Date().toISOString(),
//         status: "Confirmed",
//       };
//       await axios.post('http://localhost:3001/tickets', newTicket);
//       await axios.patch(`http://localhost:3001/events/${event.id}`, {
//         ticketsSold: (event.ticketsSold || 0) + 1,
//       });
//     } catch (error) {
//       console.error("Failed to book ticket:", error);
//     }
//   };

//   const handleExpiryDateChange = (e) => {
//     let value = e.target.value.replace(/\D/g, '');
//     if (value.length > 2) {
//       value = value.slice(0, 2) + ' / ' + value.slice(2, 4);
//     }
//     setExpiryDate(value);
//   };
  
//   const handlePayClick = () => {
//     if (paymentMethod === 'card') {
//       setModalContent('processing'); 
//       setIsModalOpen(true);
//     } else if (paymentMethod === 'upi') {
//       setUpiStep('options');
//     }
//   };

//   const openUpiModal = (option) => {
//     setModalContent(option);
//     setIsModalOpen(true);
//   };

//   const handleModalCloseAndNavigate = () => {
//     setIsModalOpen(false);
//     navigate('/tickets');
//   };
  
  
//   if (!event) return null;

//   return (
//     <>
//       <div className="absolute top-0 left-0 w-full z-20">
//         <NavBar />
//       </div>
//       <main className="max-w-6xl mx-auto pt-28 pb-12 px-4">
//         <div className="flex flex-col md:flex-row gap-8 lg:gap-12 items-start">
//           <div className="w-full md:w-3/5 space-y-8">
//             <div className="bg-white/5 rounded-xl p-4 sm:p-6 space-y-4 border border-white/10 shadow-sm">
//               <h1 className="text-3xl font-bold text-white mb-6">Confirm your payment</h1>
//               {upiStep === 'select' ? (
//                 <div className="space-y-6">
//                   <h3 className="text-lg font-bold text-white mb-4">Select a Payment method</h3>
//                   <label className="flex items-center p-4 border border-white/20 rounded-lg cursor-pointer has-[:checked]:bg-sky-500/10 has-[:checked]:border-sky-500 gap-4">
//                     <input type="radio" name="paymentMethod" value="card" checked={paymentMethod === 'card'} onChange={() => setPaymentMethod('card')} className="h-5 w-5 text-sky-500 focus:ring-sky-500 bg-transparent"/>
//                     <span className="font-medium text-white">Bank cards</span>
//                     <div className="ml-auto flex items-center gap-2"><img src={visaIcon} alt="Visa" className="h-6" /><img src={mastercardIcon} alt="Mastercard" className="h-6" /><img src={rupayIcon} alt="RuPay" className="h-6" /></div>
//                   </label>
//                   {paymentMethod === 'card' && (
//                     <div className="pl-12 space-y-4">
//                       <input type="text" placeholder="Card number" className="w-full p-3 bg-black/20 border border-white/20 rounded-lg text-white" />
//                       <div className="flex gap-4">
//                         <input type="text" placeholder="MM / YY" value={expiryDate} onChange={handleExpiryDateChange} maxLength="7" className="w-1/2 p-3 bg-black/20 border border-white/20 rounded-lg text-white" />
//                         <input type="text" placeholder="CVV" maxLength="3" className="w-1/2 p-3 bg-black/20 border border-white/20 rounded-lg text-white" />
//                       </div>
//                     </div>
//                   )}
//                   <label className="flex items-center p-4 border border-white/20 rounded-lg cursor-pointer has-[:checked]:bg-sky-500/10 has-[:checked]:border-sky-500 gap-4">
//                     <input type="radio" name="paymentMethod" value="upi" checked={paymentMethod === 'upi'} onChange={() => setPaymentMethod('upi')} className="h-5 w-5 text-sky-500 focus:ring-sky-500 bg-transparent"/>
//                     <span className="font-medium text-white">UPI / Online payment</span>
//                     <div className="ml-auto flex items-center gap-3"><img src={gpayIcon} alt="Google Pay" className="h-6" /><img src={paytmIcon} alt="Paytm" className="h-6" /></div>
//                   </label>
//                 </div>
//               ) : (
//                 <div className="space-y-4">
//                     <button onClick={() => setUpiStep('select')} className="text-sm font-medium text-sky-400 mb-4">&larr; Back to payment methods</button>
//                     <h3 className="text-xl font-bold text-white mb-4">Choose UPI Option</h3>
//                     <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
//                         <button onClick={() => openUpiModal('upi-qr')} className="p-6 border border-white/20 rounded-lg text-center hover:bg-sky-500/10">
//                             <span className="font-bold text-lg text-white">Show QR Code</span>
//                             <p className="text-sm text-gray-400">Scan using any UPI app</p>
//                         </button>
//                         <button onClick={() => openUpiModal('upi-id')} className="p-6 border border-white/20 rounded-lg text-center hover:bg-sky-500/10">
//                             <span className="font-bold text-lg text-white">Pay with UPI ID</span>
//                             <p className="text-sm text-gray-400">A request will be sent to your app</p>
//                         </button>
//                     </div>
//                 </div>
//               )}
//             </div>
//             {upiStep === 'select' && (
//               <div>
//                 <button onClick={handlePayClick} className="w-full py-3 bg-accent text-white font-bold text-lg rounded-lg hover:bg-opacity-90 transition">
//                   {paymentMethod === 'upi' ? 'Continue' : `Pay ₹${event.ticketPrice > 0 ? event.ticketPrice : '0'}`}
//                 </button>
//               </div>
//             )}
//           </div>
//           <div className="w-full md:w-1/3 flex justify-center">
//             <div className="sticky top-28 w-full">
//               <TicketSummary event={event} />
//             </div>
//           </div>
//         </div>
//         {isModalOpen && <PaymentFlowModal
//           initialStep={modalContent}
//           event={event}
//           onClose={handleModalCloseAndNavigate}
//           onCancel={() => setIsModalOpen(false)}
//           onPaymentSuccess={handlePaymentSuccess}
//         />}
//       </main>
//     </>
//   );
// };

// export default PaymentPage;

import React, { useState, useEffect } from 'react';
import visaIcon from '../../assets/visa.png';
import mastercardIcon from '../../assets/mastercard.png';
import rupayIcon from '../../assets/rupay.png';
import gpayIcon from '../../assets/gpay.png';
import paytmIcon from '../../assets/paytm.png';
import {useAuth} from '../../context/AuthContext'
import axios from 'axios';
import { useLocation, useNavigate } from 'react-router-dom';
import { formatTime, formatDate } from '../../utils/formatters';
import TicketSummary from './TicketSummary';
import NavBar from '../EventExplore/NavBar';

// --- Internal Modal Component for the Payment Steps ---
const PaymentFlowModal = ({ initialStep, event, onClose, onCancel, onPaymentSuccess }) => {
  const [step, setStep] = useState(initialStep);

  // This effect simulates the payment processing delay
  useEffect(() => {
    if (step === 'processing') {
      const timer = setTimeout(() => {
        onPaymentSuccess(); // This calls the function that updates the database
        setStep('confirmed');
      }, 2000); // 2-second processing simulation
      return () => clearTimeout(timer);
    }
  }, [step, onPaymentSuccess]);

  const handleAction = () => {
    setStep('processing');
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-2xl p-8 w-full max-w-sm relative text-center text-slate-800">
        <button onClick={step === 'confirmed' ? onClose : onCancel} className="absolute top-2 right-4 text-3xl font-bold text-gray-700 hover:text-black">&times;</button>
        
        {step === 'upi-qr' && (
          <>
            <h3 className="font-bold text-xl mb-4">Scan QR to Pay</h3>
            <img src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=upi://pay?pa=event@wehopp&am=${event.ticketPrice}`} alt="QR Code" className="rounded-lg mx-auto" />
            <button onClick={handleAction} className="w-full mt-4 bg-purple-600 text-white font-bold py-3 px-6 rounded-lg text-lg hover:bg-opacity-90">Confirm Payment</button>
          </>
        )}
        {step === 'upi-id' && (
          <>
            <h3 className="font-bold text-xl mb-4">Pay with UPI ID</h3>
            <p className="text-gray-600 mb-4">Enter your UPI ID to receive a payment request.</p>
            <input type="text" placeholder="your-upi-id@bank" className="w-full p-3 border rounded-lg text-center" />
            <button onClick={handleAction} className="w-full mt-4 bg-purple-600 text-white font-bold py-3 px-6 rounded-lg text-lg hover:bg-opacity-90">Send Request</button>
          </>
        )}
        {step === 'processing' && (
          <>
            <div className="w-16 h-16 border-4 border-dashed rounded-full animate-spin border-purple-600 mx-auto"></div>
            <p className="text-xl font-medium mt-6">Processing Payment...</p>
            <p className="text-gray-500">Please wait...</p>
          </>
        )}
        {step === 'confirmed' && (
          <>
            <h2 className="text-3xl font-bold text-green-600 mb-4">Booking Confirmed!</h2>
            <p className="text-gray-600">Your ticket has been generated successfully.</p>
            <button onClick={onClose} className="w-full mt-6 bg-accent text-white font-bold py-3 rounded-lg text-lg hover:bg-opacity-90">
              View My Tickets
            </button>
          </>
        )}
      </div>
    </div>
  );
};


const PaymentPage = () => {
  const { state } = useLocation();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const event = state?.event;

  const [paymentMethod, setPaymentMethod] = useState('card');
  const [upiStep, setUpiStep] = useState('select');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalContent, setModalContent] = useState('');
  const [expiryDate, setExpiryDate] = useState('');

  useEffect(() => {
    if (!event) {
      navigate('/explore');
    }
  }, [event, navigate]);

  const handlePaymentSuccess = async () => {
    if (!currentUser) return;
    try {
      const newTicket = {
        id: `T${Math.floor(1000 + Math.random() * 9000)}`,
        eventId: event.id,
        userId: currentUser.id,
        bookingDate: new Date().toISOString(),
        status: "Confirmed",
      };
      await axios.post('http://localhost:3001/tickets', newTicket);
      await axios.patch(`http://localhost:3001/events/${event.id}`, {
        ticketsSold: (event.ticketsSold || 0) + 1,
        isRegistered: true,
      });
    } catch (error) {
      console.error("Failed to book ticket:", error);
      alert("There was an error booking your ticket.");
    }
  };

  const handleExpiryDateChange = (e) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length > 2) {
      value = value.slice(0, 2) + ' / ' + value.slice(2, 4);
    }
    setExpiryDate(value);
  };
  
  const handlePayClick = () => {
    if (paymentMethod === 'card') {
      setModalContent('processing'); 
      setIsModalOpen(true);
    } else if (paymentMethod === 'upi') {
      setUpiStep('options');
    }
  };

  const openUpiModal = (option) => {
    setModalContent(option);
    setIsModalOpen(true);
  };

  const handleModalCloseAndNavigate = () => {
    setIsModalOpen(false);
    navigate('/tickets');
  };
  
  if (!event) return null;

  return (
    <>
      <div className="absolute top-0 left-0 w-full z-20">
        <NavBar />
      </div>
      <main className="max-w-6xl mx-auto pt-28 pb-12 px-4">
        <div className="flex flex-col md:flex-row gap-8 lg:gap-12 items-start">
          <div className="w-full md:w-3/5 space-y-8">
            <div className="bg-white/5 rounded-xl p-4 sm:p-6 space-y-4 border border-white/10 shadow-sm">
              <h1 className="text-3xl font-bold text-white mb-6">Confirm your payment</h1>
              {upiStep === 'select' ? (
                <div className="space-y-6">
                  <h3 className="text-lg font-bold text-white mb-4">Select a Payment method</h3>
                  <label className="flex items-center p-4 border border-white/20 rounded-lg cursor-pointer has-[:checked]:bg-sky-500/10 has-[:checked]:border-sky-500 gap-4">
                    <input type="radio" name="paymentMethod" value="card" checked={paymentMethod === 'card'} onChange={() => setPaymentMethod('card')} className="h-5 w-5 text-sky-500 focus:ring-sky-500 bg-transparent"/>
                    <span className="font-medium text-white">Bank cards</span>
                    <div className="ml-auto flex items-center gap-2"><img src={visaIcon} alt="Visa" className="h-6" /><img src={mastercardIcon} alt="Mastercard" className="h-6" /><img src={rupayIcon} alt="RuPay" className="h-6" /></div>
                  </label>
                  {paymentMethod === 'card' && (
                    <div className="pl-12 space-y-4">
                      <input type="text" placeholder="Card number" className="w-full p-3 bg-black/20 border border-white/20 rounded-lg text-white" />
                      <div className="flex gap-4">
                        <input type="text" placeholder="MM / YY" value={expiryDate} onChange={handleExpiryDateChange} maxLength="7" className="w-1/2 p-3 bg-black/20 border border-white/20 rounded-lg text-white" />
                        <input type="text" placeholder="CVV" maxLength="3" className="w-1/2 p-3 bg-black/20 border border-white/20 rounded-lg text-white" />
                      </div>
                    </div>
                  )}
                  <label className="flex items-center p-4 border border-white/20 rounded-lg cursor-pointer has-[:checked]:bg-sky-500/10 has-[:checked]:border-sky-500 gap-4">
                    <input type="radio" name="paymentMethod" value="upi" checked={paymentMethod === 'upi'} onChange={() => setPaymentMethod('upi')} className="h-5 w-5 text-sky-500 focus:ring-sky-500 bg-transparent"/>
                    <span className="font-medium text-white">UPI / Online payment</span>
                    <div className="ml-auto flex items-center gap-3"><img src={gpayIcon} alt="Google Pay" className="h-6" /><img src={paytmIcon} alt="Paytm" className="h-6" /></div>
                  </label>
                </div>
              ) : (
                <div className="space-y-4">
                    <button onClick={() => setUpiStep('select')} className="text-sm font-medium text-sky-400 mb-4">&larr; Back to payment methods</button>
                    <h3 className="text-xl font-bold text-white mb-4">Choose UPI Option</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <button onClick={() => openUpiModal('upi-qr')} className="p-6 border border-white/20 rounded-lg text-center hover:bg-sky-500/10">
                            <span className="font-bold text-lg text-white">Show QR Code</span>
                            <p className="text-sm text-gray-400">Scan using any UPI app</p>
                        </button>
                        <button onClick={() => openUpiModal('upi-id')} className="p-6 border border-white/20 rounded-lg text-center hover:bg-sky-500/10">
                            <span className="font-bold text-lg text-white">Pay with UPI ID</span>
                            <p className="text-sm text-gray-400">A request will be sent to your app</p>
                        </button>
                    </div>
                </div>
              )}
            </div>
            {upiStep === 'select' && (
              <div>
                <button onClick={handlePayClick} className="w-full py-3 bg-accent text-white font-bold text-lg rounded-lg hover:bg-opacity-90 transition">
                  {paymentMethod === 'upi' ? 'Continue' : `Pay ₹${event.ticketPrice > 0 ? event.ticketPrice : '0'}`}
                </button>
              </div>
            )}
          </div>
          <div className="w-full md:w-1/3 flex justify-center">
            <div className="sticky top-28 w-full">
              <TicketSummary event={event} />
            </div>
          </div>
        </div>
        {isModalOpen && <PaymentFlowModal
          initialStep={modalContent}
          event={event}
          onClose={handleModalCloseAndNavigate}
          onCancel={() => setIsModalOpen(false)}
          onPaymentSuccess={handlePaymentSuccess}
        />}
      </main>
    </>
  );
};

export default PaymentPage;