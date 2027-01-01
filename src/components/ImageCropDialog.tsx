import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, Crop, Loader2, RotateCcw, X, ZoomIn } from 'lucide-react';
import type { Language } from '../types';

const MAX_BYTES = 5 * 1024 * 1024;
export const isSupportedImage = (file: File) =>
  ['image/jpeg', 'image/png'].includes(file.type) && file.size <= MAX_BYTES;
const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));

export function ImageCropDialog({ file, language, purpose, onConfirm, onCancel }: {
  file: File;
  language: Language;
  purpose: 'leaf' | 'avatar';
  onConfirm: (file: File) => void;
  onCancel: () => void;
}) {
  const en = language === 'en';
  const [imageUrl, setImageUrl] = useState('');
  const [dimensions, setDimensions] = useState({ w: 0, h: 0 });
  const [zoom, setZoom] = useState(1);
  const [position, setPosition] = useState({ x: .5, y: .5 });
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const imageRef = useRef<HTMLImageElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: number; x: number; y: number } | null>(null);
  const minSide = Math.min(dimensions.w, dimensions.h);
  // Never zoom beyond a 224px source crop when the original supports that resolution.
  const maxZoom = Math.max(1, Math.min(4, minSide / (purpose === 'leaf' ? 224 : 128)));
  const side = minSide / zoom;
  const sx = (dimensions.w - side) * position.x;
  const sy = (dimensions.h - side) * position.y;
  const ready = !!side && !!imageUrl && !failed;

  useEffect(() => {
    const url = URL.createObjectURL(file);
    setImageUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Tab') {
        const focusable = Array.from(panelRef.current?.querySelectorAll<HTMLElement>('button:not(:disabled),input:not(:disabled),[tabindex="0"]') || []);
        const first = focusable[0], last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last?.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus(); }
      }
    };
    document.addEventListener('keydown', handleKey);
    return () => { document.removeEventListener('keydown', handleKey); previous?.focus(); };
  }, []);

  function pan(dx: number, dy: number) {
    if (!ready || busy) return;
    const width = viewportRef.current?.clientWidth || 1;
    const scale = side / width;
    setPosition(p => ({
      x: dimensions.w > side ? clamp(p.x - dx * scale / (dimensions.w - side), 0, 1) : .5,
      y: dimensions.h > side ? clamp(p.y - dy * scale / (dimensions.h - side), 0, 1) : .5,
    }));
  }

  const confirmCrop = async () => {
    if (!ready || busy || !imageRef.current) return;
    setBusy(true);
    try {
      const canvas = document.createElement('canvas');
      const size = Math.max(1, Math.floor(Math.min(side, purpose === 'leaf' ? 1600 : 900)));
      canvas.width = canvas.height = size;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas unavailable');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, size, size);
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(imageRef.current, sx, sy, side, side, 0, 0, size, size);
      const encode = (quality: number) => new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/jpeg', quality));
      let blob = await encode(.92);
      if (blob && blob.size > MAX_BYTES) blob = await encode(.75);
      if (!blob || blob.size > MAX_BYTES) throw new Error('Encoding failed');
      const filename = file.name.replace(/\.[^.]+$/, '') + '-cropped.jpg';
      onConfirm(new File([blob], filename, { type: 'image/jpeg', lastModified: Date.now() }));
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-[100] bg-[#132c1b]/65 flex items-center justify-center p-3 sm:p-5" onKeyDown={e => {
      if (e.key === 'Escape' && !busy) { e.preventDefault(); onCancel(); }
    }}>
      <div ref={panelRef} role="dialog" aria-modal="true" aria-labelledby="image-crop-title" className="bg-white rounded-3xl shadow-xl w-full max-w-md max-h-[92dvh] overflow-y-auto p-4 sm:p-5 space-y-3 overscroll-contain">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-[#0A4821]">
            <Crop className="w-5 h-5 text-[#16802C]" />
            <h2 id="image-crop-title" className="text-lg font-extrabold">{en ? 'Crop your photo' : 'फोटो क्रॉप करें'}</h2>
          </div>
          <button ref={closeRef} type="button" disabled={busy} aria-label={en ? 'Close crop' : 'बंद करें'} onClick={onCancel} className="w-10 h-10 rounded-xl bg-[#EFF6EC] text-[#174A2B] grid place-items-center"><X className="w-5 h-5" /></button>
        </div>
        <p className="text-xs text-[#43684C]">{en ? (purpose === 'leaf' ? 'Keep the affected leaf inside the square. Drag to move and zoom to adjust.' : 'Drag to center your face. Adjust the zoom below.') : (purpose === 'leaf' ? 'प्रभावित पत्ती को चौकोर हिस्से में रखें। फोटो खिसकाएँ और ज़ूम करें।' : 'चेहरा बीच में रखें। फोटो खिसकाएँ और ज़ूम करें।')}</p>
        <div ref={viewportRef} tabIndex={0} aria-label={en ? 'Crop preview, drag or use arrow keys to move' : 'क्रॉप का पूर्वावलोकन, फोटो खिसकाएँ'} 
          className="relative aspect-square w-full max-w-[min(100%,46dvh,300px)] mx-auto rounded-2xl border-2 border-[#83B97B] overflow-hidden bg-[#EDF4EA] touch-none select-none focus-visible:outline-2 outline-[#16802C]"
          data-testid="crop-preview"
          onPointerDown={e => {
            if (!ready || busy) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
          }}
          onPointerMove={e => {
            const last = drag.current;
            if (!last || last.id !== e.pointerId) return;
            pan(e.clientX - last.x, e.clientY - last.y);
            drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
          }}
          onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }}
          onKeyDown={e => {
            const moves: Record<string, [number, number]> = { ArrowUp: [0, 12], ArrowDown: [0, -12], ArrowLeft: [12, 0], ArrowRight: [-12, 0] };
            const move = moves[e.key];
            if (move) { e.preventDefault(); pan(...move); }
          }}>
          {imageUrl && <img ref={imageRef} src={imageUrl} alt={en ? 'Photo to crop' : 'क्रॉप करने वाली फोटो'} draggable={false}
            onLoad={e => setDimensions({ w: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight })}
            onError={() => setFailed(true)}
            className="absolute max-w-none pointer-events-none"
            style={ready ? { maxWidth: 'none', maxHeight: 'none', objectFit: 'fill', width: `${dimensions.w / side * 100}%`, height: `${dimensions.h / side * 100}%`, left: `${-sx / side * 100}%`, top: `${-sy / side * 100}%` } : { opacity: 0 }} />}
          {!ready && !failed && <div className="absolute inset-0 grid place-items-center"><Loader2 className="w-6 h-6 animate-spin text-[#16802C]" /></div>}
          {ready && <div className="absolute inset-0 pointer-events-none" aria-hidden="true" style={{backgroundImage:'linear-gradient(to right,transparent 33%,#ffffff70 33%,#ffffff70 33.5%,transparent 33.5%,transparent 66%,#ffffff70 66%,#ffffff70 66.5%,transparent 66.5%),linear-gradient(to bottom,transparent 33%,#ffffff70 33%,#ffffff70 33.5%,transparent 33.5%,transparent 66%,#ffffff70 66%,#ffffff70 66.5%,transparent 66.5%)'}} />}
        </div>
        <div className="flex items-center gap-3">
          <ZoomIn className="w-5 h-5 text-[#16802C] shrink-0" />
          <label className="sr-only" htmlFor="crop-zoom">{en ? 'Zoom' : 'ज़ूम'}</label>
          <input id="crop-zoom" type="range" min={1} max={maxZoom} step={.01} value={zoom} disabled={!ready || busy || maxZoom === 1} onChange={e => setZoom(Number(e.target.value))} className="w-full accent-[#16802C] cursor-pointer" />
          <span className="text-xs tabular-nums font-semibold text-[#174A2B] w-9 text-right">{zoom.toFixed(1)}×</span>
          <button type="button" aria-label={en ? 'Reset crop' : 'क्रॉप रीसेट करें'} disabled={busy} onClick={() => { setZoom(1); setPosition({ x: .5, y: .5 }); }} className="rounded-xl border border-[#DCECD8] p-2.5 text-[#16802C]"><RotateCcw className="w-4 h-4" /></button>
        </div>
        {failed && <p role="alert" className="text-xs text-[#991B1B]">{en ? 'Could not crop this photo. Choose another photo or use the original if it opens correctly.' : 'फोटो क्रॉप नहीं हो सकी। दूसरी फोटो चुनें या मूल फोटो इस्तेमाल करें।'}</p>}
        <div className="grid grid-cols-2 gap-2.5">
          <button type="button" disabled={busy || !dimensions.w} onClick={() => onConfirm(file)} className="min-h-[45px] border border-[#C6E0C1] rounded-xl bg-white text-[#174A2B] text-sm font-bold disabled:opacity-50">{en ? 'Use original' : 'मूल फोटो रखें'}</button>
          <button type="button" disabled={!ready || busy} onClick={() => void confirmCrop()} className="min-h-[45px] rounded-xl bg-[#0B7727] text-white font-bold text-sm flex items-center justify-center gap-1.5 disabled:opacity-50">{busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}{en ? 'Apply crop' : 'क्रॉप करें'}</button>
        </div>
      </div>
    </div>, document.body);
}
