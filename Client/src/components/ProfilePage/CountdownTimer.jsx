import React, { useEffect, useState } from 'react'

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
    <div className="text-center w-16">
      <div className="bg-white/10 rounded-lg p-3">
        <span className="text-2xl font-semibold text-white">
          {zeroPad(value)}
        </span>
      </div>
      <span className="block text-xs text-gray-400 mt-1.5 uppercase tracking-wide">{label}</span>
    </div>
  );

  return (
    <div className="flex justify-center gap-3 sm:gap-4 my-5">
      <TimerBox value={timeLeft.days} label="Days" />
      <TimerBox value={timeLeft.hours} label="Hrs" />
      <TimerBox value={timeLeft.minutes} label="Min" />
      <TimerBox value={timeLeft.seconds} label="Sec" />
    </div>
  )
}

export default CountdownTimer