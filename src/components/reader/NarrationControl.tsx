import { motion } from 'framer-motion'
import { Pause, Play, Volume2, VolumeX } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { speakText, stopSpeech } from '../../utils/textToSpeech'

type NarrationControlProps = {
  audioSrc?: string
  textToRead?: string
  onStateChange?: (isPlaying: boolean) => void
  onCharIndexChange?: (charIndex: number | null) => void
  className?: string
  isActive?: boolean
  compact?: boolean
}

export function NarrationControl({
  audioSrc,
  textToRead,
  onStateChange,
  onCharIndexChange,
  className = '',
  isActive = true,
  compact = false,
}: NarrationControlProps) {
  const [isPlaying, setIsPlaying] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [audioError, setAudioError] = useState(false)
  const [isUsingSpeechFallback, setIsUsingSpeechFallback] = useState(false)

  const [prevAudioSrc, setPrevAudioSrc] = useState(audioSrc)
  const [prevText, setPrevText] = useState(textToRead)
  const [prevIsActive, setPrevIsActive] = useState(isActive)

  const audioRef = useRef<HTMLAudioElement | null>(null)
  const speechFallbackTimerRef = useRef<number | null>(null)

  const clearSpeechTimer = () => {
    if (speechFallbackTimerRef.current !== null) {
      window.clearInterval(speechFallbackTimerRef.current)
      speechFallbackTimerRef.current = null
    }
  }

  // Stop audio immediately when component becomes inactive
  if (isActive !== prevIsActive) {
    setPrevIsActive(isActive)
    if (!isActive) {
      setIsPlaying(false)
    }
  }

  useEffect(() => {
    if (!isActive) {
      if (audioRef.current) {
        audioRef.current.pause()
        audioRef.current.currentTime = 0
      }
      clearSpeechTimer()
      stopSpeech()
      onStateChange?.(false)
      onCharIndexChange?.(null)
    }
  }, [isActive, onStateChange, onCharIndexChange])

  // Reset state when audioSrc or textToRead changes
  if (audioSrc !== prevAudioSrc || textToRead !== prevText) {
    setPrevAudioSrc(audioSrc)
    setPrevText(textToRead)
    setIsPlaying(false)
    setCurrentTime(0)
    setDuration(0)
    setAudioError(!audioSrc)
    setIsUsingSpeechFallback(false)
  }

  // Clean up and load new audio on audioSrc change
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.pause()
      audioRef.current.currentTime = 0
      audioRef.current = null
    }

    clearSpeechTimer()
    stopSpeech()
    onCharIndexChange?.(null)

    if (!audioSrc) {
      return
    }

    const audio = new Audio()
    audio.src = audioSrc
    audio.preload = 'metadata'
    audioRef.current = audio

    const handleLoadedMetadata = () => {
      if (audioRef.current) {
        setDuration(audioRef.current.duration || 0)
        setAudioError(false)
      }
    }

    const handleTimeUpdate = () => {
      if (audioRef.current) {
        const ct = audioRef.current.currentTime || 0
        const dur = audioRef.current.duration || 0
        setCurrentTime(ct)
        if (dur > 0 && textToRead) {
          const ratio = Math.min(0.99, Math.max(0, ct / dur))
          onCharIndexChange?.(Math.floor(ratio * textToRead.length))
        }
      }
    }

    const handleEnded = () => {
      setIsPlaying(false)
      setCurrentTime(0)
      onStateChange?.(false)
      onCharIndexChange?.(null)
    }

    const handleError = () => {
      setAudioError(true)
      setIsPlaying(false)
      onStateChange?.(false)
      onCharIndexChange?.(null)
    }

    const handlePause = () => {
      setIsPlaying(false)
      onStateChange?.(false)
    }

    const handlePlay = () => {
      setIsPlaying(true)
      onStateChange?.(true)
    }

    audio.addEventListener('loadedmetadata', handleLoadedMetadata)
    audio.addEventListener('timeupdate', handleTimeUpdate)
    audio.addEventListener('ended', handleEnded)
    audio.addEventListener('error', handleError)
    audio.addEventListener('pause', handlePause)
    audio.addEventListener('play', handlePlay)

    return () => {
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata)
      audio.removeEventListener('timeupdate', handleTimeUpdate)
      audio.removeEventListener('ended', handleEnded)
      audio.removeEventListener('error', handleError)
      audio.removeEventListener('pause', handlePause)
      audio.removeEventListener('play', handlePlay)
      audio.pause()
      audio.currentTime = 0
    }
  }, [audioSrc, textToRead, onStateChange, onCharIndexChange])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause()
        audioRef.current.currentTime = 0
      }
      clearSpeechTimer()
      stopSpeech()
    }
  }, [])

  const triggerSpeechFallback = () => {
    if (!textToRead) return
    setIsUsingSpeechFallback(true)
    setIsPlaying(true)
    onStateChange?.(true)

    let boundarySeen = false
    const startMs = Date.now()
    const approxDurationMs = Math.max(2000, textToRead.split(/\s+/).length * 390)

    clearSpeechTimer()
    speechFallbackTimerRef.current = window.setInterval(() => {
      if (boundarySeen) return
      const elapsed = Date.now() - startMs
      const ratio = Math.min(0.98, elapsed / approxDurationMs)
      onCharIndexChange?.(Math.floor(ratio * textToRead.length))
    }, 120)

    const success = speakText(
      textToRead,
      () => {
        clearSpeechTimer()
        setIsPlaying(false)
        setIsUsingSpeechFallback(false)
        onStateChange?.(false)
        onCharIndexChange?.(null)
      },
      () => {
        setIsPlaying(true)
      },
      (charIdx) => {
        boundarySeen = true
        onCharIndexChange?.(charIdx)
      },
    )

    if (!success) {
      clearSpeechTimer()
      setIsPlaying(false)
      setIsUsingSpeechFallback(false)
      onStateChange?.(false)
      onCharIndexChange?.(null)
    }
  }

  const togglePlay = () => {
    if (isPlaying) {
      if (isUsingSpeechFallback) {
        clearSpeechTimer()
        stopSpeech()
        setIsPlaying(false)
        onStateChange?.(false)
        onCharIndexChange?.(null)
      } else if (audioRef.current) {
        audioRef.current.pause()
      }
    } else {
      if (!audioError && audioRef.current) {
        audioRef.current.muted = isMuted
        const playPromise = audioRef.current.play()
        if (playPromise !== undefined) {
          playPromise.catch(() => {
            if (textToRead) {
              triggerSpeechFallback()
            }
          })
        }
      } else if (textToRead) {
        triggerSpeechFallback()
      }
    }
  }

  const toggleMute = (e: React.MouseEvent) => {
    e.stopPropagation()
    const nextMuted = !isMuted
    setIsMuted(nextMuted)
    if (audioRef.current) {
      audioRef.current.muted = nextMuted
    }
  }

  const progressRatio = duration > 0 ? currentTime / duration : 0
  const radius = 16
  const circumference = 2 * Math.PI * radius
  const strokeDashoffset = circumference - progressRatio * circumference

  return (
    <div
      className={`inline-flex items-center gap-2 rounded-full gold-pill-btn text-amber-50 ${
        compact ? 'px-2.5 py-1' : 'px-3.5 py-1.5'
      } ${className}`}
    >
      <motion.button
        type="button"
        onClick={togglePlay}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        aria-label={isPlaying ? 'Pause narration' : 'Read to me'}
        aria-pressed={isPlaying}
        className="relative flex items-center gap-2 cursor-pointer focus:outline-none focus:ring-2 focus:ring-amber-300 rounded-full pr-1"
      >
        <span className="relative flex items-center justify-center w-9 h-9 rounded-full bg-gradient-to-b from-amber-300 to-amber-500 text-slate-950 shadow-sm">
          {duration > 0 && !isUsingSpeechFallback && (
            <svg
              className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none"
              viewBox="0 0 40 40"
            >
              <circle
                cx="20"
                cy="20"
                r={radius}
                className="stroke-amber-950/20"
                strokeWidth="2.5"
                fill="none"
              />
              <circle
                cx="20"
                cy="20"
                r={radius}
                className="stroke-amber-950 transition-all duration-200"
                strokeWidth="2.5"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                fill="none"
              />
            </svg>
          )}
          {isPlaying ? (
            <Pause className="w-4 h-4 text-slate-950 fill-current" aria-hidden />
          ) : (
            <Play className="w-4 h-4 text-slate-950 fill-current ml-0.5" aria-hidden />
          )}
        </span>

        <span className="text-sm font-bold tracking-wide text-amber-100 select-none whitespace-nowrap">
          {isPlaying ? 'Pause story' : 'Read to me'}
        </span>
      </motion.button>

      {!compact && (
        <button
          type="button"
          onClick={toggleMute}
          aria-label={isMuted ? 'Unmute narration' : 'Mute narration'}
          title={isMuted ? 'Unmute Narration' : 'Mute Narration'}
          className="p-1.5 rounded-full text-amber-200/75 hover:text-amber-200 hover:bg-white/10 transition-colors focus:outline-none focus:ring-2 focus:ring-amber-300 cursor-pointer"
        >
          {isMuted ? (
            <VolumeX className="w-4 h-4 text-rose-300" aria-hidden />
          ) : (
            <Volume2 className="w-4 h-4 text-amber-200" aria-hidden />
          )}
        </button>
      )}
    </div>
  )
}
