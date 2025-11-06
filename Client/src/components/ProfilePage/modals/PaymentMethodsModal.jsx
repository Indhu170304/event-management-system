import React from 'react';

const PaymentMethodsModal = ({ open, showAdd, pmForm, pmError, pmSaving, methods, onToggleAdd, onClose, onField, onSave, onRemove, brandIcon }) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div className="w-full max-w-3xl bg-[#2a0a4a] text-white border border-white/10 rounded-2xl shadow-xl relative flex flex-col">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 px-6 pt-6 pb-4 border-b border-white/10">
          <div>
            <h2 className="text-xl font-semibold">Payment Methods</h2>
            <p className="text-[11px] text-white/60 mt-1">Manage and select your saved payment options.</p>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={onToggleAdd} className="px-4 py-2 text-xs font-semibold rounded-md bg-accent hover:bg-[#900433] transition">{showAdd? 'Hide Form':'Add New'}</button>
            <button onClick={onClose} className="h-8 w-8 flex items-center justify-center rounded-md bg-white/10 hover:bg-white/15 text-white/70 hover:text-white">✕</button>
          </div>
        </div>

        {showAdd && (
          <div className="px-6 pt-4 pb-5 border-b border-white/10">
            <div className="flex flex-wrap items-center justify-center gap-4 mb-4">
              <div className="w-full text-center">
                <span className="block text-sm font-semibold text-white/80">Enter your Card Details</span>
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <input value={pmForm.cardNumber} onChange={e=> onField('cardNumber', e.target.value)} placeholder="Card Number" className="w-full bg-black/30 border border-white/15 rounded-lg px-3 py-2 text-xs placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-accent" />
              </div>
              <input value={pmForm.name} onChange={e=> onField('name', e.target.value)} placeholder="Name on Card" className="w-full bg-black/30 border border-white/15 rounded-lg px-3 py-2 text-xs placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-accent" />
              <input value={pmForm.bank} onChange={e=> onField('bank', e.target.value)} placeholder="Bank" className="w-full bg-black/30 border border-white/15 rounded-lg px-3 py-2 text-xs placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-accent" />
              <div>
                <input value={pmForm.expiry} onChange={e=> onField('expiry', e.target.value)} placeholder="MM/YY" className="w-full bg-black/30 border border-white/15 rounded-lg px-3 py-2 text-xs placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-accent" />
              </div>
            </div>
            {pmError && <p className="text-[11px] text-red-400 mt-2">{pmError}</p>}
            <div className="flex items-center justify-between mt-4">
              <button onClick={onSave} disabled={pmSaving} className="px-5 py-2 text-xs font-semibold rounded-md bg-accent hover:bg-[#900433] disabled:opacity-50 flex items-center gap-2">{pmSaving && <span className="h-3 w-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />}Save Method</button>
            </div>
          </div>
        )}

        <div className="px-6 py-6">
          {methods.length === 0 ? (
            <div className="p-6 border border-white/10 rounded-xl bg-white/5 text-center">
              <p className="text-sm text-white/70 mb-3">No payment methods saved.</p>
              {!showAdd && <button onClick={onToggleAdd} className="px-5 py-2 text-xs font-semibold rounded-md bg-accent hover:bg-[#900433]">Add Method</button>}
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {methods.map(m => (
                <div key={m.id} className="border border-white/10 rounded-xl bg-white/5 p-3 flex flex-col gap-2">
                  <div className="flex items-center gap-2">
                    <div className="h-8 w-12 flex items-center justify-center rounded-md bg-white/10 overflow-hidden">
                      <img src={brandIcon(m)} alt={m.brand || 'Brand'} className="h-5 object-contain" />
                    </div>
                    <div className="flex-1 min-w-0">
                      {m.type==='card' ? (
                        <p className="text-[13px] font-medium truncate flex items-center gap-1">{m.brand}{m.bank && <span className="text-white/50 font-normal">· {m.bank}</span>}</p>
                      ) : (
                        <p className="text-[13px] font-medium flex items-center gap-1">UPI</p>
                      )}
                      <p className="text-[10px] text-white/55 mt-0.5">
                        {m.type==='card' ? `•••• ${m.account.slice(-4)} · Exp ${m.expiry}` : m.upiId}
                      </p>
                    </div>
                  </div>
                  <div className="flex justify-end gap-2 pt-1">
                    <button onClick={()=> onRemove(m)} className="px-2 py-1 text-[10px] rounded-md bg-red-500/20 text-red-300 hover:bg-red-500/30">Remove</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="px-6 py-4 border-t border-white/10 flex justify-end gap-3">
          {!showAdd && <button onClick={onToggleAdd} className="px-4 py-2 text-xs font-medium rounded-md bg-white/10 hover:bg-white/15">Add</button>}
          <button onClick={onClose} className="px-4 py-2 text-xs font-medium rounded-md bg-accent hover:bg-[#900433]">Done</button>
        </div>
      </div>
    </div>
  );
};

export default PaymentMethodsModal;
