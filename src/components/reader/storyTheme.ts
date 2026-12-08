export type WallpaperMotif =
  | 'moon'
  | 'forest'
  | 'space'
  | 'ocean'
  | 'seed'
  | 'cloud'
  | 'tree'
  | 'whale'
  | 'balloon'
  | 'garden'
  | 'train'
  | 'star'

export type StoryVisualTheme = {
  deskColor: string
  deskGrain: string
  wallBg: string
  wallPattern: string
  wallAccent: string
  coverColor: string
  coverSecondary: string
  coverFoil: string
  groundLight: string
  groundEdge: string
  lampGlow: string
  motif: WallpaperMotif
}

const DEFAULT_THEME: StoryVisualTheme = {
  deskColor: '#171b46',
  deskGrain: '#0f1233',
  wallBg: '#f4edd9',
  wallPattern: '#d4c39a',
  wallAccent: '#c48f3e',
  coverColor: '#252a68',
  coverSecondary: '#181c48',
  coverFoil: '#f5c451',
  groundLight: '#f8f2e4',
  groundEdge: '#dfd2b5',
  lampGlow: '#fde68a',
  motif: 'moon',
}

const THEME_MAP: Record<string, StoryVisualTheme> = {
  'little-moon': {
    deskColor: '#161a44',
    deskGrain: '#0d1030',
    wallBg: '#1c2152',
    wallPattern: '#3b438c',
    wallAccent: '#fcd34d',
    coverColor: '#1e245c',
    coverSecondary: '#141840',
    coverFoil: '#fde68a',
    groundLight: '#eae6f8',
    groundEdge: '#c5bee3',
    lampGlow: '#fef08a',
    motif: 'moon',
  },
  'lost-bear': {
    deskColor: '#1b2b20',
    deskGrain: '#101d14',
    wallBg: '#f5eedc',
    wallPattern: '#c2cfad',
    wallAccent: '#9a6b3e',
    coverColor: '#284a34',
    coverSecondary: '#193222',
    coverFoil: '#f6c862',
    groundLight: '#f7f1e1',
    groundEdge: '#d7cab0',
    lampGlow: '#fde68a',
    motif: 'forest',
  },
  'mia-goes-to-space': {
    deskColor: '#19123a',
    deskGrain: '#0f0a26',
    wallBg: '#151033',
    wallPattern: '#3e2d78',
    wallAccent: '#a78bfa',
    coverColor: '#2c1e63',
    coverSecondary: '#1b1142',
    coverFoil: '#f9d66d',
    groundLight: '#ece9fb',
    groundEdge: '#c8bfe8',
    lampGlow: '#fde047',
    motif: 'space',
  },
  'oliver-and-the-ocean': {
    deskColor: '#0e2538',
    deskGrain: '#071826',
    wallBg: '#eaf4f6',
    wallPattern: '#a7d0dc',
    wallAccent: '#3b82a6',
    coverColor: '#164663',
    coverSecondary: '#0d2c40',
    coverFoil: '#fbd36b',
    groundLight: '#eef7fa',
    groundEdge: '#c2dde6',
    lampGlow: '#fef08a',
    motif: 'ocean',
  },
  'the-tiny-seed': {
    deskColor: '#18241d',
    deskGrain: '#0f1712',
    wallBg: '#f5efe0',
    wallPattern: '#c9d4aa',
    wallAccent: '#d97706',
    coverColor: '#2d5738',
    coverSecondary: '#1d3b25',
    coverFoil: '#f8cb5e',
    groundLight: '#f6f2e2',
    groundEdge: '#d6cca8',
    lampGlow: '#fde68a',
    motif: 'seed',
  },
  'cloud-couldnt-sleep': {
    deskColor: '#171d3a',
    deskGrain: '#0e1228',
    wallBg: '#edf1fa',
    wallPattern: '#b9c6e8',
    wallAccent: '#818cf8',
    coverColor: '#2e3c78',
    coverSecondary: '#1c2652',
    coverFoil: '#fce08b',
    groundLight: '#f4f6fc',
    groundEdge: '#cfd7ee',
    lampGlow: '#fef3c7',
    motif: 'cloud',
  },
  'little-door-in-the-tree': {
    deskColor: '#211c18',
    deskGrain: '#14100d',
    wallBg: '#f6efe2',
    wallPattern: '#cfbda1',
    wallAccent: '#6b8e4e',
    coverColor: '#4e3728',
    coverSecondary: '#332217',
    coverFoil: '#f7c95c',
    groundLight: '#f8f2e4',
    groundEdge: '#dacab0',
    lampGlow: '#fde68a',
    motif: 'tree',
  },
  'whale-who-lost-his-song': {
    deskColor: '#0e203b',
    deskGrain: '#071326',
    wallBg: '#12284a',
    wallPattern: '#2b548a',
    wallAccent: '#7dd3fc',
    coverColor: '#183f73',
    coverSecondary: '#0f284c',
    coverFoil: '#fcd34d',
    groundLight: '#ebf4fb',
    groundEdge: '#bfd7ea',
    lampGlow: '#fef08a',
    motif: 'whale',
  },
  'balloon-that-flew-away': {
    deskColor: '#1c2148',
    deskGrain: '#111533',
    wallBg: '#f8f3eb',
    wallPattern: '#d9c5d2',
    wallAccent: '#f43f5e',
    coverColor: '#363f82',
    coverSecondary: '#222859',
    coverFoil: '#fbd266',
    groundLight: '#faf5ef',
    groundEdge: '#dfd2cc',
    lampGlow: '#fde68a',
    motif: 'balloon',
  },
  'garden-at-night': {
    deskColor: '#131d2e',
    deskGrain: '#0b121e',
    wallBg: '#18243b',
    wallPattern: '#324a6d',
    wallAccent: '#a3e635',
    coverColor: '#1f364d',
    coverSecondary: '#132233',
    coverFoil: '#fde047',
    groundLight: '#eef3f5',
    groundEdge: '#c5d2dc',
    lampGlow: '#fef08a',
    motif: 'garden',
  },
  'little-trains-journey': {
    deskColor: '#1f1c2e',
    deskGrain: '#13111f',
    wallBg: '#f6f0e4',
    wallPattern: '#d2c2aa',
    wallAccent: '#b45309',
    coverColor: '#5c2d2d',
    coverSecondary: '#3d1c1c',
    coverFoil: '#f7c95c',
    groundLight: '#f9f3e7',
    groundEdge: '#d9cab6',
    lampGlow: '#fde68a',
    motif: 'train',
  },
  'star-fell-into-garden': {
    deskColor: '#15193d',
    deskGrain: '#0c0f29',
    wallBg: '#1c2254',
    wallPattern: '#384291',
    wallAccent: '#fde047',
    coverColor: '#262d6e',
    coverSecondary: '#171c4a',
    coverFoil: '#fef08a',
    groundLight: '#f3f1fa',
    groundEdge: '#cec8e6',
    lampGlow: '#fef08a',
    motif: 'star',
  },
}

export function getStoryVisualTheme(storyId: string): StoryVisualTheme {
  return THEME_MAP[storyId] ?? DEFAULT_THEME
}
