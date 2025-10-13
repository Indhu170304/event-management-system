import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import Avatar from '../ProfilePage/Avatar';
import { useNavigate } from 'react-router-dom';
import OrgNav from './OrgNav'; 
import { api } from '../../utils/api';

const formatCurrency = (amount) => `₹${amount.toLocaleString('en-IN')}`;
 
const OrganizationProfilePage = () => {
 
  const { currentUser, updateUser, changePassword, logout } = useAuth();
  const navigate = useNavigate();
 
  const [stats, setStats] = useState({ revenue: 0, ticketsSold: 0, eventCount: 0 });
  const [nextEvent, setNextEvent] = useState(null);
 
  const [isEditModalOpen, setEditModalOpen] = useState(false);
  const [isPasswordModalOpen, setPasswordModalOpen] = useState(false);
  const [isBankModalOpen, setBankModalOpen] = useState(false);
  const [isNotificationModalOpen, setNotificationModalOpen] = useState(false);
 

  const [profileForm, setProfileForm] = useState({ username: '', email: '', phone: '' });
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [passwordError, setPasswordError] = useState('');
  const [bankAccounts, setBankAccounts] = useState(currentUser?.bankAccounts || []);
  const [bankForm, setBankForm] = useState({ bankName: '', accountNumber: '', ifsc: '', expiryDate: '', setDefault: false });
  const [bankError, setBankError] = useState(null);
  const [showAddBank, setShowAddBank] = useState(false);
  const [confirmRemoveBank, setConfirmRemoveBank] = useState(null); // For the confirmation modal

 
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
                    
                    const totalRevenue = organizerEvents.reduce((sum, event) => sum + (event.ticketsSold || 0) * (event.ticketPrice || 0), 0);
                    const totalTicketsSold = organizerEvents.reduce((sum, event) => sum + (event.ticketsSold || 0), 0);
                    
                    setStats({ revenue: totalRevenue, ticketsSold: totalTicketsSold, eventCount: organizerEvents.length });
                    
                    const upcomingEvents = organizerEvents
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


    const persistBankAccounts = async (list) => {
        const { success } = await updateUser({ bankAccounts: list });
        if (!success) {
            setBankError('Failed to save changes. Please try again.');
        } else {
            setBankError(null);
        }
        return success;
    };

    const addBankAccount = async () => {
        setBankError(null);
        if (!bankForm.bankName.trim() || !bankForm.accountNumber.trim() || !bankForm.ifsc.trim()) {
            setBankError('All fields are required.');
            return;
        }

        const newAccount = {
            id: crypto.randomUUID?.() || Date.now().toString(),
            ...bankForm,
            default: bankForm.setDefault,
        };
        const updatedList = [
            ...bankAccounts.map(acc => ({ ...acc, default: bankForm.setDefault ? false : acc.default })),
            newAccount
        ];

        if (await persistBankAccounts(updatedList)) {
            setBankForm({ bankName: '', accountNumber: '', ifsc: '', setDefault: false });
            setShowAddBank(false);
        }
    };

    const setAsDefaultBankAccount = async (id) => {
        const updatedList = bankAccounts.map(acc => ({ ...acc, default: acc.id === id }));
        await persistBankAccounts(updatedList);
    };

    const deleteBankAccount = async () => {
        if (!confirmRemoveBank) return;
        let updatedList = bankAccounts.filter(acc => acc.id !== confirmRemoveBank.id);
        if (confirmRemoveBank.default && updatedList.length > 0 && !updatedList.some(acc => acc.default)) {
            updatedList[0].default = true;
        }

        if (await persistBankAccounts(updatedList)) {
            setConfirmRemoveBank(null);
        }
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
 
const openBankModal = () => {
  setBankModalOpen(true);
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
 
  const handleBankSave = async () => {
     try {
      const response = await axios.patch(`http://localhost:3001/users/${currentUser.id}`, bankForm);
      updateUser(response.data); 
      setBankModalOpen(false);
    } catch (error) {
      console.error("Failed to save bank details:", error);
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
                <li onClick={openBankModal} className="py-3 flex items-center justify-between cursor-pointer hover:text-accent group"><span className="text-sm">Payout Bank Details</span><span className="text-white/30 group-hover:text-accent">›</span></li>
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
 
            {isBankModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
                    <div className="w-full max-w-2xl bg-[#2a0a4a] text-white border border-white/10 rounded-2xl shadow-xl flex flex-col">
                        {/* Header */}
                        <div className="flex items-center justify-between gap-4 px-6 pt-6 pb-4 border-b border-white/10">
                            <div>
                                <h2 className="text-xl font-semibold">Payout Bank Accounts</h2>
                                <p className="text-[11px] text-white/60 mt-1">Manage where your earnings are sent.</p>
                            </div>
                            <button onClick={() => { setBankModalOpen(false); setShowAddBank(false); }} className="h-8 w-8 flex items-center justify-center rounded-md bg-white/10 hover:bg-white/15 text-white/70 hover:text-white">&times;</button>
                        </div>

                        {/* Add New Account Form (Togglable) */}
                        {showAddBank && (
                            <div className="px-6 pt-4 pb-5 border-b border-white/10">
                                <div className="grid gap-3 sm:grid-cols-2">
                                    <input value={bankForm.bankName} onChange={e => setBankForm(f=>({...f, bankName: e.target.value}))} placeholder="Bank Name" className="sm:col-span-2 w-full bg-black/30 border border-white/15 rounded-lg px-3 py-2 text-xs placeholder-white/40"/>
                                    <input value={bankForm.accountNumber} onChange={e => setBankForm(f=>({...f, accountNumber: e.target.value}))} placeholder="Account Number" className="w-full bg-black/30 border border-white/15 rounded-lg px-3 py-2 text-xs placeholder-white/40"/>
                                    <input value={bankForm.ifsc} onChange={e => setBankForm(f=>({...f, ifsc: e.target.value}))} placeholder="IFSC Code" className="w-full bg-black/30 border border-white/15 rounded-lg px-3 py-2 text-xs placeholder-white/40"/>
                                    <input 
                                        value={bankForm.expiryDate} 
                                        onChange={e => setBankForm(f => ({...f, expiryDate: e.target.value}))} 
                                        placeholder="Expiry Date (MM/YY)" 
                                        className="sm:col-span-2 w-full bg-black/30 border border-white/15 rounded-lg px-3 py-2 text-xs placeholder-white/40"
                                    />
                                </div>
                                <label className="flex items-center gap-2 text-xs cursor-pointer select-none mt-3"><input type="checkbox" checked={bankForm.setDefault} onChange={e=> setBankForm(f=>({...f, setDefault:e.target.checked}))} className="h-4 w-4 rounded border-white/30 bg-white/10 accent-accent" />Set as default</label>
                                {bankError && <p className="text-[11px] text-red-400 mt-2">{bankError}</p>}
                                <div className="flex justify-end mt-2"><button onClick={addBankAccount} className="px-5 py-2 text-xs font-semibold rounded-md bg-accent hover:bg-[#900433]">Save Account</button></div>
                            </div>
                        )}

                        {/* List of Saved Accounts */}
                        <div className="px-6 py-6">
                            {bankAccounts.length === 0 ? (
                                <div className="p-6 text-center"><p className="text-sm text-white/70">No payout accounts saved.</p></div>
                            ) : (
                                <div className="space-y-3">
                                    {bankAccounts.map(acc => (
                                        <div key={acc.id} className="border border-white/10 rounded-xl bg-white/5 p-3 flex items-center gap-4">
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm font-medium flex items-center gap-2">{acc.bankName} {acc.default && <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-accent/20 text-accent border border-accent/30 uppercase tracking-wide">Default</span>}</p>
                                                <p className="text-xs text-white/55 mt-0.5">A/C: •••• {acc.accountNumber.slice(-4)} · IFSC: {acc.ifsc}</p>
                                            </div>
                                            <div className="flex gap-2">
                                                {!acc.default && <button onClick={() => setAsDefaultBankAccount(acc.id)} className="px-2 py-1 text-[10px] rounded-md bg-white/10 hover:bg-white/15">Default</button>}
                                                <button onClick={() => setConfirmRemoveBank(acc)} className="px-2 py-1 text-[10px] rounded-md bg-red-500/20 text-red-300 hover:bg-red-500/30">Remove</button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                        
                        {/* Footer */}
                        <div className="px-6 py-4 border-t border-white/10 flex justify-end gap-3">
                            {!showAddBank && <button onClick={()=> setShowAddBank(true)} className="px-4 py-2 text-xs font-medium rounded-md bg-white/10 hover:bg-white/15">Add New Account</button>}
                            <button onClick={()=> { setBankModalOpen(false); setShowAddBank(false); }} className="px-4 py-2 text-xs font-medium rounded-md bg-accent hover:bg-[#900433]">Done</button>
                        </div>
                    </div>
                </div>
            )}
            {confirmRemoveBank && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 p-4">
                    <div className="w-full max-w-sm bg-[#2a0a4a] border border-white/10 rounded-xl p-6 text-white">
                        <h3 className="text-lg font-semibold mb-3">Remove Bank Account</h3>
                        <p className="text-sm text-white/70 mb-6">Are you sure you want to remove the account at {confirmRemoveBank.bankName} ending in {confirmRemoveBank.accountNumber.slice(-4)}?</p>
                        <div className="flex justify-end gap-3">
                            <button onClick={() => setConfirmRemoveBank(null)} className="px-3 py-1.5 text-xs rounded-md bg-white/10 hover:bg-white/15">Cancel</button>
                            <button onClick={deleteBankAccount} className="px-3 py-1.5 text-xs rounded-md bg-red-500/20 text-red-300 hover:bg-red-500/30">Remove</button>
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
 