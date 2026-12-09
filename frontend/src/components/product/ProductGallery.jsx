import { useState } from 'react';

export default function ProductGallery({ images = [], productName }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const currentImg = images[activeIndex] || images[0];

  return (
    <div className="space-y-3">
      <div className="aspect-square rounded-lg border border-slate-200 bg-slate-50 overflow-hidden group">
        <img
          src={currentImg}
          alt={productName}
          className="w-full h-full object-cover group-hover:scale-110 transition duration-500 cursor-zoom-in"
        />
      </div>

      {images.length > 1 && (
        <div className="grid grid-cols-4 gap-2">
          {images.map((img, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`aspect-square rounded border-2 overflow-hidden transition ${
                idx === activeIndex
                  ? 'border-[#0D9488] ring-2 ring-teal-100'
                  : 'border-slate-200 hover:border-teal-300'
              }`}
            >
              <img src={img} alt={`${productName} góc ${idx + 1}`} className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
