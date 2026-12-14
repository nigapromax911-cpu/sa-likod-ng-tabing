import { ExternalLink, Search, X } from 'lucide-react';
import { motion } from 'motion/react';
import { useMemo, useState } from 'react';
import { ARCHIVE_SOURCES, ARTIFACTS } from '../data/charactersAndArtifacts';
import type { HistoricalArtifact } from '../types';
import { soundEngine } from '../utils/soundEngine';

interface ArchiveRoomOverlayProps {
  inspectedArtifactIds: string[];
  onInspectArtifact: (artifact: HistoricalArtifact) => void;
  onClose: () => void;
}

export function ArchiveRoomOverlay({
  inspectedArtifactIds,
  onInspectArtifact,
  onClose,
}: ArchiveRoomOverlayProps) {
  const [provenanceFilter, setProvenanceFilter] = useState<
    'All' | HistoricalArtifact['provenanceClass']
  >('All');
  const [query, setQuery] = useState('');

  const allArtifacts = useMemo(() => Object.values(ARTIFACTS), []);

  const filteredArtifacts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allArtifacts.filter((item) => {
      const matchProv =
        provenanceFilter === 'All' || item.provenanceClass === provenanceFilter;
      const matchQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchProv && matchQuery;
    });
  }, [allArtifacts, provenanceFilter, query]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D0B09]/92 p-3 backdrop-blur-md sm:p-6"
    >
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 10 }}
        className="relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-lg border border-[#B18A50]/45 bg-[#171411] shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#B18A50]/25 px-5 py-4 sm:px-7">
          <div>
            <p className="font-cinzel text-[11px] tracking-[0.22em] text-[#B18A50] uppercase">
              Chapter 08 · Interactive Source Room
            </p>
            <h2 className="mt-1 font-cinzel text-xl font-semibold text-[#F5ECD9] sm:text-2xl">
              Historical Archives & References
            </h2>
            <p className="mt-1 font-narrative text-xs text-[#A89880]">
              Original historical materials, archival reproductions, and artistic reconstructions are
              clearly distinguished below.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Archive Room"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded border border-white/15 bg-[#12100E] text-[#D7C6A5] hover:border-[#B18A50] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto p-5 sm:p-7 space-y-8">
          {/* Controls */}
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  'All',
                  'Original Historical Material',
                  'Archival Reproduction',
                  'Artistic Reconstruction',
                ] as const
              ).map((label) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => {
                    soundEngine.playSfx('choiceHover');
                    setProvenanceFilter(label);
                  }}
                  className={`rounded px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    provenanceFilter === label
                      ? 'bg-[#B18A50] text-[#171411]'
                      : 'border border-white/12 bg-[#12100E] text-[#D7C6A5] hover:border-[#B18A50]/50'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="relative w-full md:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#9C8B74]" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search archival materials..."
                className="w-full rounded border border-white/15 bg-[#100E0C] py-2 pl-8 pr-3 text-xs text-[#F5ECD9] placeholder-[#7B6D58] focus:border-[#B18A50] focus:outline-none"
              />
            </div>
          </div>

          {/* Artifacts Grid */}
          <div>
            <h3 className="font-cinzel text-sm font-semibold tracking-wider text-[#B18A50] uppercase">
              Exhibition Materials ({filteredArtifacts.length})
            </h3>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {filteredArtifacts.map((art) => {
                const seen = inspectedArtifactIds.includes(art.id);
                return (
                  <button
                    key={art.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playSfx('pageTurn');
                      onInspectArtifact(art);
                    }}
                    className="flex flex-col justify-between rounded-lg border border-white/12 bg-[#12100E] p-4 text-left transition-colors hover:border-[#B18A50]/70 cursor-pointer"
                  >
                    <div>
                      <p className="text-[11px] font-medium text-[#B18A50]">
                        {art.category} · {art.year}
                      </p>
                      <h4 className="mt-1 font-editorial text-lg font-semibold text-[#F5ECD9]">
                        {art.title}
                      </h4>
                      <p className="mt-1 text-[11px] text-[#8E7F6A]">{art.provenanceClass}</p>
                      <p className="mt-2 line-clamp-2 font-narrative text-xs leading-relaxed text-[#D7C6A5]/80">
                        {art.description}
                      </p>
                    </div>
                    <p className="mt-3 border-t border-white/10 pt-2 text-[11px] font-medium text-[#D7C6A5]">
                      {seen ? 'Inspected · Inspect Again' : 'Open Material →'}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Institutional Repositories */}
          <div className="border-t border-[#B18A50]/25 pt-6">
            <h3 className="font-cinzel text-sm font-semibold tracking-wider text-[#B18A50] uppercase">
              Institutional Repositories & Reference Guides
            </h3>
            <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
              {ARCHIVE_SOURCES.map((src) => (
                <a
                  key={src.id}
                  href={src.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start justify-between gap-4 rounded-lg border border-white/12 bg-[#12100E] p-4 transition-colors hover:border-[#B18A50]/65"
                >
                  <div>
                    <p className="text-[11px] text-[#B18A50]">
                      {src.institution} · {src.materialType}
                    </p>
                    <h4 className="mt-1 font-editorial text-lg font-semibold text-[#F5ECD9]">
                      {src.title}
                    </h4>
                    <p className="mt-1 font-narrative text-xs text-[#9C8B74]">
                      {src.description}
                    </p>
                  </div>
                  <ExternalLink className="mt-1 h-4 w-4 shrink-0 text-[#B18A50]" />
                </a>
              ))}
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
