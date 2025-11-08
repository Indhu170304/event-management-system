import { useEffect, useState } from 'react'

const zeroPad = (num) => num.toString().padStart(2, '0');

function CountdownTimer({targetDate}) {

    const calculateTimeLeft = () => {
    const difference = +new Date(targetDate) - +new Date();
    let timeLeft = {};

    if (difference > 0) {
      timeLeft = {
        days: Math.floor(difference / (1000 * 60 * 60 * 24)),
        hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((difference / 1000 / 60) % 60),
        seconds: Math.floor((difference / 1000) % 60),
      };
    } else {
      timeLeft = { days: 0, hours: 0, minutes: 0, seconds: 0 };
    }
    return timeLeft;
  };

  const [timeLeft, setTimeLeft] = useState(calculateTimeLeft());

  useEffect(()=>{
    const timer = setTimeout(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);
    return () => clearTimeout(timer);
  })

  const TimerBox = ({ value, label }) => (
    <div className="text-center w-20 sm:w-24">
      <div className="bg-white/10 rounded-xl px-4 py-4 sm:px-5 sm:py-5">
        <span className="text-2xl sm:text-3xl font-semibold text-white">
          {zeroPad(value)}
        </span>
      </div>
      <span className="block text-[10px] sm:text-xs text-white/60 mt-2 uppercase tracking-widest">{label}</span>
    </div>
  );

  return (
    <div className="flex justify-center gap-4 sm:gap-6 my-4 sm:my-6">
      <TimerBox value={timeLeft.days} label="DAYS" />
      <TimerBox value={timeLeft.hours} label="HRS" />
      <TimerBox value={timeLeft.minutes} label="MIN" />
      <TimerBox value={timeLeft.seconds} label="SEC" />
    </div>
  )
}

export default CountdownTimer