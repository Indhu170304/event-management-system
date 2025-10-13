// import React, { useState, useEffect } from 'react';
// import axios from 'axios';
// import { useAuth } from '../../context/AuthContext';
// import Avatar from './Avatar';
// import FeedbackList from './FeedbackList';
// import TicketModal from '../PaymentProcess/TicketModal';
// import FeedbackModal from './FeedbackModal';
// import NavBar from '../EventExplore/NavBar';
// import { useLocation } from 'react-router-dom';

// const ProfilePage = () => {
//   const [upcomingTickets, setUpcomingTickets] = useState([]);
//   const [pastTickets, setPastTickets] = useState([]);
//   const [feedbackData, setFeedbackData] = useState({});
//   const [loading, setLoading] = useState(true);
//   const [activeTab, setActiveTab] = useState('upcoming');
//   const [selectedTicket, setSelectedTicket] = useState(null);
//   const [selectedEventForFeedback, setSelectedEventForFeedback] = useState(null);
//   const { currentUser, logout } = useAuth();
//   const [tickets, setTickets] = useState([]);
//   const location = useLocation();

//   useEffect(() => {
//     if (currentUser) {
//       const fetchData = async () => {
//         setLoading(true);
//         try {
          
//           const ticketsRes = await axios.get(`http://localhost:3001/tickets?userId=${currentUser.id}`);
//           const userTickets = Array.isArray(ticketsRes.data) ? ticketsRes.data : [];

          
//           if (userTickets.length === 0) {
//             setUpcomingTickets([]);
//             setPastTickets([]);
//             setLoading(false);
//             return;
//           }

          
//           const eventIds = [...new Set(userTickets.map(ticket => ticket.eventId))];
          
          
//           const eventsRes = await axios.get(`http://localhost:3001/events`, {
//             params: { id: eventIds }
//           });
//           const eventsData = Array.isArray(eventsRes.data) ? eventsRes.data : [];
//           const eventsMap = new Map(eventsData.map(event => [event.id, event]));

          
//           const combinedTickets = userTickets.map(ticket => ({
//             ...ticket,
//             event: eventsMap.get(ticket.eventId) 
//           })).filter(ticket => ticket.event); 

          
//           const now = new Date();
//           const upcoming = [];
//           const past = [];
//           combinedTickets.forEach(ticket => {
//             const eventDate = new Date(`${ticket.event.startDate}T${ticket.event.startTime}:00`);
//             const processedTicket = { ...ticket, eventId: ticket.event.id, eventName: ticket.event.eventName, eventDate };
//             if (eventDate > now) {
//               upcoming.push(processedTicket);
//             } else {
//               past.push(processedTicket);
//             }
//           });
          
//           setUpcomingTickets(upcoming);
//           setPastTickets(past);

          
//           const feedbackRes = await axios.get(`http://localhost:3001/feedback?userId=${currentUser.id}`);
//           const feedbackMap = (Array.isArray(feedbackRes.data) ? feedbackRes.data : [])
//             .reduce((acc, fb) => { acc[fb.eventId] = fb; return acc; }, {});
//           setFeedbackData(feedbackMap);

//         } catch (error) {
//           console.error("Failed to fetch profile data:", error);
//         } finally {
//           setLoading(false);
//         }
//       };
//       fetchData();
//     } else {
//         setLoading(false);
//     }
//   }, [currentUser]);
  
//   const handleFeedbackSubmit = async (feedback) => {
//     try {
//       const newFeedback = { userId: currentUser.id, eventId: selectedEventForFeedback.eventId, rating: feedback.rating, comments: feedback.comments };
//       const response = await axios.post('http://localhost:3001/feedback', newFeedback);
//       setFeedbackData(prev => ({ ...prev, [selectedEventForFeedback.eventId]: response.data }));
//     } catch (error) { console.error("Failed to submit feedback:", error); }
//     setSelectedEventForFeedback(null);
//   };

//   if (loading) return <div className="pt-28 text-center text-white">Loading Profile...</div>;
//   if (!currentUser) return <div className="pt-28 text-center text-white">Please log in to view your profile.</div>;
  
//   const attendedCount = new Set(pastTickets.map(t => t.eventId)).size;

//   return (
//     <>
//       <div className="absolute top-0 left-0 w-full z-20">
//         <NavBar />
//       </div>
//       <main className="max-w-4xl mx-auto pt-28 pb-12 px-4 text-white">
//         <div className="flex flex-col sm:flex-row items-center gap-8 mb-8">
//           <Avatar name={currentUser.username} size="large" />
//           <div className="text-center sm:text-left">
//             <h1 className="text-3xl font-bold">{currentUser.username}</h1>
//             <p className="text-gray-400">{currentUser.email}</p>
//             <div className="flex justify-center sm:justify-start gap-6 mt-4 text-center">
//               <div><p className="font-bold text-xl">{upcomingTickets.length}</p><p className="text-gray-400 text-sm">Upcoming</p></div>
//               <div><p className="font-bold text-xl">{attendedCount}</p><p className="text-gray-400 text-sm">Attended</p></div>
//             </div>
//             <div className="flex gap-4 mt-4 justify-center sm:justify-start">
//               <button className="px-4 py-2 bg-white/20 rounded-lg text-sm">Edit Profile</button>
//               <button onClick={logout} className="px-4 py-2 bg-red-600 rounded-lg text-sm">Logout</button>
//             </div>
//           </div>
//         </div>

//         <div className="w-full max-w-md mx-auto p-1.5 bg-white/10 rounded-full flex items-center relative mb-8">
//           <div className="absolute top-1.5 left-1.5 h-[calc(100%-12px)] bg-purple-600 rounded-full transition-transform duration-300" style={{ width: '50%', transform: activeTab === 'upcoming' ? 'translateX(0)' : 'translateX(100%)' }}></div>
//           <button onClick={() => setActiveTab('upcoming')} className={`w-1/2 py-2 text-sm font-semibold rounded-full relative z-10 ${activeTab === 'upcoming' ? 'text-white' : 'text-gray-300'}`}>Upcoming</button>
//           <button onClick={() => setActiveTab('past')} className={`w-1/2 py-2 text-sm font-semibold rounded-full relative z-10 ${activeTab === 'past' ? 'text-white' : 'text-gray-300'}`}>Past Events</button>
//         </div>
      
//         <div>
//           {activeTab === 'upcoming' && <FeedbackList items={upcomingTickets} onTicketClick={setSelectedTicket} allowFeedback={false} feedbackData={feedbackData} onGiveFeedback={setSelectedEventForFeedback} />}
//           {activeTab === 'past' && <FeedbackList items={pastTickets} onTicketClick={setSelectedTicket} allowFeedback={true} feedbackData={feedbackData} onGiveFeedback={setSelectedEventForFeedback} />}
//         </div>
//       </main>

//       {selectedTicket && <TicketModal ticket={selectedTicket} event={selectedTicket.event} onClose={() => setSelectedTicket(null)} />}
//       {selectedEventForFeedback && <FeedbackModal onClose={() => setSelectedEventForFeedback(null)} onSubmit={handleFeedbackSubmit} />}
//     </>
//   );
// };

// export default ProfilePage;



import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import Avatar from './Avatar';

import TicketModal from '../PaymentProcess/TicketModal';
import NavBar from '../EventExplore/NavBar';
import { formatDate, formatTime } from '../../utils/formatters';
import { useNavigate } from 'react-router-dom';
import visaIcon from '../../assets/visa.png';
import mastercardIcon from '../../assets/mastercard.png';
import rupayIcon from '../../assets/rupay.png';
import gpayIcon from '../../assets/gpay.png';
import { api } from '../../utils/api';

const ProfilePage = () => {
  const [upcomingTickets, setUpcomingTickets] = useState([]);
  const [pastTickets, setPastTickets] = useState([]);

  const [loading, setLoading] = useState(true);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [editOpen, setEditOpen] = useState(false);
  const [editValues, setEditValues] = useState({ username: '', email: '', phone: '' });
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(null);
  const [passwordOpen, setPasswordOpen] = useState(false);
  const [pwValues, setPwValues] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [pwError, setPwError] = useState(null);
  const [pwSaving, setPwSaving] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [confirmRemove, setConfirmRemove] = useState(null);
  const { currentUser, logout, updateUser, changePassword } = useAuth();
  const navigate = useNavigate();

  const defaultPrefs = currentUser?.notificationPrefs || { reminders:true, feedback:true, offers:false, recommendations:false };
  const [notifPrefs, setNotifPrefs] = useState(defaultPrefs);
  const [paymentMethods, setPaymentMethods] = useState(currentUser?.paymentMethods || []);
  const [pmForm, setPmForm] = useState({ type:'card', cardNumber:'', name:'', expiry:'', upiId:'', bank:'' , setDefault:true});
  const [pmError, setPmError] = useState(null);
  const [pmSaving, setPmSaving] = useState(false);
  const [showAdd, setShowAdd] = useState(false);

  useEffect(() => {
    
    if (!currentUser?.id) { setLoading(false); return; }
    const fetchData = async () => {
      setLoading(true);
      try {
        const ticketsRes = await axios.get(`http://localhost:3001/tickets?userId=${currentUser.id}`);
        const userTickets = Array.isArray(ticketsRes.data) ? ticketsRes.data : [];
        if (userTickets.length === 0) {
          setUpcomingTickets([]);
          setPastTickets([]);
          setLoading(false);
          return;
        }
        const eventIds = [...new Set(userTickets.map(ticket => ticket.eventId))];
        const eventsRes = await api.get(`/events`, { params: { id: eventIds } });
        const eventsData = Array.isArray(eventsRes.data) ? eventsRes.data : [];
        const eventsMap = new Map(eventsData.map(event => [event.id, event]));
        const combinedTickets = userTickets.map(ticket => ({ ...ticket, event: eventsMap.get(ticket.eventId) })).filter(t => t.event);
        const now = new Date();
        const upcoming = [];
        const past = [];
        combinedTickets.forEach(ticket => {
          const eventDate = new Date(`${ticket.event.startDate}T${ticket.event.startTime}:00`);
          const isCancelled = ticket.event.status === 'CANCELLED';
          const processedTicket = { ...ticket, eventId: ticket.event.id, eventName: ticket.event.eventName, eventDate };
          if (eventDate > now) {
            if (!isCancelled) upcoming.push(processedTicket); // exclude cancelled from upcoming
          } else {
            past.push(processedTicket);
          }
        });
        setUpcomingTickets(upcoming);
        setPastTickets(past);
      } catch (error) {
        console.error('Failed to fetch profile data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [currentUser?.id]);

  useEffect(()=>{ if(currentUser?.notificationPrefs){ setNotifPrefs(currentUser.notificationPrefs);} },[currentUser]);
  useEffect(()=>{ if(currentUser?.paymentMethods){ setPaymentMethods(currentUser.paymentMethods);} },[currentUser]);

  const openEdit = () => {
    setEditValues({ username: currentUser.username, email: currentUser.email, phone: currentUser.phone });
    setEditOpen(true);
  };
  const closeEdit = () => { setEditOpen(false); setSaveError(null); };
  const onChange = field => e => setEditValues({ ...editValues, [field]: e.target.value });

  const onSave = async () => {
    setSaving(true);
    setSaveError(null);
    const { username, email, phone } = editValues;
    if (!username.trim()) { setSaveError('Username is required'); setSaving(false); return; }
    if (!email.trim()) { setSaveError('Email is required'); setSaving(false); return; }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) { setSaveError('Enter a valid email'); setSaving(false); return; }
    if (phone && !/^\d{10}$/.test(phone)) { setSaveError('Phone must be 10 digits'); setSaving(false); return; }
    try {
      if (email !== currentUser.email) {
        const { data: existing } = await axios.get('http://localhost:3001/users', { params: { email } });
        if (Array.isArray(existing) && existing.length > 0 && existing[0].id !== currentUser.id) {
          setSaveError('Email already in use'); setSaving(false); return; }
      }
      const { success, message } = await updateUser(editValues);
      if (!success) { setSaveError(message || 'Failed to save changes.'); } else { closeEdit(); }
    } catch { setSaveError('Failed to save changes. Please try again.'); } finally { setSaving(false); }
  };

  const openPassword = () => { setPwValues({ currentPassword: '', newPassword: '', confirmPassword: '' }); setPwError(null); setPasswordOpen(true); };
  const validatePassword = (pwd) => /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+={}\[\]|:;"'<,>.?/~`-]).{8,}$/.test(pwd);
  const handlePasswordSave = async () => {
    setPwError(null);
    const { currentPassword, newPassword, confirmPassword } = pwValues;
    if (!currentPassword || !newPassword || !confirmPassword) { setPwError('All fields are required'); return; }
    if (!validatePassword(newPassword)) { setPwError('Must be 8+ chars incl uppercase, lowercase, number & special char'); return; }
    if (newPassword !== confirmPassword) { setPwError('Passwords do not match'); return; }
    setPwSaving(true);
    const { success, message } = await changePassword({ currentPassword, newPassword });
    if (!success) { setPwError(message || 'Failed to change password'); setPwSaving(false); return; }
    setPwSaving(false); setPasswordOpen(false);
  };

  const saveNotifications = async () => {
    const { success } = await updateUser({ notificationPrefs: notifPrefs });
    if(success){ setNotifOpen(false);} 
  }

  const openPayment = () => { setPmForm({ type:'card', cardNumber:'', name:'', expiry:'', upiId:'', bank:'', setDefault: paymentMethods.length===0 }); setPmError(null); setPaymentOpen(true); };
  const detectBrand = (num) => { if(/^4/.test(num)) return 'Visa'; if(/^5[1-5]/.test(num)) return 'MasterCard'; if(/^6/.test(num)) return 'RuPay'; return 'Card'; };
  const persistPayment = async (list) => { setPmSaving(true); setPaymentMethods(list); const { success } = await updateUser({ paymentMethods: list }); if(!success) setPmError('Failed to save changes'); setPmSaving(false); };
  const addPaymentMethod = async () => {
    setPmError(null);
    if(pmForm.type==='card'){
      const digits = pmForm.cardNumber.replace(/\s|-/g,'');
      if(!/^\d{13,19}$/.test(digits)) { setPmError('Enter a valid card number (13-19 digits)'); return; }
      if(!pmForm.name.trim()) { setPmError('Card holder name required'); return; }
      if(!pmForm.bank.trim()) { setPmError('Bank name required'); return; }
      if(!/^\d{2}\/\d{2}$/.test(pmForm.expiry)) { setPmError('Expiry must be MM/YY'); return; }
      const [mm, yy] = pmForm.expiry.split('/'); const month = +mm; if(month<1||month>12){ setPmError('Invalid month'); return; }
      const year = 2000 + parseInt(yy,10); const expEdge = new Date(year, month); if(expEdge < new Date()) { setPmError('Card expired'); return; }
      const brand = detectBrand(digits);
      const token = `tok_${Math.random().toString(36).slice(2,12)}`; // placeholder tokenization
      const method = { id: crypto.randomUUID?.() || Date.now().toString(), type:'card', brand, bank: pmForm.bank.trim(), last4: digits.slice(-4), expiry: pmForm.expiry, name: pmForm.name.trim(), token, default: pmForm.setDefault };
      let list = [...paymentMethods.map(m=> ({...m, default: pmForm.setDefault ? false : m.default})), method];
      await persistPayment(list);
      setPmForm(f=>({...f, cardNumber:'', name:'', expiry:'', bank:'', setDefault:false }));
    } else {
      if(!/^[\w.-]{2,}@[\w]{2,}$/.test(pmForm.upiId)) { setPmError('Enter a valid UPI ID'); return; }
      const token = `upi_${Math.random().toString(36).slice(2,12)}`;
      const method = { id: crypto.randomUUID?.() || Date.now().toString(), type:'upi', upiId: pmForm.upiId.trim(), token, default: pmForm.setDefault };
      let list = [...paymentMethods.map(m=> ({...m, default: pmForm.setDefault ? false : m.default})), method];
      await persistPayment(list);
      setPmForm(f=>({...f, upiId:'', setDefault:false }));
    }
  };
  const setAsDefault = async (id) => { const list = paymentMethods.map(m => ({...m, default: m.id===id})); await persistPayment(list); };
  const requestRemove = (m) => setConfirmRemove(m);
  const deletePaymentMethod = async () => { if(!confirmRemove) return; const list = paymentMethods.filter(m=> m.id !== confirmRemove.id); // if default removed, promote first
    if(confirmRemove.default && list.length>0 && !list.some(m=>m.default)) list[0].default = true; await persistPayment(list); setConfirmRemove(null); };

  const brandIcon = (m) => {
    if(m.type==='upi') return gpayIcon;
    const b = m.brand?.toLowerCase();
    if(b?.includes('visa')) return visaIcon;
    if(b?.includes('master')) return mastercardIcon;
    if(b?.includes('rupay')) return rupayIcon;
    return visaIcon;
  };

  if (loading) return <div className="pt-28 text-center text-white">Loading Profile...</div>;
  if (!currentUser) return <div className="pt-28 text-center text-white">Please log in to view your profile.</div>;

  const attendedCount = new Set(pastTickets.map(t => t.eventId)).size;
  const nextEvent = upcomingTickets.sort((a, b) => a.eventDate - b.eventDate)[0];

  const primaryBtn = 'px-4 py-2 rounded-lg text-sm font-semibold bg-accent hover:bg-[#900433] transition';
  const secondaryBtn = 'px-4 py-2 rounded-lg text-sm font-semibold bg-primary hover:bg-[#4f25b0] transition';
  const cardBase = 'bg-white/5 border border-white/10 rounded-2xl p-6 relative overflow-hidden';

  return (
    <>
      {/* Nav */}
      <div className="absolute top-0 left-0 w-full z-20">
        <NavBar />
      </div>

      {/* Dashboard */}
      <main className="max-w-6xl mx-auto pt-28 pb-16 px-4 text-white">
        <h1 className="text-3xl font-bold mb-10">My Account</h1>
        <div className="grid md:grid-cols-2 gap-8">
          {/* LEFT COLUMN */}
          <div className="flex flex-col gap-8">
            {/* Profile Card */}
            <div className={`${cardBase} flex flex-col sm:flex-row items-center sm:items-start gap-6`}>                
              <Avatar name={currentUser.username} size="large" />
              <div className="text-center sm:text-left flex-1">
                <h2 className="text-2xl font-bold leading-tight">{currentUser.username}</h2>
                <p className="text-sm text-gray-300 mt-1">{currentUser.email}</p>
                <div className="flex justify-center sm:justify-start gap-8 mt-5">
                  <div className="flex flex-col items-center">
                    <p className="text-xl font-bold">{upcomingTickets.length}</p>
                    <p className="text-xs uppercase tracking-wide text-gray-400 mt-1">Upcoming</p>
                  </div>
                  <div className="flex flex-col items-center">
                    <p className="text-xl font-bold">{attendedCount}</p>
                    <p className="text-xs uppercase tracking-wide text-gray-400 mt-1">Attended</p>
                  </div>
                </div>
                <div className="flex gap-4 mt-6 justify-center sm:justify-start">
                  <button onClick={openEdit} className={secondaryBtn}>Edit Profile</button>
                  <button onClick={logout} className={primaryBtn}>Logout</button>
                </div>
              </div>
            </div>

            {/* Account Settings */}
            <div className={cardBase}>
              <h3 className="font-semibold text-lg mb-4">Account Settings</h3>
              <ul className="divide-y divide-white/10">
                <li className="py-3 flex items-center justify-between cursor-pointer hover:text-accent group" onClick={openPassword}>                  <span className="text-sm">Change Password</span><span className="text-white/30 group-hover:text-accent">›</span></li>
                <li className="py-3 flex items-center justify-between cursor-pointer hover:text-accent group" onClick={()=> setNotifOpen(true)}> <span className="text-sm">Notification Preferences</span><span className="text-white/30 group-hover:text-accent">›</span></li>
                <li className="py-3 flex items-center justify-between cursor-pointer hover:text-accent group" onClick={openPayment}>         <span className="text-sm">Payment Methods</span><span className="text-white/30 group-hover:text-accent">›</span></li>
              </ul>
            </div>
          </div>

          {/* RIGHT COLUMN */}
          <div className="flex flex-col gap-8">
            {/* Quick Access */}
            <div className={cardBase}>
              <h3 className="font-semibold text-lg mb-4">Quick Access</h3>
              <p className="text-sm text-gray-300 mb-5">You have {upcomingTickets.length} upcoming event{upcomingTickets.length !== 1 && 's'} and {attendedCount} past event{attendedCount !== 1 && 's'}.</p>
              <button onClick={() => navigate('/tickets')} className="w-full py-3 rounded-lg bg-accent text-white font-semibold text-sm hover:bg-[#900433] transition">View All My Tickets</button>
            </div>

            {/* Next Event */}
            <div className={cardBase}>
              <h3 className="font-semibold text-lg mb-4">Your next event</h3>
              {nextEvent ? (
                <button onClick={() => setSelectedTicket(nextEvent)} className="w-full text-left flex items-center gap-4 p-3 rounded-xl bg-white/5 hover:bg-white/10 transition group">
                  <div className="h-14 w-14 rounded-xl overflow-hidden bg-white/10 flex items-center justify-center text-lg font-semibold">
                    {nextEvent.event.imageData ? <img src={nextEvent.event.imageData} alt={nextEvent.event.eventName} className="object-cover h-full w-full" /> : nextEvent.event.eventName.charAt(0)}
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold group-hover:text-accent text-sm md:text-base">{nextEvent.event.eventName}</p>
                    <p className="text-xs text-gray-300 mt-1">{formatDate(nextEvent.event.startDate)} · {formatTime(`${nextEvent.event.startDate}T${nextEvent.event.startTime}`)}</p>
                    <p className="text-xs text-gray-400 mt-1">{nextEvent.event.location}</p>
                  </div>
                  <span className="text-white/30 group-hover:text-accent">›</span>
                </button>
              ) : (
                <div className="text-sm text-gray-400">No upcoming events. <button className="underline text-accent" onClick={() => navigate('/explore')}>Browse events</button></div>
              )}
            </div>
          </div>
        </div>
      </main>

      {selectedTicket && <TicketModal ticket={selectedTicket} event={selectedTicket.event} onClose={() => setSelectedTicket(null)} />}

      {editOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-md bg-[#2a0a4a] border border-white/10 rounded-2xl p-6 relative text-white">
            <button onClick={closeEdit} disabled={saving} className="absolute top-3 right-3 text-white/60 hover:text-white">✕</button>
            <h2 className="text-xl font-semibold mb-4 text-white">Edit Profile</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-xs uppercase tracking-wide text-primary-accent mb-1">Username</label>
                <input value={editValues.username} onChange={onChange('username')} className="w-full bg-white/5 border border-white/20 rounded-lg px-3 py-2 text-sm text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-accent" />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-wide text-primary-accent mb-1">Email</label>
                <input value={editValues.email} onChange={onChange('email')} type="email" className="w-full bg-white/5 border border-white/20 rounded-lg px-3 py-2 text-sm text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-accent" />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-wide text-primary-accent mb-1">Phone</label>
                <input value={editValues.phone} onChange={onChange('phone')} className="w-full bg-white/5 border border-white/20 rounded-lg px-3 py-2 text-sm text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-accent" />
              </div>
              {saveError && <p className="text-xs text-red-400">{saveError}</p>}
              <div className="flex justify-end gap-3 pt-2">
                <button onClick={closeEdit} disabled={saving} className="px-4 py-2 text-sm rounded-lg bg-white/10 hover:bg-white/15">Cancel</button>
                <button onClick={onSave} disabled={saving} className="px-4 py-2 text-sm font-semibold rounded-lg bg-accent hover:bg-[#900433] disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2">
                  {saving && <span className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
                  Save
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {passwordOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-md bg-[#2a0a4a] border border-white/10 rounded-2xl p-6 relative text-white">
            <button onClick={() => setPasswordOpen(false)} disabled={pwSaving} className="absolute top-3 right-3 text-white/60 hover:text-white">✕</button>
            <h2 className="text-xl font-semibold mb-5">Change Password</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-xs uppercase tracking-wide text-primary-accent mb-1">Current Password</label>
                <input type="password" value={pwValues.currentPassword} onChange={e => setPwValues(v => ({ ...v, currentPassword: e.target.value }))} className="w-full bg-white/5 border border-white/20 rounded-lg px-3 py-2 text-sm text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-accent" />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-wide text-primary-accent mb-1">New Password</label>
                <input type="password" value={pwValues.newPassword} onChange={e => setPwValues(v => ({ ...v, newPassword: e.target.value }))} className="w-full bg-white/5 border border-white/20 rounded-lg px-3 py-2 text-sm text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-accent" />
                <p className="mt-1 text-[10px] text-white/50">8+ chars with upper, lower, number & special character</p>
              </div>
              <div>
                <label className="block text-xs uppercase tracking-wide text-primary-accent mb-1">Confirm New Password</label>
                <input type="password" value={pwValues.confirmPassword} onChange={e => setPwValues(v => ({ ...v, confirmPassword: e.target.value }))} className="w-full bg-white/5 border border-white/20 rounded-lg px-3 py-2 text-sm text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-accent" />
              </div>
              {pwError && <p className="text-xs text-red-400">{pwError}</p>}
              <div className="flex justify-end gap-3 pt-2">
                <button onClick={() => setPasswordOpen(false)} disabled={pwSaving} className="px-4 py-2 text-sm rounded-lg bg-white/10 hover:bg-white/15">Cancel</button>
                <button onClick={handlePasswordSave} disabled={pwSaving} className="px-4 py-2 text-sm font-semibold rounded-lg bg-accent hover:bg-[#900433] disabled:opacity-50 flex items-center gap-2">
                  {pwSaving && <span className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
                  Save
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {notifOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-lg bg-[#2a0a4a] border border-white/10 rounded-2xl p-6 relative text-white">
            <button onClick={()=> setNotifOpen(false)} className="absolute top-3 right-3 text-white/60 hover:text-white">✕</button>
            <h2 className="text-xl font-semibold mb-4">Notification Preferences</h2>
            <div className="space-y-6 text-sm">
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wide text-primary-accent mb-2">Critical Alerts</h3>
                <p className="text-white/60 text-xs leading-relaxed">These are required for your bookings and account security and cannot be disabled.</p>
                <ul className="mt-3 space-y-2 text-white/80">
                  <li className="flex items-start gap-2"><span className="h-1.5 w-1.5 rounded-full bg-accent mt-1"/> Booking confirmations & e‑tickets</li>
                  <li className="flex items-start gap-2"><span className="h-1.5 w-1.5 rounded-full bg-accent mt-1"/> Event cancellations or major changes</li>
                  <li className="flex items-start gap-2"><span className="h-1.5 w-1.5 rounded-full bg-accent mt-1"/> Password resets & security alerts</li>
                </ul>
              </div>
              <div className="border-t border-white/10 pt-6">
                <h3 className="text-xs font-semibold uppercase tracking-wide text-primary-accent mb-3">Event Reminders & Updates</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="font-medium">Event Reminder</p>
                      <p className="text-xs text-white/50">Send me a reminder 24 hours before my event.</p>
                    </div>
                    <button onClick={()=> setNotifPrefs(p=>({...p, reminders:!p.reminders}))} className={`relative inline-flex h-6 w-11 items-center rounded-full transition ${notifPrefs.reminders? 'bg-accent':'bg-white/20'}`}><span className={`inline-block h-5 w-5 transform rounded-full bg-white transition ${notifPrefs.reminders? 'translate-x-5':'translate-x-1'}`}></span></button>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="font-medium">Request for Feedback</p>
                      <p className="text-xs text-white/50">Ask me for feedback after an event has ended.</p>
                    </div>
                    <button onClick={()=> setNotifPrefs(p=>({...p, feedback:!p.feedback}))} className={`relative inline-flex h-6 w-11 items-center rounded-full transition ${notifPrefs.feedback? 'bg-accent':'bg-white/20'}`}><span className={`inline-block h-5 w-5 transform rounded-full bg-white transition ${notifPrefs.feedback? 'translate-x-5':'translate-x-1'}`}></span></button>
                  </div>
                </div>
              </div>
              <div className="border-t border-white/10 pt-6">
                <h3 className="text-xs font-semibold uppercase tracking-wide text-primary-accent mb-3">Recommendations & Promotions</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="font-medium">Special Offers</p>
                      <p className="text-xs text-white/50">Notify me about exclusive discounts and special offers.</p>
                    </div>
                    <button onClick={()=> setNotifPrefs(p=>({...p, offers:!p.offers}))} className={`relative inline-flex h-6 w-11 items-center rounded-full transition ${notifPrefs.offers? 'bg-accent':'bg-white/20'}`}><span className={`inline-block h-5 w-5 transform rounded-full bg-white transition ${notifPrefs.offers? 'translate-x-5':'translate-x-1'}`}></span></button>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="font-medium">New Event Recommendations</p>
                      <p className="text-xs text-white/50">Send me recommendations for new events I might like.</p>
                    </div>
                    <button onClick={()=> setNotifPrefs(p=>({...p, recommendations:!p.recommendations}))} className={`relative inline-flex h-6 w-11 items-center rounded-full transition ${notifPrefs.recommendations? 'bg-accent':'bg-white/20'}`}><span className={`inline-block h-5 w-5 transform rounded-full bg-white transition ${notifPrefs.recommendations? 'translate-x-5':'translate-x-1'}`}></span></button>
                  </div>
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-4">
                <button onClick={()=> { setNotifPrefs(defaultPrefs); setNotifOpen(false); }} className="px-4 py-2 text-sm rounded-lg bg-white/10 hover:bg-white/15">Cancel</button>
                <button onClick={saveNotifications} className="px-4 py-2 text-sm font-semibold rounded-lg bg-accent hover:bg-[#900433]">Save Preferences</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {paymentOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-3xl bg-[#2a0a4a] text-white border border-white/10 rounded-2xl shadow-xl relative flex flex-col">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 px-6 pt-6 pb-4 border-b border-white/10">
              <div>
                <h2 className="text-xl font-semibold">Payment Methods</h2>
                <p className="text-[11px] text-white/60 mt-1">Manage and select your saved payment options.</p>
              </div>
              <div className="flex items-center gap-3">
                <button onClick={()=> setShowAdd(s=>!s)} className="px-4 py-2 text-xs font-semibold rounded-md bg-accent hover:bg-[#900433] transition">{showAdd? 'Hide Form':'Add New'}</button>
                <button onClick={()=> { setPaymentOpen(false); setShowAdd(false); }} className="h-8 w-8 flex items-center justify-center rounded-md bg-white/10 hover:bg-white/15 text-white/70 hover:text-white">✕</button>
              </div>
            </div>

            {showAdd && (
              <div className="px-6 pt-4 pb-5 border-b border-white/10">
                <div className="flex flex-wrap items-center justify-center gap-4 mb-4">
                  <div className="flex rounded-md overflow-hidden border border-white/15">
                    <button onClick={()=> setPmForm(f=>({...f, type:'card'}))} className={`px-5 py-2 text-xs font-medium transition ${pmForm.type==='card' ? 'bg-accent':'bg-white/10 hover:bg-white/15 text-white/80'}`}>Card</button>
                    <button onClick={()=> setPmForm(f=>({...f, type:'upi'}))} className={`px-5 py-2 text-xs font-medium transition ${pmForm.type==='upi' ? 'bg-accent':'bg-white/10 hover:bg-white/15 text-white/80'}`}>UPI</button>
                  </div>
                  <label className="flex items-center gap-2 text-[11px] cursor-pointer select-none">
                    <input type="checkbox" checked={pmForm.setDefault} onChange={e=> setPmForm(f=>({...f, setDefault:e.target.checked}))} className="h-4 w-4 rounded border-white/30 bg-white/10 accent-accent" />
                    <span className="text-white/70">Set default</span>
                  </label>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  {pmForm.type==='card' ? (
                    <>
                      <div className="sm:col-span-2">
                        <input value={pmForm.cardNumber} onChange={e=> setPmForm(f=>({...f, cardNumber:e.target.value}))} placeholder="Card Number" className="w-full bg-black/30 border border-white/15 rounded-lg px-3 py-2 text-xs placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-accent" />
                      </div>
                      <input value={pmForm.name} onChange={e=> setPmForm(f=>({...f, name:e.target.value}))} placeholder="Name on Card" className="w-full bg-black/30 border border-white/15 rounded-lg px-3 py-2 text-xs placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-accent" />
                      <input value={pmForm.bank} onChange={e=> setPmForm(f=>({...f, bank:e.target.value}))} placeholder="Bank" className="w-full bg-black/30 border border-white/15 rounded-lg px-3 py-2 text-xs placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-accent" />
                      <div>
                        <input value={pmForm.expiry} onChange={e=> { let v=e.target.value.replace(/[^\d]/g,''); if(v.length>4) v=v.slice(0,4); if(v.length>2) v=v.slice(0,2)+'/'+v.slice(2); setPmForm(f=>({...f, expiry:v})); }} placeholder="MM/YY" className="w-full bg-black/30 border border-white/15 rounded-lg px-3 py-2 text-xs placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-accent" />
                      </div>
                    </>
                  ) : (
                    <div className="sm:col-span-2">
                      <input value={pmForm.upiId} onChange={e=> setPmForm(f=>({...f, upiId:e.target.value}))} placeholder="UPI ID (name@bank)" className="w-full bg-black/30 border border-white/15 rounded-lg px-3 py-2 text-xs placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-accent" />
                    </div>
                  )}
                </div>
                {pmError && <p className="text-[11px] text-red-400 mt-2">{pmError}</p>}
                <div className="flex items-center justify-between mt-4">
                  <p className="text-[10px] text-white/45">Details are tokenized via provider (demo placeholder).</p>
                  <button onClick={addPaymentMethod} disabled={pmSaving} className="px-5 py-2 text-xs font-semibold rounded-md bg-accent hover:bg-[#900433] disabled:opacity-50 flex items-center gap-2">{pmSaving && <span className="h-3 w-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />}Save Method</button>
                </div>
              </div>
            )}

            <div className="px-6 py-6">
              {paymentMethods.length === 0 ? (
                <div className="p-6 border border-white/10 rounded-xl bg-white/5 text-center">
                  <p className="text-sm text-white/70 mb-3">No payment methods saved.</p>
                  {!showAdd && <button onClick={()=> setShowAdd(true)} className="px-5 py-2 text-xs font-semibold rounded-md bg-accent hover:bg-[#900433]">Add Method</button>}
                </div>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2">
                  {paymentMethods.map(m => (
                    <div key={m.id} className="border border-white/10 rounded-xl bg-white/5 p-3 flex flex-col gap-2">
                      <div className="flex items-center gap-2">
                        <div className="h-8 w-12 flex items-center justify-center rounded-md bg-white/10 overflow-hidden">
                          <img src={brandIcon(m)} alt={m.brand || 'Brand'} className="h-5 object-contain" />
                        </div>
                        <div className="flex-1 min-w-0">
                          {m.type==='card' ? (
                            <p className="text-[13px] font-medium truncate flex items-center gap-1">{m.brand}{m.bank && <span className="text-white/50 font-normal">· {m.bank}</span>} {m.default && <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-accent/20 text-accent border border-accent/30 uppercase tracking-wide">Default</span>}</p>
                          ) : (
                            <p className="text-[13px] font-medium flex items-center gap-1">UPI {m.default && <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-accent/20 text-accent border border-accent/30 uppercase tracking-wide">Default</span>}</p>
                          )}
                          <p className="text-[10px] text-white/55 mt-0.5">
                            {m.type==='card' ? `•••• ${m.last4} · Exp ${m.expiry}` : m.upiId}
                          </p>
                        </div>
                      </div>
                      <div className="flex justify-end gap-2 pt-1">
                        {!m.default && <button onClick={()=> setAsDefault(m.id)} className="px-2 py-1 text-[10px] rounded-md bg-white/10 hover:bg-white/15">Default</button>}
                        <button onClick={()=> requestRemove(m)} className="px-2 py-1 text-[10px] rounded-md bg-red-500/20 text-red-300 hover:bg-red-500/30">Remove</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="px-6 py-4 border-t border-white/10 flex justify-end gap-3">
              {!showAdd && <button onClick={()=> setShowAdd(true)} className="px-4 py-2 text-xs font-medium rounded-md bg-white/10 hover:bg-white/15">Add</button>}
              <button onClick={()=> { setPaymentOpen(false); setShowAdd(false); }} className="px-4 py-2 text-xs font-medium rounded-md bg-accent hover:bg-[#900433]">Done</button>
            </div>
          </div>
        </div>
      )}
      {confirmRemove && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-sm bg-[#2a0a4a] border border-white/10 rounded-xl p-6 text-white relative">
            <h3 className="text-lg font-semibold mb-3">Remove Payment Method</h3>
            <p className="text-sm text-white/70 mb-6">Are you sure you want to remove this {confirmRemove.type==='card' ? `${confirmRemove.brand} card ending in ${confirmRemove.last4}` : `UPI ID ${confirmRemove.upiId}`}?</p>
            <div className="flex justify-end gap-3">
              <button onClick={()=> setConfirmRemove(null)} className="px-3 py-1.5 text-xs rounded-md bg-white/10 hover:bg-white/15">Cancel</button>
              <button onClick={deletePaymentMethod} className="px-3 py-1.5 text-xs rounded-md bg-red-500/20 text-red-300 hover:bg-red-500/30">Remove</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ProfilePage;