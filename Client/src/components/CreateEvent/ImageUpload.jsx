import { Camera, X } from 'lucide-react';
import React, { useRef, useState } from 'react';

const ImageUpload = ({ uploadedImage, setUploadedImage }) => {
  const fileInputRef = useRef(null);
  const [error, setError] = useState('');
  const onChange = e => {
    const f = e.target.files?.[0];
    if (!f) return;
    // Validate type
    const allowed = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowed.includes(f.type)) {
      setError('Only JPG, PNG, or WEBP images are allowed.');
      return;
    }
    // Validate size (2MB)
    const maxBytes = 2 * 1024 * 1024;
    if (f.size > maxBytes) {
      setError('Image must be under 2MB.');
      return;
    }
    setError('');
    const reader = new FileReader();
    reader.onloadend = () => {
      setUploadedImage(reader.result);
    };
    reader.readAsDataURL(f);
  };
  return (
    <div>
      <div onClick={() => fileInputRef.current.click()} className="w-full aspect-[4/3] bg-white/5 rounded-2xl border-2 border-white/20 border-dashed flex flex-col items-center justify-center text-center cursor-pointer transition-colors relative overflow-hidden group hover:border-white/30">
        <input type="file" ref={fileInputRef} onChange={onChange} accept="image/*" className="hidden" />
        {uploadedImage ? (
          <>
            <img src={uploadedImage} alt="Event preview" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"><p className="text-white font-semibold">Change Image</p></div>
            <button onClick={e => { e.stopPropagation(); setUploadedImage(null); }} className="absolute top-3 right-3 w-8 h-8 bg-black/50 rounded-full flex items-center justify-center text-white hover:bg-black/70 transition-colors">
              <X className="h-4 w-4" />
            </button>
          </>
        ) : (
          <>
            <div className="p-4 rounded-full bg-white/10 text-white"><Camera className="h-8 w-8" /></div>
            <p className="mt-4 font-semibold text-white">Upload cover image</p>
            <p className="text-xs mt-1 text-white/70">1200x800px is recommended</p>
          </>
        )}
      </div>
      {error && <p className="mt-2 text-sm text-red-400">{error}</p>}
    </div>
  );
};

export default ImageUpload;
