import * as THREE from 'three'
import type { Story } from '../../types'
import type { StoryVisualTheme } from './storyTheme'

function configureTexture(
  canvas: HTMLCanvasElement,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  if (repeatX > 1 || repeatY > 1) {
    texture.wrapS = THREE.RepeatWrapping
    texture.wrapT = THREE.RepeatWrapping
    texture.repeat.set(repeatX, repeatY)
  }
  texture.anisotropy = 4
  texture.needsUpdate = true
  return texture
}

export function createWoodDeskTexture(
  theme: StoryVisualTheme,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 512
  const ctx = canvas.getContext('2d')
  if (!ctx) return configureTexture(canvas)

  const grad = ctx.createLinearGradient(0, 0, 512, 512)
  grad.addColorStop(0, theme.deskColor)
  grad.addColorStop(1, theme.deskGrain)
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 512, 512)

  // Subtle horizontal wood planks and soft brushed grain
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.035)'
  ctx.lineWidth = 1.2
  for (let i = 0; i < 68; i++) {
    const y = (i / 68) * 512
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.bezierCurveTo(160, y + ((i % 3) - 1) * 4, 340, y - ((i % 2) * 3), 512, y)
    ctx.stroke()
  }

  ctx.strokeStyle = 'rgba(0, 0, 0, 0.18)'
  ctx.lineWidth = 2
  for (let p = 1; p < 4; p++) {
    const py = p * 128
    ctx.beginPath()
    ctx.moveTo(0, py)
    ctx.lineTo(512, py)
    ctx.stroke()
  }

  return configureTexture(canvas, 3, 2)
}

export function createWallpaperTexture(
  theme: StoryVisualTheme,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 512
  const ctx = canvas.getContext('2d')
  if (!ctx) return configureTexture(canvas)

  ctx.fillStyle = theme.wallBg
  ctx.fillRect(0, 0, 512, 512)

  // Subtle vertical wallpaper stripe sheen
  ctx.fillStyle = 'rgba(255,255,255,0.03)'
  for (let x = 0; x < 512; x += 32) {
    ctx.fillRect(x, 0, 14, 512)
  }

  const drawMotif = (cx: number, cy: number, variant: number) => {
    ctx.save()
    ctx.translate(cx, cy)
    ctx.fillStyle = variant % 2 === 0 ? theme.wallPattern : theme.wallAccent
    ctx.strokeStyle = variant % 2 === 0 ? theme.wallPattern : theme.wallAccent
    ctx.globalAlpha = variant % 2 === 0 ? 0.48 : 0.36

    switch (theme.motif) {
      case 'moon':
      case 'star':
      case 'space': {
        if (variant % 2 === 0) {
          ctx.beginPath()
          for (let i = 0; i < 5; i++) {
            const a = (i * 4 * Math.PI) / 5 - Math.PI / 2
            const r = 10
            const px = Math.cos(a) * r
            const py = Math.sin(a) * r
            if (i === 0) ctx.moveTo(px, py)
            else ctx.lineTo(px, py)
          }
          ctx.closePath()
          ctx.fill()
        } else {
          ctx.beginPath()
          ctx.arc(0, 0, 10, 0, Math.PI * 2)
          ctx.fill()
          ctx.globalCompositeOperation = 'destination-out'
          ctx.beginPath()
          ctx.arc(4, -3, 8, 0, Math.PI * 2)
          ctx.fill()
        }
        break
      }
      case 'ocean':
      case 'whale': {
        ctx.lineWidth = 2.2
        ctx.beginPath()
        ctx.arc(0, 0, variant % 2 === 0 ? 9 : 6, 0, Math.PI * 2)
        ctx.stroke()
        ctx.beginPath()
        ctx.moveTo(-14, 14)
        ctx.quadraticCurveTo(-5, 8, 0, 14)
        ctx.quadraticCurveTo(5, 20, 14, 14)
        ctx.stroke()
        break
      }
      case 'seed':
      case 'forest':
      case 'tree':
      case 'garden': {
        ctx.beginPath()
        ctx.ellipse(-5, 0, 7, 12, -0.45, 0, Math.PI * 2)
        ctx.fill()
        ctx.beginPath()
        ctx.ellipse(5, 3, 6, 10, 0.5, 0, Math.PI * 2)
        ctx.fill()
        break
      }
      default: {
        ctx.beginPath()
        ctx.arc(-5, 2, 7, 0, Math.PI * 2)
        ctx.arc(4, 0, 8, 0, Math.PI * 2)
        ctx.arc(10, 4, 5, 0, Math.PI * 2)
        ctx.fill()
        break
      }
    }
    ctx.restore()
  }

  for (let row = 0; row < 6; row++) {
    for (let col = 0; col < 6; col++) {
      const offsetX = row % 2 === 0 ? 0 : 42
      drawMotif(col * 86 + offsetX + 24, row * 86 + 32, row + col)
    }
  }

  return configureTexture(canvas, 4, 2)
}

export function createBookCoverTexture(
  story: Story,
  theme: StoryVisualTheme,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 768
  canvas.height = 1024
  const ctx = canvas.getContext('2d')
  if (!ctx) return configureTexture(canvas)

  // Rich cloth-bound cover gradient
  const grad = ctx.createLinearGradient(0, 0, 768, 1024)
  grad.addColorStop(0, theme.coverColor)
  grad.addColorStop(1, theme.coverSecondary)
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 768, 1024)

  // Subtle linen weave texture
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)'
  ctx.lineWidth = 1
  for (let i = 0; i < 768; i += 6) {
    ctx.beginPath()
    ctx.moveTo(i, 0)
    ctx.lineTo(i, 1024)
    ctx.stroke()
  }

  // Spine crease shadow on the left edge
  const spineGrad = ctx.createLinearGradient(0, 0, 56, 0)
  spineGrad.addColorStop(0, 'rgba(0, 0, 0, 0.45)')
  spineGrad.addColorStop(0.6, 'rgba(255, 255, 255, 0.08)')
  spineGrad.addColorStop(1, 'rgba(0, 0, 0, 0)')
  ctx.fillStyle = spineGrad
  ctx.fillRect(0, 0, 56, 1024)

  // Ornate gold foil double border
  ctx.strokeStyle = theme.coverFoil
  ctx.lineWidth = 5
  ctx.strokeRect(48, 48, 672, 928)
  ctx.lineWidth = 2
  ctx.strokeRect(64, 64, 640, 896)

  // Corner stars
  const corners = [
    [82, 82],
    [686, 82],
    [82, 942],
    [686, 942],
  ]
  ctx.fillStyle = theme.coverFoil
  corners.forEach(([x, y]) => {
    ctx.beginPath()
    ctx.arc(x, y, 7, 0, Math.PI * 2)
    ctx.fill()
  })

  // Center medallion plaque
  ctx.fillStyle = 'rgba(13, 16, 44, 0.5)'
  ctx.beginPath()
  ctx.roundRect(110, 250, 548, 440, 36)
  ctx.fill()
  ctx.strokeStyle = theme.coverFoil
  ctx.lineWidth = 3
  ctx.stroke()

  // Edition label
  ctx.fillStyle = theme.coverFoil
  ctx.font = '600 22px "DM Sans", sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText('STORYNEST POP-UP EDITION', 384, 324)

  // Story Title (wrapped cleanly)
  ctx.fillStyle = '#fff9eb'
  ctx.font = '700 58px "Fraunces", Georgia, serif'
  const words = story.title.split(' ')
  const lines: string[] = []
  let current = ''
  for (const word of words) {
    const test = current ? `${current} ${word}` : word
    if (ctx.measureText(test).width > 470 && current) {
      lines.push(current)
      current = word
    } else {
      current = test
    }
  }
  if (current) lines.push(current)

  const startY = 420 - ((lines.length - 1) * 68) / 2
  lines.forEach((line, idx) => {
    ctx.fillText(line, 384, startY + idx * 72)
  })

  // Subtitle
  if (story.subtitle) {
    ctx.fillStyle = 'rgba(255, 245, 214, 0.82)'
    ctx.font = 'italic 28px "Fraunces", Georgia, serif'
    ctx.fillText(story.subtitle, 384, startY + lines.length * 72 + 24)
  }

  // Bottom star emblem
  ctx.fillStyle = theme.coverFoil
  ctx.font = '600 24px "DM Sans", sans-serif'
  ctx.fillText(`✦  Ages ${story.ageRange}  ·  ${story.pages.length} Pages  ✦`, 384, 865)

  return configureTexture(canvas)
}

export function createSpreadGroundTexture(
  theme: StoryVisualTheme,
  pageNumber: number,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 768
  const ctx = canvas.getContext('2d')
  if (!ctx) return configureTexture(canvas)

  // Warm parchment paper spread base
  const paperGrad = ctx.createRadialGradient(512, 384, 60, 512, 384, 680)
  paperGrad.addColorStop(0, theme.groundLight)
  paperGrad.addColorStop(1, theme.groundEdge)
  ctx.fillStyle = paperGrad
  ctx.fillRect(0, 0, 1024, 768)

  // Soft illustrated meadow/stage vignette along lower spread
  const stageGrad = ctx.createRadialGradient(512, 500, 40, 512, 520, 460)
  stageGrad.addColorStop(0, `${theme.wallAccent}28`)
  stageGrad.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = stageGrad
  ctx.fillRect(0, 0, 1024, 768)

  // Delicate outer page trim border
  ctx.strokeStyle = 'rgba(130, 105, 68, 0.18)'
  ctx.lineWidth = 2
  ctx.strokeRect(26, 24, 972, 720)

  // Subtle botanical/storybook corner accents
  ctx.fillStyle = `${theme.wallAccent}45`
  const corners = [
    [54, 52],
    [970, 52],
    [54, 716],
    [970, 716],
  ]
  corners.forEach(([x, y]) => {
    ctx.beginPath()
    ctx.arc(x, y, 5, 0, Math.PI * 2)
    ctx.fill()
  })

  // Center spine gutter crease shadow (crucial for realistic open book!)
  const gutterGrad = ctx.createLinearGradient(472, 0, 552, 0)
  gutterGrad.addColorStop(0, 'rgba(60, 42, 24, 0)')
  gutterGrad.addColorStop(0.45, 'rgba(60, 42, 24, 0.16)')
  gutterGrad.addColorStop(0.5, 'rgba(42, 28, 16, 0.28)')
  gutterGrad.addColorStop(0.55, 'rgba(60, 42, 24, 0.15)')
  gutterGrad.addColorStop(1, 'rgba(60, 42, 24, 0)')
  ctx.fillStyle = gutterGrad
  ctx.fillRect(472, 0, 80, 768)

  // Subtle printed page numbers on bottom corners
  ctx.fillStyle = 'rgba(84, 68, 48, 0.55)'
  ctx.font = '600 18px "Fraunces", Georgia, serif'
  ctx.textAlign = 'left'
  ctx.fillText(`${pageNumber * 2 - 1}`, 48, 724)
  ctx.textAlign = 'right'
  ctx.fillText(`${pageNumber * 2}`, 976, 724)

  return configureTexture(canvas)
}

export function createBookmarkTexture(
  currentPageIndex: number,
  totalPages: number,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 220
  canvas.height = 680
  const ctx = canvas.getContext('2d')
  if (!ctx) return configureTexture(canvas)

  // Cream heavy cardstock bookmark
  ctx.fillStyle = '#fbf6ea'
  ctx.fillRect(0, 0, 220, 680)

  ctx.strokeStyle = '#d4af57'
  ctx.lineWidth = 4
  ctx.strokeRect(12, 12, 196, 656)

  const percent = Math.round(((currentPageIndex + 1) / totalPages) * 100)
  ctx.fillStyle = '#332b4d'
  ctx.font = '700 32px "DM Sans", sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText(`${percent}%`, 110, 78)

  ctx.fillStyle = '#7b6c94'
  ctx.font = '600 16px "DM Sans", sans-serif'
  ctx.fillText('READ', 110, 104)

  // Page star badges down the bookmark
  const count = Math.min(totalPages, 7)
  const stepY = 480 / Math.max(count, 1)
  for (let i = 0; i < count; i++) {
    const cy = 165 + i * stepY
    const reached = i <= Math.floor(((currentPageIndex + 1) / totalPages) * count) - 1 || i === 0
    ctx.beginPath()
    ctx.arc(110, cy, 22, 0, Math.PI * 2)
    ctx.fillStyle = reached ? '#fde68a' : '#ece3cf'
    ctx.fill()
    ctx.strokeStyle = reached ? '#d97706' : '#c9bc9e'
    ctx.lineWidth = 2.5
    ctx.stroke()

    ctx.fillStyle = reached ? '#92400e' : '#a89c82'
    ctx.font = '700 20px sans-serif'
    ctx.fillText(reached ? '★' : '☆', 110, cy + 7)
  }

  return configureTexture(canvas)
}

export async function renderSvgElementToTexture(
  svgElement: SVGSVGElement,
  theme: StoryVisualTheme,
): Promise<THREE.CanvasTexture> {
  const width = 1024
  const height = 820

  const cloned = svgElement.cloneNode(true) as SVGSVGElement
  cloned.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
  cloned.setAttribute('width', `${width}`)
  cloned.setAttribute('height', `${height}`)
  if (!cloned.getAttribute('viewBox')) {
    cloned.setAttribute('viewBox', '0 0 400 320')
  }

  // Ensure framer-motion elements that mounted with initial opacity don't stay invisible
  const allNodes = cloned.querySelectorAll<SVGElement>('*')
  allNodes.forEach((node) => {
    if (node.style && node.style.opacity === '0') {
      node.style.opacity = '1'
    }
  })

  const serialized = new XMLSerializer().serializeToString(cloned)
  const blob = new Blob([serialized], { type: 'image/svg+xml;charset=utf-8' })
  const url = URL.createObjectURL(blob)

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image()
      image.onload = () => resolve(image)
      image.onerror = (err) => reject(err)
      image.src = url
    })

    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')
    if (!ctx) return configureTexture(canvas)

    // Warm cream die-cut paper mat frame around the illustration
    ctx.fillStyle = theme.groundLight
    ctx.fillRect(0, 0, width, height)

    const pad = 26
    ctx.save()
    ctx.beginPath()
    ctx.roundRect(pad, pad, width - pad * 2, height - pad * 2, 28)
    ctx.clip()
    ctx.drawImage(img, pad, pad, width - pad * 2, height - pad * 2)
    ctx.restore()

    // Delicate paper mat inner bevel & subtle gold edge highlight
    ctx.strokeStyle = 'rgba(218, 185, 114, 0.55)'
    ctx.lineWidth = 4
    ctx.beginPath()
    ctx.roundRect(pad, pad, width - pad * 2, height - pad * 2, 28)
    ctx.stroke()

    return configureTexture(canvas)
  } finally {
    URL.revokeObjectURL(url)
  }
}
