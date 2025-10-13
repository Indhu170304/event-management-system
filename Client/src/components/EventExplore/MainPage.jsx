import EventList from './EventList';
import UserUpcomingEvents from './UserUpcomingEvents';
import { useAuth } from '../../context/AuthContext';
import { useEffect, useState } from 'react';
import {api} from '../../utils/api'

const MainPage = ({ events }) => {

  const { currentUser } = useAuth();
  const [myTickets, setMyTickets] = useState([]);

  useEffect(() => {
    if(currentUser)
    {
      const fetchTickets = async () => {
        try {
          const response = await api.get(`/users/${currentUser.id}/tickets`);
          setMyTickets(response.data);
        } catch (error) {
          console.error('Error fetching tickets:', error);
        }
      }
       fetchTickets();
    }
  }, [currentUser])

  return (
 <div className="bg-[#1f0736] p-4 sm:p-8">
      <div className="container mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        <div className="lg:col-span-2">
          <EventList events={events} />
        </div>
        <div className="lg:col-span-1">
          <div className="absolute sticky top-28">
            <UserUpcomingEvents tickets={myTickets} />
          </div>
        </div>
        
      </div>
    </div>
  );
};

export default MainPage;