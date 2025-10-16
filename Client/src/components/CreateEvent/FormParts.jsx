import React from 'react';

export const inputBase = "w-full bg-white/5 border border-white/20 hover:border-white/30 rounded-lg px-3 py-2 text-sm text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-primary";
export const selectBase = "bg-white/5 border border-white/20 hover:border-white/30 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-primary";
const sectionCard = "bg-white/5 rounded-xl p-4 space-y-4 border border-white/10 shadow-sm";

export const Field = ({ label, as = 'input', className = '', error, ...p }) => (
  <div>
    <label className="block text-sm font-medium text-white/70 mb-1">{label}</label>
    {as === 'textarea' ? (
      <textarea aria-invalid={!!error} className={`${inputBase} ${error ? 'border-red-500 focus:ring-red-500' : ''} ${className}`} {...p} />
    ) : (
      <input aria-invalid={!!error} className={`${inputBase} ${error ? 'border-red-500 focus:ring-red-500' : ''} ${className}`} {...p} />
    )}
    {error && <p className="mt-1 text-xs text-red-400">{error}</p>}
  </div>
);

export const Row = ({ icon, label, children }) => (
  <div className="flex items-center gap-4">
    <div className="flex items-center gap-2 text-white/70 w-24">{icon}<span>{label}</span></div>
    <div className="ml-auto flex items-center gap-2">{children}</div>
  </div>
);

export const Section = ({ title, children }) => (
  <div className={sectionCard}>
    <h3 className="font-semibold text-accent">{title}</h3>
    {children}
  </div>
);
