import React from 'react';

const OverviewCard = ({ title, value, className = '' }) => (
  <div className={`bg-white/5 p-4 rounded-lg ${className}`}>
    <p className="text-sm text-gray-400">{title}</p>
    <p className="text-2xl font-bold">{value}</p>
  </div>
);

export default OverviewCard;
