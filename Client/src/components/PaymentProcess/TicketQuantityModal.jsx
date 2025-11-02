export const TicketQuantityModal = ({ isOpen, onClose, onConfirm, quantity, setQuantity, maxTickets = 10 }) => {
if (!isOpen) return null;

  const increment = () => setQuantity(q => Math.min(maxTickets, q + 1));
  const decrement = () => setQuantity(q => Math.max(1, q - 1));

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
      
      <div className="bg-slate-800 rounded-lg shadow-2xl p-8 w-full max-w-sm relative text-slate-300 border border-slate-700">
        
        <button onClick={onClose} className="absolute top-3 right-4 text-3xl font-bold text-gray-500 hover:text-white transition-colors">&times;</button>
        
        <h3 className="font-bold text-xl mb-8 text-center text-white">Select Quantity</h3>
        <div className="my-8 flex items-center justify-center gap-6">
          <button
            onClick={decrement}
            disabled={quantity <= 1}
            className="w-14 h-14 rounded-full bg-accent/20 text-accent text-4xl font-light flex items-center justify-center hover:bg-accent/30 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
          >
            -
          </button>
          
          <p className="text-center text-7xl font-bold text-white w-24">{quantity}</p>

          <button
            onClick={increment}
            disabled={quantity >= maxTickets}
            className="w-14 h-14 rounded-full bg-accent/20 text-accent text-4xl font-light flex items-center justify-center hover:bg-accent/30 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
          >
            +
          </button>
        </div>

        <div className="space-y-4">
          <input
            type="range"
            min="1"
            max={maxTickets}
            value={quantity}
            onChange={(e) => setQuantity(Number(e.target.value))}
            className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-purple-600"
          />
          <div className="flex justify-between text-sm text-gray-400 font-medium">
            <span>1 Ticket</span>
            <span>{maxTickets} Tickets</span>
          </div>
        </div>
        
        <button onClick={onConfirm} className="w-full mt-10 bg-accent text-white font-bold py-3 px-6 rounded-lg text-lg hover:bg-opacity-90 transition-opacity">
          Confirm
        </button>
      </div>
    </div>
  );
};