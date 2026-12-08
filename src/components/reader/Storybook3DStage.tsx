import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { BookOpen, Sparkles } from 'lucide-react'
import { useState } from 'react'
import type { InteractiveObject as InteractiveObjectType, Story, StoryPage } from '../../types'
import { playSound } from '../../utils/soundEffects'
import { StoryIllustration } from '../story/StoryIllustration'

type Storybook3DStageProps = {
  story: Story
  page: StoryPage
  direction: number
  isBookClosed: boolean
  isZoomed: boolean
  isMuted: boolean
  isNarrating: boolean
  onOpenBook: () => void
  onDiscoverObject?: (object: InteractiveObjectType) => void
}

export function Storybook3DStage({
  story,
  page,
  direction,
  isBookClosed,
  isZoomed,
  isMuted,
  isNarrating,
  onOpenBook,
  onDiscoverObject,
}: Storybook3DStageProps) {
  const shouldReduceMotion = useReducedMotion()
  const [activeObjectId, setActiveObjectId] = useState<string | null>(null)

  const discoverObject = (object: InteractiveObjectType) => {
    const animationType = object.animation || object.animationType || 'glow'
    playSound(object.sound || animationType, isMuted)
    setActiveObjectId(object.id)
    onDiscoverObject?.(object)
    window.setTimeout(() => {
      setActiveObjectId((activeId) => (activeId === object.id ? null : activeId))
    }, 1400)
  }

  return (
    <div
      aria-label={`Illustrated story scene: ${page.illustrationAlt}`}
      className="absolute inset-0 overflow-hidden select-none pointer-events-none bg-[#121536]"
    >
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_68%_45%,rgba(104,87,175,0.42),transparent_58%),linear-gradient(145deg,#10132f_0%,#202451_55%,#11142f_100%)]" />
      <div className="absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-black/25 to-transparent" />

      <div className="absolute inset-x-0 top-[9%] bottom-[44%] flex items-center justify-center px-4 sm:px-8 md:left-[32%] md:right-[3%] md:top-[13%] md:bottom-[17%] md:px-0">
        <AnimatePresence mode="wait">
          {isBookClosed ? (
            <motion.div
              key="closed-book"
              initial={{ opacity: 0, scale: 0.94, rotate: -2 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: shouldReduceMotion ? 0 : 0.35 }}
              className="pointer-events-auto relative flex aspect-[5/4] w-[min(100%,50rem,85dvh)] items-center justify-center overflow-hidden rounded-[2rem] border-[10px] border-[#9d6c3e] bg-gradient-to-br from-[#845334] via-[#633d37] to-[#352345] p-8 text-center shadow-[0_28px_70px_-20px_rgba(0,0,0,0.75)] sm:border-[14px]"
            >
              <div className="absolute inset-3 rounded-[1.4rem] border border-amber-200/50 sm:inset-4" />
              <div className="relative flex max-w-md flex-col items-center gap-4 text-amber-50">
                <BookOpen className="h-10 w-10 text-amber-200" aria-hidden />
                <h2 className="font-display text-2xl font-bold drop-shadow sm:text-4xl">
                  {story.title}
                </h2>
                <button
                  type="button"
                  onClick={onOpenBook}
                  className="gold-pill-btn inline-flex min-h-11 items-center gap-2 rounded-full px-6 py-3 font-bold text-amber-100"
                >
                  <Sparkles className="h-4 w-4 text-amber-300" aria-hidden />
                  Open the book
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key={page.id}
              initial={
                shouldReduceMotion
                  ? false
                  : {
                      opacity: 0,
                      x: direction > 0 ? 70 : -70,
                      rotate: direction > 0 ? 3 : -3,
                      scale: 0.9,
                    }
              }
              animate={{ opacity: 1, x: 0, rotate: 0, scale: 1 }}
              exit={
                shouldReduceMotion
                  ? { opacity: 0 }
                  : {
                      opacity: 0,
                      x: direction > 0 ? -70 : 70,
                      rotate: direction > 0 ? -3 : 3,
                      scale: 0.96,
                    }
              }
              transition={
                shouldReduceMotion
                  ? { duration: 0.15 }
                  : { type: 'spring', stiffness: 150, damping: 20 }
              }
              className="relative aspect-[5/4] w-[min(100%,56rem,85dvh)] overflow-hidden rounded-[1.75rem] border border-white/25 bg-indigo-950/30 shadow-[0_24px_70px_-24px_rgba(0,0,0,0.8),0_0_40px_rgba(192,168,255,0.16)] ring-1 ring-white/10"
            >
              <motion.div
                className="h-full w-full"
                animate={
                  shouldReduceMotion
                    ? { scale: isZoomed ? 1.12 : 1 }
                    : isZoomed
                      ? { scale: 1.12 }
                      : isNarrating
                        ? { scale: [1, 1.035, 1], y: [0, -4, 0] }
                        : { scale: [1, 1.008, 1], y: [0, -1, 0] }
                }
                transition={
                  shouldReduceMotion || isZoomed
                    ? { duration: 0.3 }
                    : isNarrating
                      ? { duration: 3.2, repeat: Infinity, ease: 'easeInOut' }
                      : { duration: 6, repeat: Infinity, ease: 'easeInOut' }
                }
              >
                <StoryIllustration
                  storyId={story.id}
                  pageNumber={page.pageNumber}
                  className="h-full w-full object-contain"
                />
              </motion.div>
              <div className="pointer-events-none absolute inset-0 rounded-[1.75rem] ring-1 ring-inset ring-white/10" />

              {page.interactiveObjects?.map((object) => {
                const x = object.position?.x ?? object.x
                const y = object.position?.y ?? object.y
                const isActive = activeObjectId === object.id
                return (
                  <motion.button
                    key={`${page.id}-${object.id}`}
                    type="button"
                    aria-label={`${object.label}${object.hint ? ` — ${object.hint}` : ''}`}
                    aria-pressed={isActive}
                    onClick={() => discoverObject(object)}
                    whileHover={shouldReduceMotion ? undefined : { scale: 1.12 }}
                    whileTap={shouldReduceMotion ? undefined : { scale: 0.9 }}
                    animate={isActive || shouldReduceMotion ? undefined : { y: [0, -4, 0] }}
                    transition={
                      isActive || shouldReduceMotion
                        ? undefined
                        : { duration: 2.2, repeat: Infinity, ease: 'easeInOut' }
                    }
                    style={{ left: `${x}%`, top: `${y}%`, transform: 'translate(-50%, -50%)' }}
                    className="pointer-events-auto absolute flex h-11 w-11 items-center justify-center rounded-full border-2 border-amber-200/80 bg-indigo-950/60 text-amber-200 shadow-[0_0_22px_rgba(251,191,36,0.5)] backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-amber-200 sm:h-12 sm:w-12"
                  >
                    <Sparkles className="h-5 w-5" aria-hidden />
                    <AnimatePresence>
                      {isActive && (
                        <motion.span
                          initial={{ opacity: 0, y: 6, scale: 0.9 }}
                          animate={{ opacity: 1, y: -12, scale: 1 }}
                          exit={{ opacity: 0, y: -18 }}
                          className="absolute bottom-full whitespace-nowrap rounded-full bg-indigo-950/90 px-3 py-1 text-xs font-bold text-amber-100 shadow-lg"
                        >
                          {object.label}!
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </motion.button>
                )
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
