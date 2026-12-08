import { motion } from 'framer-motion'
import { Heart, Star, Trophy, Type, Volume2, VolumeX, X, ZoomIn, ZoomOut } from 'lucide-react'
import { useFavorites } from '../../hooks/useFavorites'
import type { Story } from '../../types'

type ReaderHeaderProps = {
  story: Story
  currentPageIndex: number
  totalPages: number
  isFinished: boolean
  isMuted: boolean
  isZoomed: boolean
  textSize: 'normal' | 'large'
  onToggleMute: () => void
  onToggleZoom: () => void
  onToggleTextSize: () => void
  onSelectPage: (index: number) => void
  onExit: () => void
}

export function ReaderHeader({
  story,
  currentPageIndex,
  totalPages,
  isFinished,
  isMuted,
  isZoomed,
  textSize,
  onToggleMute,
  onToggleZoom,
  onToggleTextSize,
  onSelectPage,
  onExit,
}: ReaderHeaderProps) {
  const { isFavorite, toggleFavorite } = useFavorites()
  const favorited = isFavorite(story.id)

  return (
    <header className="relative z-40 px-3 py-2.5 sm:px-6 sm:py-3.5 bg-gradient-to-b from-[#0b0e28]/80 via-[#0b0e28]/40 to-transparent text-slate-100 pointer-events-none">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
        {/* Left: Exit Pill + Story Title */}
        <div className="flex items-center gap-2.5 pointer-events-auto min-w-0">
          <button
            type="button"
            onClick={onExit}
            aria-label="Exit story reader"
            title="Exit Story Reader"
            className="gold-pill-btn inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-amber-100 text-xs sm:text-sm font-bold transition-transform hover:scale-105 active:scale-95 focus:outline-none focus:ring-2 focus:ring-amber-300 min-h-[42px] cursor-pointer"
          >
            <X className="w-4 h-4 text-amber-300" aria-hidden />
            <span className="hidden sm:inline">Library</span>
          </button>

          <div className="hidden sm:flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#171b46]/75 border border-amber-300/35 backdrop-blur-md shadow-md min-w-0">
            <img src="/logo-mark.png" alt="" className="h-5 w-5 object-contain shrink-0" />
            <h1 className="font-display text-sm md:text-base font-bold text-amber-100 truncate max-w-[180px] lg:max-w-[260px]">
              {story.title}
            </h1>
          </div>
        </div>

        {/* Center: TaleBloom-style Star-Dot Progress Bar */}
        <nav
          aria-label="Story page progress"
          className="pointer-events-auto hidden md:flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#171b46]/80 border border-amber-300/35 backdrop-blur-md shadow-lg"
        >
          {Array.from({ length: totalPages }).map((_, idx) => {
            const isCurrent = !isFinished && idx === currentPageIndex
            const isVisited = isFinished || idx <= currentPageIndex
            return (
              <button
                key={idx}
                type="button"
                onClick={() => onSelectPage(idx)}
                aria-label={`Go to page ${idx + 1}`}
                aria-current={isCurrent ? 'page' : undefined}
                title={`Page ${idx + 1}`}
                className="p-1 rounded-full focus:outline-none focus:ring-2 focus:ring-amber-300 cursor-pointer transition-transform hover:scale-125"
              >
                <motion.span
                  animate={{ scale: isCurrent ? 1.25 : 1 }}
                  transition={{ type: 'spring', stiffness: 360, damping: 24 }}
                  className="flex items-center justify-center"
                >
                  <Star
                    className={`w-4 h-4 transition-colors ${
                      isCurrent
                        ? 'text-amber-300 fill-amber-300 drop-shadow-[0_0_8px_rgba(253,224,71,0.9)]'
                        : isVisited
                          ? 'text-amber-400/80 fill-amber-400/60'
                          : 'text-slate-400/60 fill-slate-600/20'
                    }`}
                    aria-hidden
                  />
                </motion.span>
              </button>
            )
          })}
          <span className="mx-0.5 text-amber-300/40" aria-hidden>
            ·
          </span>
          <span
            title="The End"
            className={`p-1 rounded-full ${
              isFinished
                ? 'text-amber-300 drop-shadow-[0_0_8px_rgba(253,224,71,0.9)]'
                : 'text-slate-400/50'
            }`}
          >
            <Trophy className="w-4 h-4" aria-hidden />
          </span>
        </nav>

        {/* Right: Look Closer, Text Size, Sound, Favorite */}
        <div className="flex items-center gap-1.5 sm:gap-2 pointer-events-auto">
          <button
            type="button"
            onClick={onToggleZoom}
            aria-label={isZoomed ? 'Zoom out book view' : 'Look closer at 3D book'}
            aria-pressed={isZoomed}
            title={isZoomed ? 'Zoom Out' : 'Look Closer'}
            className={`gold-pill-btn p-2.5 rounded-full flex items-center justify-center min-w-[42px] min-h-[42px] cursor-pointer transition-transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-amber-300 ${
              isZoomed ? 'ring-2 ring-amber-300 text-amber-300' : 'text-amber-100'
            }`}
          >
            {isZoomed ? (
              <ZoomOut className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden />
            ) : (
              <ZoomIn className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden />
            )}
          </button>

          <button
            type="button"
            onClick={onToggleTextSize}
            aria-label={textSize === 'large' ? 'Switch to normal text size' : 'Switch to large text size'}
            aria-pressed={textSize === 'large'}
            title={textSize === 'large' ? 'Normal Text Size' : 'Large Text Size'}
            className={`gold-pill-btn px-2.5 py-2 rounded-full flex items-center gap-1 min-w-[42px] min-h-[42px] justify-center cursor-pointer transition-transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-amber-300 ${
              textSize === 'large' ? 'ring-2 ring-amber-300 text-amber-300' : 'text-amber-100'
            }`}
          >
            <Type className="w-4 h-4" aria-hidden />
            <span className="text-[11px] font-bold hidden sm:inline">
              {textSize === 'large' ? 'Lg' : 'Aa'}
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={isMuted ? 'Unmute sound effects' : 'Mute sound effects'}
            aria-pressed={isMuted}
            title={isMuted ? 'Unmute Sound Effects' : 'Mute Sound Effects'}
            className="gold-pill-btn p-2.5 rounded-full flex items-center justify-center min-w-[42px] min-h-[42px] cursor-pointer transition-transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-amber-300"
          >
            {isMuted ? (
              <VolumeX className="w-4 h-4 sm:w-5 sm:h-5 text-rose-300" aria-hidden />
            ) : (
              <Volume2 className="w-4 h-4 sm:w-5 sm:h-5 text-amber-200" aria-hidden />
            )}
          </button>

          <button
            type="button"
            onClick={() => toggleFavorite(story.id)}
            aria-label={
              favorited
                ? `Remove ${story.title} from favorites`
                : `Add ${story.title} to favorites`
            }
            aria-pressed={favorited}
            title={favorited ? 'Favorited' : 'Add to Favorites'}
            className="gold-pill-btn p-2.5 rounded-full flex items-center justify-center min-w-[42px] min-h-[42px] cursor-pointer transition-transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-amber-300"
          >
            <Heart
              className={`w-4 h-4 sm:w-5 sm:h-5 ${
                favorited ? 'fill-rose-400 text-rose-400' : 'text-amber-100'
              }`}
              aria-hidden
            />
          </button>
        </div>
      </div>
    </header>
  )
}
