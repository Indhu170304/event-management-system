import React from 'react';

const EditProfileModal = ({ open, values, saving, error, onChange, onClose, onSave }) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="w-full max-w-md bg-[#2a0a4a] border border-white/10 rounded-2xl p-6 relative text-white">
        <button onClick={onClose} disabled={saving} className="absolute top-3 right-3 text-white/60 hover:text-white">✕</button>
        <h2 className="text-xl font-semibold mb-4 text-white">Edit Profile</h2>
        <div className="space-y-4">
          <div>
            <label className="block text-xs uppercase tracking-wide text-primary-accent mb-1">Username</label>
            <input value={values.username} onChange={e=> onChange('username', e.target.value)} className="w-full bg-white/5 border border-white/20 rounded-lg px-3 py-2 text-sm text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-accent" />
          </div>
          <div>
            <label className="block text-xs uppercase tracking-wide text-primary-accent mb-1">Email</label>
            <input value={values.email} onChange={e=> onChange('email', e.target.value)} type="email" className="w-full bg-white/5 border border-white/20 rounded-lg px-3 py-2 text-sm text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-accent" />
          </div>
          <div>
            <label className="block text-xs uppercase tracking-wide text-primary-accent mb-1">Phone</label>
            <input value={values.phone} onChange={e=> onChange('phone', e.target.value)} className="w-full bg-white/5 border border-white/20 rounded-lg px-3 py-2 text-sm text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-accent" />
          </div>
          {error && <p className="text-xs text-red-400">{error}</p>}
          <div className="flex justify-end gap-3 pt-2">
            <button onClick={onClose} disabled={saving} className="px-4 py-2 text-sm rounded-lg bg-white/10 hover:bg-white/15">Cancel</button>
            <button onClick={onSave} disabled={saving} className="px-4 py-2 text-sm font-semibold rounded-lg bg-accent hover:bg-[#900433] disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2">
              {saving && <span className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
              Save
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default EditProfileModal;
