import EventList from './EventList';
import UserUpcomingEvents from './UserUpcomingEvents';

const MainPage = ({ events }) => {
  return (
 <div className="bg-[#1f0736] p-4 sm:p-8">
      <div className="container mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        <div className="lg:col-span-2">
          <EventList events={events} />
        </div>
        <div className="lg:col-span-1">
          <div className="absolute sticky top-28">
            <UserUpcomingEvents events={events} />
          </div>
        </div>
        
      </div>
    </div>
  );
};

export default MainPage;