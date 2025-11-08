const AlreadyBookedModal = ({ open, onViewTickets, onContinue, onClose }) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-4 sm:p-6">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="already-booked-title"
        aria-describedby="already-booked-desc"
        className="relative w-full max-w-lg rounded-2xl bg-white text-slate-800 shadow-2xl ring-1 ring-black/5 px-6 py-6 sm:px-8 sm:py-8 text-center"
      >
        <button
          onClick={onClose}
          aria-label="Close"
          className="absolute top-3 right-3 inline-flex h-10 w-10 items-center justify-center rounded-full text-slate-500 hover:text-slate-700 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 transition"
        >
          <span className="text-2xl leading-none">&times;</span>
        </button>

        <h2 id="already-booked-title" className="text-2xl sm:text-3xl font-extrabold tracking-tight text-red-600 mb-3">
          You already booked this event!
        </h2>
        <p id="already-booked-desc" className="text-base sm:text-lg text-slate-600 leading-relaxed mb-6 sm:mb-8">
          Would you like to view your tickets or continue to payment?
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
          <button
            onClick={onViewTickets}
            className="w-full bg-accent text-white font-semibold py-3 px-4 rounded-lg hover:bg-opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/70 active:scale-[0.99] transition"
          >
            View Tickets
          </button>
          <button
            onClick={onContinue}
            className="w-full bg-purple-600 text-white font-semibold py-3 px-4 rounded-lg hover:bg-purple-600/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 active:scale-[0.99] transition"
          >
            Continue
          </button>
        </div>
      </div>
    </div>
  );
};
 
export default AlreadyBookedModal;