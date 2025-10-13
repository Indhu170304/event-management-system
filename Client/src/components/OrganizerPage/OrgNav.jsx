import { BellIcon } from 'lucide-react';
import iconImg from '../../assets/icon.png';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Avatar from '../ProfilePage/Avatar';
 
 
 
const OrgNav = () => {
  const { currentUser } = useAuth();
  return (
    <header className="fixed top-0 left-0 right-0 z-30 px-4 sm:px-6 lg:px-8 pt-4">
      <div className="max-w-6xl mx-auto">
        <div className="relative h-14 flex items-center justify-between px-4 sm:px-6 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 shadow-sm">
          <div className="flex items-center gap-3">
            <Link to="/organizer" className="flex items-center gap-1">
              <img src={iconImg} alt="Logo icon" className="h-6 w-6" />
              <span className="hidden sm:block text-sm font-semibold text-white">WeHopp</span>
            </Link>
          </div>
          <div className="flex items-center gap-4">
            {/* <a href="#" className="hidden md:inline-block text-white/80 hover:text-accent text-base md:text-sm font-medium">Events</a> */}
            <Link to="/create" className="hidden sm:inline-flex items-center rounded-xl px-3 py-1.5 text-sm font-semibold text-white bg-accent hover:bg-[#900433] ring-1 ring-accent/40">Create Event</Link>
            <button className="text-white/70 p-2 rounded-xl hover:bg-white/10 hover:text-white transition-colors"><BellIcon className="h-5 w-5" /></button>
            <Link to="/organizer/profile">
              <Avatar name={currentUser?.username || 'User'} size="small" />
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
};
 
export default OrgNav;