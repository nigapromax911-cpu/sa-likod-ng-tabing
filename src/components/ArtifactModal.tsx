import { Maximize2, Minimize2, X } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import type { HistoricalArtifact } from '../types';
import { soundEngine } from '../utils/soundEngine';

interface ArtifactModalProps {
  artifact: HistoricalArtifact;
  onClose: () => void;
}

export function ArtifactModal({ artifact, onClose }: ArtifactModalProps) {
  const [zoomed, setZoomed] = useState(false);

  const handleClose = () => {
    soundEngine.playSfx('pageTurn');
    onClose();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D0B09]/90 p-4 backdrop-blur-md"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96 }}
        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
        className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-lg border border-[#B18A50]/45 bg-[#1B1713] shadow-2xl"
      >
        {/* Top Bar */}
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-[#B18A50]/25 bg-[#171411]/95 px-5 py-4 backdrop-blur-sm">
          <div>
            <p className="text-[11px] font-medium tracking-[0.16em] text-[#B18A50] uppercase">
              {artifact.category} · {artifact.year} · {artifact.provenanceClass}
            </p>
            <h3 className="mt-0.5 font-cinzel text-lg font-semibold text-[#F5ECD9] sm:text-xl">
              {artifact.title}
            </h3>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {artifact.previewImageUrl && (
              <button
                type="button"
                onClick={() => setZoomed((z) => !z)}
                className="inline-flex h-9 items-center gap-1.5 rounded border border-white/15 bg-[#12100E] px-3 text-xs text-[#D7C6A5] hover:border-[#B18A50] cursor-pointer"
              >
                {zoomed ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
                <span>{zoomed ? 'Reset Zoom' : 'Inspect Detail'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close historical object inspection"
              className="flex h-9 w-9 items-center justify-center rounded border border-white/15 bg-[#12100E] text-[#D7C6A5] hover:border-[#B18A50] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="space-y-5 p-5 sm:p-7">
          {artifact.previewImageUrl && (
            <div className="overflow-hidden rounded border border-[#B18A50]/25 bg-[#100E0C]">
              <img
                src={artifact.previewImageUrl}
                alt={artifact.title}
                referrerPolicy="no-referrer"
                className={`h-56 w-full object-cover transition-transform duration-500 sm:h-64 ${
                  zoomed ? 'scale-135 cursor-zoom-out' : 'scale-100 cursor-zoom-in'
                }`}
                onClick={() => setZoomed((z) => !z)}
              />
            </div>
          )}

          {artifact.authenticExcerpt && (
            <div className="rounded border border-[#B18A50]/40 bg-[#251E16] p-5">
              <p className="text-[11px] font-semibold tracking-[0.15em] text-[#B18A50] uppercase">
                {artifact.excerptTitle || 'Authentic Historical Text'}
              </p>
              <blockquote className="mt-2 font-editorial text-lg italic leading-relaxed text-[#F5ECD9] sm:text-xl">
                {artifact.authenticExcerpt}
              </blockquote>
            </div>
          )}

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <h4 className="font-cinzel text-xs font-semibold tracking-[0.14em] text-[#B18A50] uppercase">
                Historical Description
              </h4>
              <p className="mt-2 font-narrative text-sm leading-relaxed text-[#D7C6A5]/90">
                {artifact.description}
              </p>
            </div>
            <div>
              <h4 className="font-cinzel text-xs font-semibold tracking-[0.14em] text-[#B18A50] uppercase">
                Historical Significance
              </h4>
              <p className="mt-2 font-narrative text-sm leading-relaxed text-[#D7C6A5]/90">
                {artifact.significance}
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-3 border-t border-[#B18A50]/20 pt-4 text-xs text-[#9C8B74] sm:flex-row sm:items-center sm:justify-between">
            <span>Source & Provenance: {artifact.sourceNote}</span>
            <button
              type="button"
              onClick={handleClose}
              className="self-end rounded bg-[#B18A50] px-4 py-2 text-xs font-semibold text-[#171411] hover:bg-[#C69E63] cursor-pointer sm:self-auto"
            >
              Return to Scene
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
