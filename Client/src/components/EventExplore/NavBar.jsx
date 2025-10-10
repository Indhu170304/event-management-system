import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Bell, Box } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import NotificationPopup from './Notification';
import Avatar from '../ProfilePage/Avatar';
import { api } from '../../utils/api';


const NavBar = () => {
  const { currentUser } = useAuth();
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [notifications, setNotifications] = useState([]); // include read + unread
  const bellContainerRef = useRef(null);

  const unreadCount = notifications.filter(n => !n.read).length;

  useEffect(() => {
    if (!currentUser) { setNotifications([]); return; }

    const fetchAll = async () => {
      try {
        const res = await api.get('/notifications', { params: { userId: currentUser.id } });
        setNotifications(Array.isArray(res.data) ? res.data : []);
      } catch (error) {
        console.error('Failed to fetch notifications:', error);
        setNotifications([]);
      }
    };

    fetchAll();
  }, [currentUser]);

  const handleItemClick = async (n) => {
    try {
      if (!n.read) {
        await api.patch(`/notifications/${n.id}/read`);
        setNotifications(prev => prev.map(x => x.id === n.id ? { ...x, read: true } : x));
      }
      setIsPopupOpen(false); // clicking bell toggles; item click closes popup
    } catch (e) {
      console.error('Failed to mark read:', e);
    }
  };

  const markAllRead = async () => {
    if (!currentUser) return;
    try {
      await api.post('/notifications/mark-all-read', null, { params: { userId: currentUser.id } });
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    } catch (e) {
      console.error('Failed to mark all read:', e);
    }
  };

  const clearAll = async () => {
    try {
      const ids = notifications.map(n => n.id);
      await Promise.all(ids.map(id => api.delete(`/notifications/${id}`)));
      setNotifications([]);
    } catch (e) {
      console.error('Failed to clear notifications:', e);
    }
  };

  return (
    <>
    <header className="fixed top-0 left-0 right-0 z-30 px-4 sm:px-6 lg:px-8 pt-4">
      <div className="max-w-6xl mx-auto">
        <div className="relative h-14 flex items-center justify-between px-4 sm:px-6 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 shadow-sm">
          <div className="flex items-center gap-6">
            <Link to="/explore" className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-xl bg-white/10 ring-1 ring-white/10 flex items-center justify-center">
                <Box className="h-5 w-5 text-white" />
              </div>
              <span className="hidden sm:block text-sm font-semibold text-white">WeHopp</span>
            </Link>
            <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
              <Link to='/explore' className="text-white/80 hover:text-white transition-colors">Events</Link>
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <Link to="/tickets" className="hidden sm:inline-flex items-center rounded-xl px-3 py-1.5 text-sm font-semibold text-white bg-accent hover:bg-[#900433] ring-1 ring-accent/40 transition-colors">
              My Tickets
            </Link>
            
            <div className="relative" ref={bellContainerRef}>
              <button 
                onClick={() => setIsPopupOpen(prev => !prev)} 
                className="text-white/70 p-2 rounded-xl hover:bg-white/10 hover:text-white transition-colors"
              >
                <Bell className="h-5 w-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 block h-2.5 w-2.5 rounded-full bg-red-500 ring-2 ring-gray-800"></span>
                )}
              </button>
              
              {isPopupOpen && (
                <NotificationPopup 
                  notifications={notifications}
                  onClose={() => setIsPopupOpen(false)}
                  onItemClick={handleItemClick}
                  onMarkAllRead={markAllRead}
                  onClearAll={clearAll}
                  anchorRef={bellContainerRef}
                />
              )}
            </div>

            {currentUser && (
              <Link to="/profile">
                <Avatar name={currentUser.username} />
              </Link>
            )}
          </div>
        </div>
      </div>
    </header>
    </>
  );
};

export default NavBar;