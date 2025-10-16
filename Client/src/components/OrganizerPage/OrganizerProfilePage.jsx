import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import Avatar from '../ProfilePage/Avatar';
import { useNavigate } from 'react-router-dom';
import OrgNav from './OrgNav'; 
import { api } from '../../utils/api';

const API_URL = 'http://localhost:8888';

const formatCurrency = (amount) => `₹${amount.toLocaleString('en-IN')}`;
 
const OrganizationProfilePage = () => {
 
  const { currentUser, updateUser, changePassword, logout } = useAuth();
  const navigate = useNavigate();
 
  const [stats, setStats] = useState({ revenue: 0, ticketsSold: 0, eventCount: 0 });
  const [nextEvent, setNextEvent] = useState(null);
 
  const [isEditModalOpen, setEditModalOpen] = useState(false);
  const [isPasswordModalOpen, setPasswordModalOpen] = useState(false);
  const [isNotificationModalOpen, setNotificationModalOpen] = useState(false);
 

  const [profileForm, setProfileForm] = useState({ username: '', email: '', phone: '' });
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [passwordError, setPasswordError] = useState('');


  const [paymentMethods, setPaymentMethods] = useState([]);
  const [pmForm, setPmForm] = useState({ type: 'card', cardNumber: '', name: '', expiry: '', bank: '' });
  const [pmError, setPmError] = useState(null);
  const [pmSaving, setPmSaving] = useState(false);
  const [showAdd, setShowAdd] = useState(false);
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [confirmRemove, setConfirmRemove] = useState(null);

 
  const [notificationPrefs, setNotificationPrefs] = useState({
    weeklySummary: true,
    newBookings: false,
    promotional: true
  });
 
    useEffect(() => {
        if (currentUser) {
            const fetchOrganizerData = async () => {
                try {

                    const response = await api.get(`/events?organizerId=${currentUser.id}`);
                    const organizerEvents = Array.isArray(response.data) ? response.data : [];

                    const activeEvents = organizerEvents.filter(event => event.status !== 'CANCELLED');
                    
                    const totalRevenue = activeEvents.reduce((sum, event) => sum + (event.ticketsSold || 0) * (event.ticketPrice || 0), 0);
                    const totalTicketsSold = activeEvents.reduce((sum, event) => sum + (event.ticketsSold || 0), 0);
                    
                    setStats({ revenue: totalRevenue, ticketsSold: totalTicketsSold, eventCount: activeEvents.length });
                    
                    const upcomingEvents = activeEvents
                        .filter(e => new Date(`${e.startDate}T${e.startTime}`) >= new Date())
                        .sort((a,b) => new Date(`${a.startDate}T${a.startTime}`) - new Date(`${b.startDate}T${b.startTime}`));
                    
                    if (upcomingEvents.length > 0) setNextEvent(upcomingEvents[0]);
                } catch (error) {
                    console.error("Failed to fetch organizer events", error);
                }
            };
            fetchOrganizerData();

            setNotificationPrefs({
                weeklySummary: currentUser.weeklySummary || false,
                newBookings: currentUser.newBookings || false,
                promotional: currentUser.promotional || false,
            });
        }
    }, [currentUser]);


  const fetchPaymentMethods = useCallback(async () => {
    if (!currentUser?.id) return;
    try {
      const response = await axios.get(`${API_URL}/paymentMethods?userId=${currentUser.id}`);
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
          await axios.patch(`${API_URL}/paymentMethods/${currentDefault.id}`, { default: false });
        }
      }

      // --- 2. Create the data object ---
      const brand = detectBrand(digits);
      
      const newMethod = {
        userId: currentUser.id,
        type: 'card', brand, bank: pmForm.bank.trim(), account: digits, 
        expiry: pmForm.expiry, name: pmForm.name.trim(), 
        
      };
      
      console.log("Attempting to save this object:", newMethod);


      await axios.post(`${API_URL}/paymentMethods`, newMethod);
      
      console.log("Save successful!");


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
        operations.push(axios.patch(`${API_URL}/paymentMethods/${currentDefault.id}`, { default: false }));
      }
      operations.push(axios.patch(`${API_URL}/paymentMethods/${id}`, { default: true }));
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
      await axios.delete(`${API_URL}/paymentMethods/${confirmRemove.id}`);
      const wasDefault = confirmRemove.default;
      setConfirmRemove(null);
      const { data: remainingMethods } = await axios.get(`${API_URL}/paymentMethods?userId=${currentUser.id}`);
      if (wasDefault && remainingMethods.length > 0) {
        const newDefault = remainingMethods[0];
        await axios.patch(`${API_URL}/paymentMethods/${newDefault.id}`, { default: true });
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
 
  const handleLogout = () => {
    logout();
    navigate('/');
  };
 
  const openEditModal = () => {
    setProfileForm({
        username: currentUser.username || '',
        email: currentUser.email || '',
        phone: currentUser.phone || ''
    });
    setEditModalOpen(true);
  }
 
  const openPasswordModal = () => {
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setPasswordError('');
      setPasswordModalOpen(true);
  }
 
    const handleProfileSave = async () => {
        const { success } = await updateUser(profileForm);
        if (success) {
            setEditModalOpen(false);
        } else {
            console.error("Failed to save profile"); 
        }
    };
 
    const handlePasswordSave = async () => {
        setPasswordError('');
        
        const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+={}[\]|:;"'<,>.?/~`]).{8,}$/;
        if (!passwordRegex.test(passwordForm.newPassword)) {
            setPasswordError('Password must be 8+ characters and include uppercase, lowercase, a number, and a symbol.');
            return;
        }
        if (passwordForm.newPassword !== passwordForm.confirmPassword) {
            setPasswordError('New passwords do not match.');
            return;
        }
        const { success, message } = await changePassword(passwordForm); 
        if (success) {
            setPasswordModalOpen(false);
        } else {
            setPasswordError(message || 'An error occurred.');
        }
    };
 
  const toggleNotificationPref = (pref) => {
    setNotificationPrefs(prev => ({ ...prev, [pref]: !prev[pref] }));
  };
 
  const handleNotificationSave = async () => {
     try {
      const response = await axios.patch(`http://localhost:8888/users/${currentUser.id}`, { notificationPrefs });
      updateUser(response.data); 
      setNotificationModalOpen(false);
    } catch (error) {
      console.error("Failed to save notification preferences:", error);
    }
  }
 
  const formatDate = (dateString) => new Date(dateString).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
 
  if (!currentUser) {
    return <div className="text-center pt-40">Loading or not logged in...</div>;
  }
 
  return (
    <>
      <div className="absolute top-0 left-0 w-full z-20">
        <OrgNav />
      </div>
 
      <main className="max-w-6xl mx-auto pt-28 pb-16 px-4 text-white">
        <h1 className="text-3xl font-bold mb-10">My Organizer Account</h1>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1 flex flex-col gap-8">
            <div className="bg-white/5 border border-white/10 rounded-2xl p-6 relative overflow-hidden flex flex-col items-center text-center">
              <Avatar name={currentUser.username} size="large" />
              <h2 className="text-2xl font-bold leading-tight mt-4">{currentUser.username}</h2>
              <p className="text-sm text-gray-300 mt-1">{currentUser.email}</p>
              <div className="flex justify-center gap-8 mt-5 w-full">
                <div className="flex flex-col items-center"><p className="text-xl font-bold">{stats.eventCount}</p><p className="text-xs uppercase tracking-wide text-gray-400 mt-1">Events</p></div>
                <div className="flex flex-col items-center"><p className="text-xl font-bold">{stats.ticketsSold.toLocaleString('en-IN')}</p><p className="text-xs uppercase tracking-wide text-gray-400 mt-1">Sold</p></div>
              </div>
              <div className="flex gap-4 mt-6 w-full">
                <button onClick={openEditModal} className="w-1/2 px-4 py-2 rounded-lg text-sm font-semibold bg-primary hover:bg-[#4f25b0] transition">Edit Profile</button>
                <button onClick={handleLogout} className="w-1/2 px-4 py-2 rounded-lg text-sm font-semibold bg-accent hover:bg-[#900433] transition">Logout</button>
              </div>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-2xl p-6 relative overflow-hidden">
              <h3 className="font-semibold text-lg mb-4">Account Settings</h3>
              <ul className="divide-y divide-white/10">
                <li onClick={openPayment} className="py-3 flex items-center justify-between cursor-pointer hover:text-accent group"><span className="text-sm">Payout Bank Details</span><span className="text-white/30 group-hover:text-accent">›</span></li>
                <li onClick={() => setNotificationModalOpen(true)} className="py-3 flex items-center justify-between cursor-pointer hover:text-accent group"><span className="text-sm">Notification Preferences</span><span className="text-white/30 group-hover:text-accent">›</span></li>
                <li onClick={openPasswordModal} className="py-3 flex items-center justify-between cursor-pointer hover:text-accent group"><span className="text-sm">Change Password</span><span className="text-white/30 group-hover:text-accent">›</span></li>
              </ul>
            </div>
          </div>
          <div className="lg:col-span-2 flex flex-col gap-8">
            <div className="bg-white/5 border border-white/10 rounded-2xl p-6 relative overflow-hidden">
              <h3 className="font-semibold text-lg mb-4">Performance Overview</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-white/5 p-4 rounded-lg ">
                  <p className="text-sm text-gray-400">Total Revenue</p>
                  <p className="text-2xl font-bold">{formatCurrency(stats.revenue)}</p>
                </div>
                {/* <div className="bg-white/5 p-4 rounded-lg">
                  <p className="text-sm text-gray-400">Next Payout (Est.)</p>
                  <p className="text-2xl font-bold">{formatCurrency(stats.revenue * 0.4)}</p>
                </div> */}
              </div>
              <button onClick={() => navigate('/organizer')} className="w-full mt-4 py-3 rounded-lg bg-accent text-white font-semibold text-sm hover:bg-[#900433] transition">View All Events</button>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-2xl p-6 relative overflow-hidden">
              <h3 className="font-semibold text-lg mb-4">Next Upcoming Event</h3>
              {nextEvent ? (
                <div className="w-full text-left flex items-center gap-4 p-3 rounded-xl bg-white/5 hover:bg-white/10 transition group">
                    <div className="h-14 w-14 rounded-xl overflow-hidden bg-white/10 flex items-center justify-center text-lg font-semibold"><img src={nextEvent.imageData} alt={nextEvent.eventName} className="object-cover h-full w-full"/></div>
                    <div className="flex-1"><p className="font-semibold group-hover:text-accent text-sm md:text-base">{nextEvent.eventName}</p><p className="text-xs text-gray-300 mt-1">{formatDate(nextEvent.startDate)} · {nextEvent.startTime}</p><p className="text-xs text-gray-400 mt-1">{nextEvent.location}</p></div>
                    <span className="text-white/30 group-hover:text-accent">›</span>
                </div>
              ) : (
                <div className="text-sm text-gray-400">No upcoming events scheduled.</div>
              )}
            </div>
          </div>
        </div>
      </main>

      {isEditModalOpen && (
        <div className="modal fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-md bg-[#2a0a4a] border border-white/10 rounded-2xl p-6 relative text-white">
            <button onClick={() => setEditModalOpen(false)} className="absolute top-3 right-3 text-white/60 hover:text-white">&times;</button>
            <h2 className="text-xl font-semibold mb-4 text-white">Edit Profile</h2>
            <div className="space-y-4">
              <div><label className="block text-xs uppercase tracking-wide text-accent mb-1">Username</label><input value={profileForm.username} onChange={e => setProfileForm({...profileForm, username: e.target.value})} className="w-full bg-white/5 border border-white/20 rounded-lg px-3 py-2 text-sm text-white"/></div>
              <div><label className="block text-xs uppercase tracking-wide text-accent mb-1">Email</label><input type="email" value={profileForm.email} onChange={e => setProfileForm({...profileForm, email: e.target.value})} className="w-full bg-white/5 border border-white/20 rounded-lg px-3 py-2 text-sm text-white"/></div>
              <div><label className="block text-xs uppercase tracking-wide text-accent mb-1">Phone</label><input value={profileForm.phone} onChange={e => setProfileForm({...profileForm, phone: e.target.value})} className="w-full bg-white/5 border border-white/20 rounded-lg px-3 py-2 text-sm text-white"/></div>
              <div className="flex justify-end gap-3 pt-2">
                <button onClick={() => setEditModalOpen(false)} className="px-4 py-2 text-sm rounded-lg bg-white/10 hover:bg-white/15">Cancel</button>
                <button onClick={handleProfileSave} className="px-4 py-2 text-sm font-semibold rounded-lg bg-accent hover:bg-[#900433]">Save</button>
              </div>
            </div>
          </div>
        </div>
      )}
 
      {isPasswordModalOpen && (
        <div className="modal fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-md bg-[#2a0a4a] border border-white/10 rounded-2xl p-6 relative text-white">
            <button onClick={() => setPasswordModalOpen(false)} className="absolute top-3 right-3 text-white/60 hover:text-white">&times;</button>
            <h2 className="text-xl font-semibold mb-5">Change Password</h2>
            <div className="space-y-4">
              <div><label className="block text-xs uppercase tracking-wide text-accent mb-1">Current Password</label><input type="password" value={passwordForm.currentPassword} onChange={e => setPasswordForm({...passwordForm, currentPassword: e.target.value})} className="w-full bg-white/5 border border-white/20 rounded-lg px-3 py-2 text-sm"/></div>
              <div><label className="block text-xs uppercase tracking-wide text-accent mb-1">New Password</label><input type="password" value={passwordForm.newPassword} onChange={e => setPasswordForm({...passwordForm, newPassword: e.target.value})} className="w-full bg-white/5 border border-white/20 rounded-lg px-3 py-2 text-sm"/></div>
              <div><label className="block text-xs uppercase tracking-wide text-accent mb-1">Confirm New Password</label><input type="password" value={passwordForm.confirmPassword} onChange={e => setPasswordForm({...passwordForm, confirmPassword: e.target.value})} className="w-full bg-white/5 border border-white/20 rounded-lg px-3 py-2 text-sm"/></div>
              {passwordError && <p className="text-xs text-red-400 mt-1">{passwordError}</p>}
              <div className="flex justify-end gap-3 pt-2">
                <button onClick={() => setPasswordModalOpen(false)} className="px-4 py-2 text-sm rounded-lg bg-white/10 hover:bg-white/15">Cancel</button>
                <button onClick={handlePasswordSave} className="px-4 py-2 text-sm font-semibold rounded-lg bg-accent hover:bg-[#900433]">Save</button>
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
            <p className="text-sm text-white/70 mb-6">Are you sure you want to remove this {confirmRemove.type === 'card' ? `${confirmRemove.brand} card ending in ${confirmRemove.account}` : `UPI ID ${confirmRemove.upiId}`}?</p>
            <div className="flex justify-end gap-3">
              <button onClick={()=> setConfirmRemove(null)} className="px-3 py-1.5 text-xs rounded-md bg-white/10 hover:bg-white/15">Cancel</button>
              <button onClick={deletePaymentMethod} className="px-3 py-1.5 text-xs rounded-md bg-red-500/20 text-red-300 hover:bg-red-500/30">Remove</button>
            </div>
          </div>
        </div>
      )}     
      {isNotificationModalOpen && (
        <div className="modal fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-lg bg-[#2a0a4a] border border-white/10 rounded-2xl p-6 relative text-white">
            <button onClick={() => setNotificationModalOpen(false)} className="absolute top-3 right-3 text-white/60 hover:text-white">&times;</button>
            <h2 className="text-xl font-semibold mb-4">Notification Preferences</h2>
            <div className="space-y-6 text-sm">
                <div className="border-t border-white/10 pt-6">
                    <h3 className="text-xs font-semibold uppercase tracking-wide text-accent mb-3">Event &amp; Sales Updates</h3>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between gap-4"><div><p className="font-medium">Weekly Summary</p><p className="text-xs text-white/50">Send a weekly report of sales and performance.</p></div><button onClick={() => toggleNotificationPref('weeklySummary')} className={`relative inline-flex h-6 w-11 items-center rounded-full transition ${notificationPrefs.weeklySummary ? 'bg-accent' : 'bg-white/20'}`}><span className={`inline-block h-5 w-5 transform rounded-full bg-white transition ${notificationPrefs.weeklySummary ? 'translate-x-5' : 'translate-x-1'}`}></span></button></div>
                      <div className="flex items-center justify-between gap-4"><div><p className="font-medium">New Bookings</p><p className="text-xs text-white/50">Notify me instantly about every new ticket sold.</p></div><button onClick={() => toggleNotificationPref('newBookings')} className={`relative inline-flex h-6 w-11 items-center rounded-full transition ${notificationPrefs.newBookings ? 'bg-accent' : 'bg-white/20'}`}><span className={`inline-block h-5 w-5 transform rounded-full bg-white transition ${notificationPrefs.newBookings ? 'translate-x-5' : 'translate-x-1'}`}></span></button></div>
                    </div>
                </div>
                <div className="border-t border-white/10 pt-6">
                    <h3 className="text-xs font-semibold uppercase tracking-wide text-accent mb-3">Platform Updates &amp; Promotions</h3>
                    <div className="space-y-4">
                        <div className="flex items-center justify-between gap-4"><div><p className="font-medium">Promotional Opportunities</p><p className="text-xs text-white/50">Inform me about opportunities to feature my events.</p></div><button onClick={() => toggleNotificationPref('promotional')} className={`relative inline-flex h-6 w-11 items-center rounded-full transition ${notificationPrefs.promotional ? 'bg-accent' : 'bg-white/20'}`}><span className={`inline-block h-5 w-5 transform rounded-full bg-white transition ${notificationPrefs.promotional ? 'translate-x-5' : 'translate-x-1'}`}></span></button></div>
                    </div>
                </div>
              <div className="flex justify-end gap-3 pt-4">
                <button onClick={() => setNotificationModalOpen(false)} className="px-4 py-2 text-sm rounded-lg bg-white/10 hover:bg-white/15">Cancel</button>
                <button onClick={handleNotificationSave} className="px-4 py-2 text-sm font-semibold rounded-lg bg-accent hover:bg-[#900433]">Save Preferences</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
 
export default OrganizationProfilePage;
 