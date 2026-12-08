import { AnimatePresence, motion } from 'framer-motion'
import { Check, Sparkles } from 'lucide-react'
import { useMemo, useState } from 'react'
import type { StoryPage } from '../../types'
import { speakText } from '../../utils/textToSpeech'

type ParchmentStoryCardProps = {
  page: StoryPage
  totalPages: number
  textSize: 'normal' | 'large'
  activeCharIndex: number | null
  readingMode: 'listen' | 'self'
  onSelfReadNext?: () => void
  onZoomToggle?: () => void
}

type WordToken = {
  text: string
  isWord: boolean
  start: number
  end: number
}

function tokenizeStoryText(text: string): WordToken[] {
  const tokens: WordToken[] = []
  const regex = /(\S+|\s+)/g
  let match: RegExpExecArray | null
  while ((match = regex.exec(text)) !== null) {
    const token = match[0]
    tokens.push({
      text: token,
      isWord: !/^\s+$/.test(token),
      start: match.index,
      end: match.index + token.length,
    })
  }
  return tokens
}

function GoldCornerFiligree({ position }: { position: 'tl' | 'br' }) {
  return (
    <svg
      viewBox="0 0 48 48"
      aria-hidden
      className={`pointer-events-none absolute w-8 h-8 sm:w-10 sm:h-10 text-amber-500/65 ${
        position === 'tl' ? 'top-2.5 left-2.5' : 'bottom-2.5 right-2.5 rotate-180'
      }`}
    >
      <path
        d="M4 34 C4 16, 16 4, 34 4"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M10 26 C10 15, 15 10, 26 10"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
        opacity="0.7"
      />
      <circle cx="8" cy="8" r="2.2" fill="currentColor" />
      <path
        d="M39 5 L40.5 8 L43.5 9.5 L40.5 11 L39 14 L37.5 11 L34.5 9.5 L37.5 8 Z"
        fill="currentColor"
        opacity="0.85"
      />
    </svg>
  )
}

export function ParchmentStoryCard({
  page,
  totalPages,
  textSize,
  activeCharIndex,
  readingMode,
  onSelfReadNext,
}: ParchmentStoryCardProps) {
  const [tappedWordIndex, setTappedWordIndex] = useState<number | null>(null)
  const tokens = useMemo(() => tokenizeStoryText(page.text), [page.text])

  const handleWordClick = (token: WordToken, idx: number) => {
    if (!token.isWord) return
    const clean = token.text.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '')
    if (!clean) return
    setTappedWordIndex(idx)
    speakText(clean, () => {
      setTappedWordIndex((curr) => (curr === idx ? null : curr))
    })
    window.setTimeout(() => {
      setTappedWordIndex((curr) => (curr === idx ? null : curr))
    }, 900)
  }

  return (
    <AnimatePresence mode="wait">
      <motion.article
        key={page.id}
        initial={{ opacity: 0, y: 12, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -10, scale: 0.98 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        aria-label={`Page ${page.pageNumber} of ${totalPages}`}
        className="parchment-card relative rounded-[1.75rem] px-6 py-5 sm:px-8 sm:py-7 text-[#1c204a] max-h-full overflow-y-auto"
      >
        <GoldCornerFiligree position="tl" />
        <GoldCornerFiligree position="br" />

        {/* Subtle Chapter / Page Ribbon */}
        <div className="mb-3 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 border border-amber-500/30 px-3 py-0.5 text-[11px] font-bold uppercase tracking-[0.14em] text-amber-900/80">
            <Sparkles className="w-3 h-3 text-amber-600" aria-hidden />
            Page {page.pageNumber} of {totalPages}
          </span>
          <span className="text-[11px] font-medium text-[#6f6687] hidden sm:inline">
            Tap any word to hear it
          </span>
        </div>

        {/* Interactive Word-by-Word Story Text */}
        <p
          id="page-words"
          className={`font-story text-[#1b1f4a] leading-[1.62] tracking-[0.01em] transition-all ${
            textSize === 'large'
              ? 'text-xl sm:text-2xl md:text-[1.65rem]'
              : 'text-base sm:text-lg md:text-[1.32rem]'
          }`}
        >
          {tokens.map((token, idx) => {
            if (!token.isWord) {
              return <span key={`${page.id}-s-${idx}`}>{token.text}</span>
            }

            const isSpokenActive =
              activeCharIndex !== null &&
              activeCharIndex >= token.start &&
              activeCharIndex < token.end + 1
            const isHighlighted = isSpokenActive || tappedWordIndex === idx

            return (
              <span
                key={`${page.id}-w-${idx}`}
                role="button"
                tabIndex={0}
                onClick={(e) => {
                  e.stopPropagation()
                  handleWordClick(token, idx)
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    e.stopPropagation()
                    handleWordClick(token, idx)
                  }
                }}
                className={`story-word ${isHighlighted ? 'story-word-active' : ''}`}
              >
                {token.text}
              </span>
            )
          })}
        </p>

        {/* Self-Read Mode Confirmation Pill */}
        {readingMode === 'self' && onSelfReadNext && (
          <div className="mt-4 pt-3 border-t border-amber-900/10 flex justify-end">
            <motion.button
              type="button"
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              onClick={onSelfReadNext}
              className="gold-pill-btn inline-flex items-center gap-2 px-4 py-2 rounded-full text-amber-100 text-xs sm:text-sm font-bold cursor-pointer"
            >
              <Check className="w-4 h-4 text-amber-300" aria-hidden />
              <span>{page.pageNumber === totalPages ? 'I finished it!' : 'I read it!'}</span>
            </motion.button>
          </div>
        )}
      </motion.article>
    </AnimatePresence>
  )
}
