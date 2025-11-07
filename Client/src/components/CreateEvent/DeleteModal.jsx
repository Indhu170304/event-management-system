import { AlertTriangle } from 'lucide-react';

const DeleteModal = ({ open, onClose, onConfirm, title, message, errorMessage, confirmText = 'Delete Forever' }) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="w-full max-w-sm bg-white/10 border border-white/20 rounded-2xl p-6 text-center backdrop-blur-md shadow-lg">
        <div className="mx-auto mb-4 h-12 w-12 rounded-full bg-red-500/20 flex items-center justify-center ring-1 ring-red-400/30">
          <AlertTriangle className="h-7 w-7 text-red-400" />
        </div>
        <h4 className="text-white font-semibold text-lg">{title}</h4>
        <p className="text-white/70 text-sm mt-1 whitespace-pre-line">{errorMessage || message}</p>
        {errorMessage && (
          <p className="text-xs text-red-300 mt-2">Action blocked. Consider cancelling the event instead.</p>
        )}
        <div className="flex gap-4 mt-6">
          <button 
            onClick={onClose} 
            className="w-1/2 bg-white/20 text-white font-semibold py-2 rounded-lg hover:bg-white/30"
          >
            Cancel
          </button>
          <button 
            onClick={onConfirm} 
            className="w-1/2 bg-red-600 text-white font-semibold py-2 rounded-lg hover:bg-red-500"
            disabled={!!errorMessage}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeleteModal;