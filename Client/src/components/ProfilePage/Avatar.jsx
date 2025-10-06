import React from 'react';

const Avatar = ({ name, size = 'small' }) => {
  const initial = name ? name.charAt(0).toUpperCase() : '?';
  const sizeClasses = {
    small: 'w-8 h-8 text-sm',
    large: 'w-32 h-32 text-5xl',
  };
  return (
    <div className={`
      ${sizeClasses[size]}
      rounded-full bg-gradient-to-tr from-purple-600 to-pink-500 
      flex items-center justify-center text-white font-bold flex-shrink-0
    `}>
      {initial}
    </div>
  );
};

export default Avatar;