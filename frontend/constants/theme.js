// constants/theme.js
// Design system extracted from TakeMeThere_Dynamic.jsx

export const DARK_THEME = {
  bg0: '#06080F',
  bg1: '#0B0E1A',
  bg2: '#101525',
  bg3: '#141B2E',
  panel: '#19203A',
  panel2: '#1F2845',
  border: 'rgba(255,255,255,0.06)',
  border2: 'rgba(255,255,255,0.11)',
  txt: '#EBE6FF',
  txt2: '#7A82A6',
  txt3: '#3D4567',
  A: '#FF5F6D',
  B: '#7EF4C4',
  C: '#FFB347',
  D: '#B48EFF',
  E: '#5BC8F5',
  F: '#FF8FAB',
  gA: ['#FF5F6D', '#FFB347'],
  gB: ['#7EF4C4', '#5BC8F5'],
  gC: ['#B48EFF', '#FF8FAB'],
  gD: ['#FF5F6D', '#B48EFF'],
  isDark: true,
};

export const LIGHT_THEME = {
  bg0: '#F7F3EE',
  bg1: '#F2EDE6',
  bg2: '#EDE6DB',
  bg3: '#E6DDCF',
  panel: '#FFFFFF',
  panel2: '#FAF7F2',
  border: 'rgba(0,0,0,0.07)',
  border2: 'rgba(0,0,0,0.12)',
  txt: '#1A1228',
  txt2: '#6B5E78',
  txt3: '#A898B8',
  A: '#D43F52',
  B: '#1A8A60',
  C: '#C47C00',
  D: '#6B3FCC',
  E: '#1771A6',
  F: '#C23E70',
  gA: ['#D43F52', '#C47C00'],
  gB: ['#1A8A60', '#1771A6'],
  gC: ['#6B3FCC', '#C23E70'],
  gD: ['#D43F52', '#6B3FCC'],
  isDark: false,
};

export const FONTS = {
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semiBold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
  extraBold: 'Inter_800ExtraBold',
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const RADIUS = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 999,
};

export const SHADOW = {
  dark: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 12,
  },
  light: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 6,
  },
};

// Route tag colour map
export const TAG_COLORS = {
  best: '#7EF4C4',
  scenic: '#FFB347',
  heritage: '#B48EFF',
};
