import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Book, BookOpen, Ear, Hand, Sparkles } from 'lucide-react'
import type { ReactNode } from 'react'

type ReaderNavigationProps = {
  currentPageIndex: number
  totalPages: number
  isBookClosed: boolean
  readingMode: 'listen' | 'self'
  hintText?: string
  discoveryMessage?: string | null
  narrationControl: ReactNode
  onPrevPage: () => void
  onNextPage: () => void
  onToggleBookClosed: () => void
  onChangeReadingMode: (mode: 'listen' | 'self') => void
}

export function ReaderNavigation({
  currentPageIndex,
  totalPages,
  isBookClosed,
  readingMode,
  hintText,
  discoveryMessage,
  narrationControl,
  onPrevPage,
  onNextPage,
  onToggleBookClosed,
  onChangeReadingMode,
}: ReaderNavigationProps) {
  const isFirstPage = currentPageIndex === 0
  const isLastPage = currentPageIndex === totalPages - 1
  const activeHint = discoveryMessage || hintText

  return (
    <footer className="relative z-40 w-full px-3 pb-3 pt-1 sm:px-6 sm:pb-4 pointer-events-none">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-2.5">
        {/* Left Spacer on Desktop to keep center controls balanced */}
        <div className="hidden md:flex items-center gap-2 min-w-[220px]">
          <span className="text-xs font-medium text-amber-100/70 bg-[#14183c]/65 px-3 py-1.5 rounded-full border border-amber-300/20 backdrop-blur-md">
            Drag scene to tilt · ← → to flip
          </span>
        </div>

        {/* Center: Circular Prev/Next + Primary Narration Pill + Mode Bar */}
        <div className="pointer-events-auto flex flex-col items-center gap-2">
          <div className="flex items-center gap-3">
            <motion.button
              type="button"
              onClick={onPrevPage}
              disabled={isFirstPage || isBookClosed}
              whileHover={!isFirstPage && !isBookClosed ? { scale: 1.08 } : undefined}
              whileTap={!isFirstPage && !isBookClosed ? { scale: 0.92 } : undefined}
              aria-label="Previous page"
              title="Previous page"
              className={`gold-pill-btn w-11 h-11 sm:w-12 sm:h-12 rounded-full flex items-center justify-center transition-opacity cursor-pointer focus:outline-none focus:ring-2 focus:ring-amber-300 ${
                isFirstPage || isBookClosed
                  ? 'opacity-35 cursor-not-allowed'
                  : 'text-amber-100'
              }`}
            >
              <ArrowLeft className="w-5 h-5 text-amber-200" aria-hidden />
            </motion.button>

            {narrationControl}

            <motion.button
              type="button"
              onClick={onNextPage}
              disabled={isBookClosed}
              whileHover={!isBookClosed ? { scale: 1.08 } : undefined}
              whileTap={!isBookClosed ? { scale: 0.92 } : undefined}
              aria-label={isLastPage ? 'Finish story' : 'Next page'}
              title={isLastPage ? 'Finish story' : 'Next page'}
              className={`gold-pill-btn w-11 h-11 sm:w-12 sm:h-12 rounded-full flex items-center justify-center transition-opacity cursor-pointer focus:outline-none focus:ring-2 focus:ring-amber-300 ${
                isBookClosed ? 'opacity-35 cursor-not-allowed' : 'text-amber-100'
              }`}
            >
              <ArrowRight className="w-5 h-5 text-amber-200" aria-hidden />
            </motion.button>
          </div>

          {/* TaleBloom-style Secondary Mode Bar */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={onToggleBookClosed}
              className="gold-pill-btn inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] sm:text-xs font-bold text-amber-100 cursor-pointer transition-transform hover:scale-105"
            >
              {isBookClosed ? (
                <>
                  <BookOpen className="w-3.5 h-3.5 text-amber-300" aria-hidden />
                  <span>Open book</span>
                </>
              ) : (
                <>
                  <Book className="w-3.5 h-3.5 text-amber-300" aria-hidden />
                  <span>Close book</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => onChangeReadingMode('listen')}
              aria-pressed={readingMode === 'listen'}
              className={`gold-pill-btn inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] sm:text-xs font-bold cursor-pointer transition-all hover:scale-105 ${
                readingMode === 'listen'
                  ? 'ring-2 ring-amber-300 text-amber-200'
                  : 'text-amber-100/75'
              }`}
            >
              <Ear className="w-3.5 h-3.5 text-amber-300" aria-hidden />
              <span>Read to me</span>
            </button>

            <button
              type="button"
              onClick={() => onChangeReadingMode('self')}
              aria-pressed={readingMode === 'self'}
              className={`gold-pill-btn inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] sm:text-xs font-bold cursor-pointer transition-all hover:scale-105 ${
                readingMode === 'self'
                  ? 'ring-2 ring-amber-300 text-amber-200'
                  : 'text-amber-100/75'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-300" aria-hidden />
              <span>I&apos;ll read</span>
            </button>
          </div>
        </div>

        {/* Right: Stitched Lavender Interactive Discovery Hint Pill */}
        <div className="min-w-[220px] flex justify-center md:justify-end pointer-events-auto">
          <AnimatePresence mode="wait">
            {activeHint && !isBookClosed && (
              <motion.div
                key={activeHint}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className="stitched-hint-pill rounded-full p-1 max-w-xs"
              >
                <div className="stitched-hint-inner rounded-full px-3.5 py-1.5 flex items-center gap-2 text-xs font-semibold text-amber-50">
                  <Hand className="w-3.5 h-3.5 text-amber-200 shrink-0" aria-hidden />
                  <span className="truncate">{activeHint}</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </footer>
  )
}
