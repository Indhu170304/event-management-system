import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import Avatar from './Avatar';
import TicketModal from '../PaymentProcess/TicketModal';
import NavBar from '../EventExplore/NavBar';
import { formatDate, formatTime } from '../../utils/formatters';
import { useNavigate } from 'react-router-dom';
import {api} from '../../utils/api'
import ConfirmCancelModal from '../PaymentProcess/ConfirmCancelModal';
import CountdownTimer from './CountdownTimer';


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
  const [ticketToCancel, setTicketToCancel] = useState(null);
  const [cancellingTicketId, setCancellingTicketId] = useState(null);
  const [cancelError, setCancelError] = useState('');
  const { currentUser, logout, updateUser, changePassword } = useAuth();
  const navigate = useNavigate();

  const [paymentMethods, setPaymentMethods] = useState([]);
  const [pmForm, setPmForm] = useState({ type: 'card', cardNumber: '', name: '', expiry: '', bank: '' });
  const [pmError, setPmError] = useState(null);
  const [pmSaving, setPmSaving] = useState(false);
  const [showAdd, setShowAdd] = useState(false);

  useEffect(() => {
    if (!currentUser?.id) { setLoading(false); return; }
    const fetchData = async () => {
      setLoading(true);
      try {
        const response = await api.get(`/users/${currentUser.id}/tickets`);
        const userTickets = Array.isArray(response.data) ? response.data : [];
        const now = new Date();
        const upcoming = new Map();
        const past = new Map();
        userTickets.forEach(ticket => {
          if (ticket.status !== 'Confirmed' || !ticket.event || ticket.event.status === 'CANCELLED') {
            return;
          }
          const eventDate = new Date(`${ticket.event.startDate}T${ticket.event.startTime}`);
          if (eventDate >= now) {
            if(!upcoming.has(ticket.event.id)){
            upcoming.set(ticket.event.id, ticket);
            }
          } else {
            if(!past.has(ticket.event.id)){
            past.set(ticket.event.id, ticket);
            }
          }
        });
        setUpcomingTickets(Array.from(upcoming.values()));
        setPastTickets(Array.from(past.values()));

      } catch (error) {
        console.error('Failed to fetch profile data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [currentUser?.id]);

  const handleInitialCancel = (ticket) => {
    setSelectedTicket(null); 
    setTicketToCancel(ticket); 
  };

  const handleConfirmCancel = async () => {
    if (!ticketToCancel) return;
    setCancellingTicketId(ticketToCancel.id);
    setCancelError('');
    try {
      // Call the same backend endpoint
      await api.patch(`/users/${currentUser.id}/tickets/${ticketToCancel.id}/cancel`);
      
      // Update the UI instantly
      setUpcomingTickets(prev => prev.filter(t => t.id !== ticketToCancel.id));
      // Optionally, you could add a 'cancelledTickets' list here too
      
      setTicketToCancel(null); // Close the confirmation modal
    } catch (error) {
      console.error("Cancellation error:", error);
      setCancelError('Failed to cancel ticket. Please try again.');
    } finally {
      setCancellingTicketId(null);
    }
  };
  // --- Payment Method Fetching Logic ---
  const fetchPaymentMethods = useCallback(async () => {
    if (!currentUser?.id) return;
    try {
      const response = await api.get(`/paymentMethods?userId=${currentUser.id}`);
      setPaymentMethods(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error("Failed to fetch payment methods:", error);
      setPmError("Could not load your payment methods.");
    }
  }, [currentUser?.id]);
  
  useEffect(() => {
    if (paymentOpen) {
      fetchPaymentMethods();
    }
  }, [paymentOpen, fetchPaymentMethods]);

  // --- Profile Edit Functions ---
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
        const { data: existing } = await api.get(`/users`, { params: { email } });
        if (Array.isArray(existing) && existing.length > 0 && existing[0].id !== currentUser.id) {
          setSaveError('Email already in use'); setSaving(false); return; }
      }
      const { success, message } = await updateUser(editValues);
      if (!success) { setSaveError(message || 'Failed to save changes.'); } else { closeEdit(); }
    } catch { setSaveError('Failed to save changes. Please try again.'); } finally { setSaving(false); }
  };

  // --- Password Change Functions ---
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

  // --- Payment Method Functions ---
  const openPayment = () => { 
    setPmForm({ type:'card', cardNumber:'', name:'', expiry:'', bank:'', setDefault: paymentMethods.length === 0 }); 
    setPmError(null); 
    setPaymentOpen(true); 
  };
  
  const detectBrand = (num) => { if(/^4/.test(num)) return 'Visa'; if(/^5[1-5]/.test(num)) return 'MasterCard'; if(/^6/.test(num)) return 'RuPay'; return 'Card'; };
  
  const addPaymentMethod = async () => {
    console.log("Starting addPaymentMethod...");
    setPmError(null);
    
    // --- 1. Validation ---
    const digits = pmForm.cardNumber.replace(/\s|-/g,'');
    if (!/^\d{13,19}$/.test(digits)) { setPmError('Enter a valid card number (13-19 digits)'); console.log("Validation failed: Card number"); return; }
    if (!pmForm.name.trim()) { setPmError('Card holder name required'); console.log("Validation failed: Name"); return; }
    if (!pmForm.bank.trim()) { setPmError('Bank name required'); console.log("Validation failed: Bank"); return; }
    if (!/^\d{2}\/\d{2}$/.test(pmForm.expiry)) { setPmError('Expiry must be MM/YY'); console.log("Validation failed: Expiry"); return; }
    console.log("Validation passed.");

    setPmSaving(true);
    try {
      // If setting new card as default, unset the current default first
      if (pmForm.setDefault) {
        const currentDefault = paymentMethods.find(m => m.default);
        if (currentDefault) {
          await api.patch(`/paymentMethods/${currentDefault.id}`, { default: false });
        }
      }

      // --- 2. Create the data object ---
      const brand = detectBrand(digits);
      
      const newMethod = {
        userId: currentUser.id,
        type: 'card', brand, bank: pmForm.bank.trim(), account: digits, 
        expiry: pmForm.expiry, name: pmForm.name.trim(), 
        
      };


      await api.post(`/paymentMethods`, newMethod);


      setPmForm({ type: 'card', cardNumber: '', name: '', expiry: '', bank: ''});
      setShowAdd(false);
      await fetchPaymentMethods();
    } catch (error) {
      console.error("ERROR while saving payment method:", error);
      setPmError("Could not save the new payment method. Check console for details.");
    } finally {
      setPmSaving(false);
    }
  };

  const setAsDefault = async (id) => {
    setPmSaving(true);
    try {
      const currentDefault = paymentMethods.find(m => m.default);
      const operations = [];
      if (currentDefault) {
        operations.push(api.patch(`/paymentMethods/${currentDefault.id}`, { default: false }));
      }
      operations.push(api.patch(`/paymentMethods/${id}`, { default: true }));
      await Promise.all(operations);
      await fetchPaymentMethods();
    } catch (error) {
        console.error("Failed to set default payment method:", error);
        setPmError("Could not update the default method.");
    } finally {
        setPmSaving(false);
    }
  };

  const requestRemove = (m) => setConfirmRemove(m);
  
  const deletePaymentMethod = async () => { 
    if (!confirmRemove) return; 
    setPmSaving(true);
    try {
      await api.delete(`/paymentMethods/${confirmRemove.id}`, {
        params: { userId: currentUser.id }
      });
      const wasDefault = confirmRemove.default;
      setConfirmRemove(null);
      const { data: remainingMethods } = await api.get(`/paymentMethods?userId=${currentUser.id}`);
      if (wasDefault && remainingMethods.length > 0) {
        const newDefault = remainingMethods[0];
        await api.patch(`/paymentMethods/${newDefault.id}`, { default: true });
        await fetchPaymentMethods(); 
      } else {
        setPaymentMethods(remainingMethods);
      }
    } catch (error) {
        console.error("Failed to delete payment method:", error);
        setPmError("Could not remove the payment method.");
    } finally {
        setPmSaving(false);
    }
  };
  
  const brandIcon = (m) => {
    const placeholderUrl = "https://placehold.co/48x32/ffffff/000000?text=";
    if(m.type==='upi') return `${placeholderUrl}UPI`;
    const b = m.brand?.toLowerCase();
    if(b?.includes('visa')) return `${placeholderUrl}Visa`;
    if(b?.includes('master')) return `${placeholderUrl}MC`;
    if(b?.includes('rupay')) return `${placeholderUrl}RuPay`;
    return `${placeholderUrl}Card`;
  };

  if (loading) return <div className="pt-28 text-center text-white">Loading Profile...</div>;
  if (!currentUser) return <div className="pt-28 text-center text-white">Please log in to view your profile.</div>;

  const attendedCount = pastTickets.length;
  const nextEvent = upcomingTickets.sort((a, b) => new Date(`${a.event.endDate}T${a.event.endTime}`) - new Date(`${b.event.endDate}T${b.event.endTime}`))[0];

  const primaryBtn = 'px-4 py-2 rounded-lg text-sm font-semibold bg-accent hover:bg-[#900433] transition';
  const secondaryBtn = 'px-4 py-2 rounded-lg text-sm font-semibold bg-primary hover:bg-[#4f25b0] transition';
  const cardBase = 'bg-white/5 border border-white/10 rounded-2xl p-6 relative overflow-hidden';

  return (
    <>
      <div className="absolute top-0 left-0 w-full z-20"><NavBar /></div>
      <main className="max-w-6xl mx-auto pt-28 pb-16 px-4 text-white">
        <h1 className="text-3xl font-bold mb-10">My Account</h1>
        <div className="grid md:grid-cols-2 gap-8">
  
          <div className="flex flex-col gap-8">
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
            <div className={cardBase}>
              <h3 className="font-semibold text-lg mb-4">Account Settings</h3>
              <ul className="divide-y divide-white/10">
                <li className="py-3 flex items-center justify-between cursor-pointer hover:text-accent group" onClick={openPassword}><span className="text-sm">Change Password</span><span className="text-white/30 group-hover:text-accent">›</span></li>
                <li className="py-3 flex items-center justify-between cursor-pointer hover:text-accent group" onClick={openPayment}><span className="text-sm">Payment Methods</span><span className="text-white/30 group-hover:text-accent">›</span></li>
              </ul>
            </div>
          </div>
          {/* RIGHT COLUMN */}
          <div className="flex flex-col gap-8">
            <div className={cardBase}>
              <h3 className="font-semibold text-lg mb-4">Quick Access</h3>
              <p className="text-sm text-gray-300 mb-5">You have {upcomingTickets.length} upcoming event{upcomingTickets.length !== 1 && 's'} and {attendedCount} past event{attendedCount !== 1 && 's'}.</p>
              <button onClick={() => navigate('/tickets')} className="w-full py-3 rounded-lg bg-accent text-white font-semibold text-sm hover:bg-[#900433] transition">View All My Tickets</button>
            </div>
            <div className={cardBase}>
              <h3 className="font-semibold text-lg mb-4">Your next event</h3>
              {nextEvent ? (
                <>
                <CountdownTimer 
                    targetDate={`${nextEvent.event.startDate}T${nextEvent.event.startTime}`} 
                  />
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
                </>
              ) : (
                <div className="text-sm text-gray-400">No upcoming events. <button className="underline text-accent" onClick={() => navigate('/explore')}>Browse events</button></div>
              )}
            </div>
          </div>
        </div>
      </main>

      {selectedTicket && <TicketModal ticket={selectedTicket} event={selectedTicket.event} onClose={() => setSelectedTicket(null)} isPast={new Date(selectedTicket.event.startDate) < new Date()}/>}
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
      {paymentOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-3xl bg-[#2a0a4a] text-white border border-white/10 rounded-2xl shadow-xl relative flex flex-col">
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
                    <button className={`px-5 py-2 text-xs font-medium transition bg-accent`}>Card</button>
                  </div>
                  <label className="flex items-center gap-2 text-[11px] cursor-pointer select-none">
                    {/* <input type="checkbox" checked={pmForm.setDefault} onChange={e=> setPmForm(f=>({...f, setDefault:e.target.checked}))} className="h-4 w-4 rounded border-white/30 bg-white/10 accent-accent" /> */}
                    <span className="text-white/70">Set default</span>
                  </label>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <input value={pmForm.cardNumber} onChange={e=> setPmForm(f=>({...f, cardNumber:e.target.value}))} placeholder="Card Number" className="w-full bg-black/30 border border-white/15 rounded-lg px-3 py-2 text-xs placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-accent" />
                  </div>
                  <input value={pmForm.name} onChange={e=> setPmForm(f=>({...f, name:e.target.value}))} placeholder="Name on Card" className="w-full bg-black/30 border border-white/15 rounded-lg px-3 py-2 text-xs placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-accent" />
                  <input value={pmForm.bank} onChange={e=> setPmForm(f=>({...f, bank:e.target.value}))} placeholder="Bank" className="w-full bg-black/30 border border-white/15 rounded-lg px-3 py-2 text-xs placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-accent" />
                  <div>
                    <input value={pmForm.expiry} onChange={e=> { let v=e.target.value.replace(/[^\d]/g,''); if(v.length>4) v=v.slice(0,4); if(v.length>2) v=v.slice(0,2)+'/'+v.slice(2); setPmForm(f=>({...f, expiry:v})); }} placeholder="MM/YY" className="w-full bg-black/30 border border-white/15 rounded-lg px-3 py-2 text-xs placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-accent" />
                  </div>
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
                            {m.type==='card' ? `•••• ${m.account.slice(-4)} · Exp ${m.expiry}` : m.upiId}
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
            <p className="text-sm text-white/70 mb-6">Are you sure you want to remove this {confirmRemove.type === 'card' ? `${confirmRemove.brand} card ending in ${confirmRemove.account.slice(-4)}` : `UPI ID ${confirmRemove.upiId}`}?</p>
            <div className="flex justify-end gap-3">
              <button onClick={()=> setConfirmRemove(null)} className="px-3 py-1.5 text-xs rounded-md bg-white/10 hover:bg-white/15">Cancel</button>
              <button onClick={deletePaymentMethod} className="px-3 py-1.5 text-xs rounded-md bg-red-500/20 text-red-300 hover:bg-red-500/30">Remove</button>
            </div>
          </div>
        </div>
      )}
      {selectedTicket && (
        <TicketModal
          ticket={selectedTicket}
          event={selectedTicket.event}
          onClose={() => setSelectedTicket(null)}
          onInitialCancel={handleInitialCancel}
          isPast={new Date(selectedTicket.event.startDate) < new Date()}
        />
      )}
      <ConfirmCancelModal
        open={!!ticketToCancel}
        onClose={() => setTicketToCancel(null)}
        onConfirm={handleConfirmCancel}
        title="Confirm Cancellation"
        message={`Are you sure you want to cancel your ticket for "${ticketToCancel?.event.eventName}"?`}
        error={cancelError}
        isLoading={!!cancellingTicketId}
      />
    </>
  );
};

export default ProfilePage;