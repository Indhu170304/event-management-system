import FeatureEventsCarousel from './FeaturedEventsCarousel';
import MainPage from './MainPage';
import NavBar from './NavBar';

const HomePage = ({ events }) => {
  return (
    <>
      <div className="absolute top-0 left-0 w-full z-20">
        <NavBar />
      </div>
      <header className="relative z-10">
    
        <FeatureEventsCarousel events={events} />
      </header>
      <main  >
        <MainPage events={events} />
        
      </main>
    </>
  );
};

export default HomePage;