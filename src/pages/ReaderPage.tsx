import { AnimatePresence, motion } from 'framer-motion'
import { BookOpenCheck, Sparkles, Trophy } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { EmptyState } from '../components/common/EmptyState'
import { NarrationControl } from '../components/reader/NarrationControl'
import { ParchmentStoryCard } from '../components/reader/ParchmentStoryCard'
import { ReaderHeader } from '../components/reader/ReaderHeader'
import { ReaderNavigation } from '../components/reader/ReaderNavigation'
import { Storybook3DStage } from '../components/reader/Storybook3DStage'
import { Button } from '../components/ui/Button'
import { saveReadingProgress } from '../hooks/useContinueReading'
import { useStory } from '../hooks/useStory'
import type { InteractiveObject } from '../types'
import { playBookCoverSound, playPageTurnSound } from '../utils/soundEffects'
import { stopSpeech } from '../utils/textToSpeech'

export function ReaderPage() {
  const { storyId } = useParams<{ storyId: string }>()
  const story = useStory(storyId)

  if (!story) {
    return (
      <div className="w-screen h-screen fixed inset-0 z-50 bg-[#121536] flex items-center justify-center p-6 text-slate-100">
        <EmptyState
          icon={<BookOpenCheck className="h-8 w-8 text-amber-400" aria-hidden />}
          title="This book isn’t on the shelf"
          description="Check the story link or return to the library to choose another tale."
          action={
            <Button to="/" variant="secondary">
              Return Home
            </Button>
          }
        />
      </div>
    )
  }

  return <ReaderSession key={story.id} story={story} />
}

function ReaderSession({ story }: { story: NonNullable<ReturnType<typeof useStory>> }) {
  const navigate = useNavigate()

  const [currentPageIndex, setCurrentPageIndex] = useState(0)
  const [direction, setDirection] = useState(1)
  const [isMuted, setIsMuted] = useState(false)
  const [isFinished, setIsFinished] = useState(false)
  const [isBookClosed, setIsBookClosed] = useState(false)
  const [isZoomed, setIsZoomed] = useState(false)
  const [textSize, setTextSize] = useState<'normal' | 'large'>('normal')
  const [readingMode, setReadingMode] = useState<'listen' | 'self'>('listen')
  const [isNarrating, setIsNarrating] = useState(false)
  const [activeCharIndex, setActiveCharIndex] = useState<number | null>(null)
  const [discoveryMessage, setDiscoveryMessage] = useState<string | null>(null)
  const [discoveredCount, setDiscoveredCount] = useState(0)

  const discoveredSetRef = useRef<Set<string>>(new Set())
  const discoveryTimerRef = useRef<number | null>(null)
  const touchStartX = useRef<number | null>(null)
  const touchEndX = useRef<number | null>(null)

  // Save reading progress when page changes
  useEffect(() => {
    saveReadingProgress(story.id, currentPageIndex + 1, story.pages.length)
  }, [story.id, story.pages.length, currentPageIndex])

  // Stop speech and timers on unmount
  useEffect(() => {
    return () => {
      stopSpeech()
      if (discoveryTimerRef.current !== null) {
        window.clearTimeout(discoveryTimerRef.current)
      }
    }
  }, [])

  const handleSelectPage = useCallback(
    (index: number) => {
      if (!story) return
      if (index < 0 || index >= story.pages.length) return
      stopSpeech()
      setIsNarrating(false)
      setActiveCharIndex(null)
      setDirection(index >= currentPageIndex ? 1 : -1)
      setCurrentPageIndex(index)
      setIsFinished(false)
      setIsBookClosed(false)
      setDiscoveryMessage(null)
      playPageTurnSound(isMuted)
    },
    [story, currentPageIndex, isMuted],
  )

  const handleNextPage = useCallback(() => {
    if (!story || isBookClosed) return
    stopSpeech()
    setIsNarrating(false)
    setActiveCharIndex(null)
    setDiscoveryMessage(null)

    if (currentPageIndex < story.pages.length - 1) {
      setDirection(1)
      setCurrentPageIndex((prev) => prev + 1)
      playPageTurnSound(isMuted)
    } else {
      setIsFinished(true)
      playBookCoverSound(isMuted)
    }
  }, [story, currentPageIndex, isBookClosed, isMuted])

  const handlePrevPage = useCallback(() => {
    if (!story || isBookClosed) return
    stopSpeech()
    setIsNarrating(false)
    setActiveCharIndex(null)
    setDiscoveryMessage(null)

    if (isFinished) {
      setIsFinished(false)
      playPageTurnSound(isMuted)
      return
    }

    if (currentPageIndex > 0) {
      setDirection(-1)
      setCurrentPageIndex((prev) => prev - 1)
      setIsFinished(false)
      playPageTurnSound(isMuted)
    }
  }, [story, currentPageIndex, isFinished, isBookClosed, isMuted])

  const handleToggleBookClosed = useCallback(() => {
    stopSpeech()
    setIsNarrating(false)
    setActiveCharIndex(null)
    setIsZoomed(false)
    setIsBookClosed((prev) => {
      playBookCoverSound(isMuted)
      return !prev
    })
  }, [isMuted])

  const handleExit = useCallback(() => {
    stopSpeech()
    navigate('/')
  }, [navigate])

  const handleToggleMute = useCallback(() => {
    setIsMuted((prev) => !prev)
  }, [])

  const handleDiscoverObject = useCallback((obj: InteractiveObject) => {
    if (!discoveredSetRef.current.has(obj.id)) {
      discoveredSetRef.current.add(obj.id)
      setDiscoveredCount(discoveredSetRef.current.size)
    }
    setDiscoveryMessage(`✨ You found ${obj.label}!`)
    if (discoveryTimerRef.current !== null) {
      window.clearTimeout(discoveryTimerRef.current)
    }
    discoveryTimerRef.current = window.setTimeout(() => {
      setDiscoveryMessage(null)
    }, 2600)
  }, [])

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        document.activeElement &&
        ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)
      ) {
        return
      }

      switch (e.key) {
        case 'ArrowRight':
        case ' ':
          e.preventDefault()
          handleNextPage()
          break
        case 'ArrowLeft':
          e.preventDefault()
          handlePrevPage()
          break
        case 'Escape':
          e.preventDefault()
          if (isZoomed) {
            setIsZoomed(false)
          } else {
            handleExit()
          }
          break
        case 'm':
        case 'M':
          e.preventDefault()
          handleToggleMute()
          break
        case 'z':
        case 'Z':
          e.preventDefault()
          setIsZoomed((prev) => !prev)
          break
        default:
          break
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [handleNextPage, handlePrevPage, handleExit, handleToggleMute, isZoomed])

  // Swipe support on touch devices
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.targetTouches[0].clientX
    touchEndX.current = null
  }

  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndX.current = e.targetTouches[0].clientX
  }

  const handleTouchEnd = () => {
    if (!touchStartX.current || !touchEndX.current) return
    const deltaX = touchStartX.current - touchEndX.current
    if (deltaX > 55) {
      handleNextPage()
    } else if (deltaX < -55) {
      handlePrevPage()
    }
    touchStartX.current = null
    touchEndX.current = null
  }

  const currentPage = story.pages[currentPageIndex] || story.pages[0]
  const firstHint = currentPage.interactiveObjects?.[0]?.hint

  return (
    <div
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      className="fixed inset-0 z-50 w-screen h-[100dvh] min-h-[100dvh] max-h-[100dvh] bg-[#121536] text-slate-100 flex flex-col justify-between overflow-hidden font-sans"
    >
      {/* Full-viewport animated story illustration */}
      <Storybook3DStage
        story={story}
        page={currentPage}
        direction={direction}
        isBookClosed={isBookClosed}
        isZoomed={isZoomed}
        isMuted={isMuted}
        isNarrating={isNarrating}
        onOpenBook={() => {
          setIsBookClosed(false)
          playBookCoverSound(isMuted)
        }}
        onDiscoverObject={handleDiscoverObject}
      />

      {/* Top Floating Nursery HUD */}
      <ReaderHeader
        story={story}
        currentPageIndex={currentPageIndex}
        totalPages={story.pages.length}
        isFinished={isFinished}
        isMuted={isMuted}
        isZoomed={isZoomed}
        textSize={textSize}
        onToggleMute={handleToggleMute}
        onToggleZoom={() => setIsZoomed((prev) => !prev)}
        onToggleTextSize={() =>
          setTextSize((prev) => (prev === 'normal' ? 'large' : 'normal'))
        }
        onSelectPage={handleSelectPage}
        onExit={handleExit}
      />

      {/* Middle Story Overlay Layer (Left Parchment Card on Desktop, Bottom Sheet on Mobile) */}
      <main className="relative z-30 flex-1 min-h-0 flex flex-col justify-end md:justify-center pointer-events-none px-3 sm:px-6 lg:px-10 py-2">
        <AnimatePresence mode="wait">
          {isFinished ? (
            <motion.div
              key="completion"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="pointer-events-auto mx-auto my-auto w-full max-w-md"
            >
              <StoryCompletionCard
                storyTitle={story.title}
                discoveredCount={discoveredCount}
                onReplay={() => {
                  setIsFinished(false)
                  setIsBookClosed(false)
                  setCurrentPageIndex(0)
                  playBookCoverSound(isMuted)
                }}
                onExit={handleExit}
              />
            </motion.div>
          ) : !isBookClosed ? (
            <div
              key="parchment-overlay"
              className="w-full md:w-[390px] lg:w-[440px] max-h-[38dvh] md:max-h-[68dvh] pointer-events-auto flex flex-col"
            >
              <ParchmentStoryCard
                page={currentPage}
                totalPages={story.pages.length}
                textSize={textSize}
                activeCharIndex={activeCharIndex}
                readingMode={readingMode}
                onSelfReadNext={handleNextPage}
              />
            </div>
          ) : null}
        </AnimatePresence>
      </main>

      {/* Bottom TaleBloom-Style Storybook Controls Dock */}
      {!isFinished && (
        <ReaderNavigation
          currentPageIndex={currentPageIndex}
          totalPages={story.pages.length}
          isBookClosed={isBookClosed}
          readingMode={readingMode}
          hintText={firstHint}
          discoveryMessage={discoveryMessage}
          onPrevPage={handlePrevPage}
          onNextPage={handleNextPage}
          onToggleBookClosed={handleToggleBookClosed}
          onChangeReadingMode={(mode) => {
            setReadingMode(mode)
            if (mode === 'self') {
              stopSpeech()
              setIsNarrating(false)
              setActiveCharIndex(null)
            }
          }}
          narrationControl={
            <NarrationControl
              audioSrc={currentPage.narrationAudio}
              textToRead={currentPage.text}
              isActive={!isFinished && !isBookClosed && readingMode === 'listen'}
              onStateChange={setIsNarrating}
              onCharIndexChange={setActiveCharIndex}
            />
          }
        />
      )}
    </div>
  )
}

function StoryCompletionCard({
  storyTitle,
  discoveredCount,
  onReplay,
  onExit,
}: {
  storyTitle: string
  discoveredCount: number
  onReplay: () => void
  onExit: () => void
}) {
  return (
    <div className="parchment-card p-7 sm:p-10 rounded-[2rem] text-center space-y-5 text-[#1b1f4a]">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-amber-400/25 border-2 border-amber-500 text-amber-700 shadow-inner">
        <Trophy className="h-8 w-8" aria-hidden />
      </div>

      <div className="space-y-2">
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1b1f4a]">
          The End!
        </h2>
        <p className="font-story text-sm sm:text-base text-[#494364]">
          You finished reading{' '}
          <span className="font-bold text-[#1b1f4a]">&ldquo;{storyTitle}&rdquo;</span>.
          {discoveredCount > 0
            ? ` You discovered ${discoveredCount} magical ${discoveredCount === 1 ? 'surprise' : 'surprises'}!`
            : ' Wonderful reading!'}
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 justify-center pt-1">
        <button
          type="button"
          onClick={onReplay}
          className="gold-pill-btn inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full text-amber-100 font-bold text-sm cursor-pointer min-h-[44px] transition-transform hover:scale-105"
        >
          <Sparkles className="w-4 h-4 text-amber-300" aria-hidden />
          <span>Read Again</span>
        </button>

        <button
          type="button"
          onClick={onExit}
          className="inline-flex items-center justify-center px-5 py-3 rounded-full bg-white/75 hover:bg-white text-[#252a64] font-bold text-sm border border-amber-900/20 shadow-sm transition-colors cursor-pointer min-h-[44px]"
        >
          Back to Library
        </button>
      </div>
    </div>
  )
}
