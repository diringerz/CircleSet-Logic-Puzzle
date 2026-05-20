export const theme = {
  colors: {
    background: '#F3F2EF',
    surface: '#FFFFFF',
    surfaceHover: '#F3F2EF',
    border: '#E0DDD8',
    borderStrong: '#C8C4BC',
    text: '#191919',
    textSecondary: '#666666',
    textMuted: '#999999',
    primary: '#0A66C2',
    primaryHover: '#004182',
    primaryLight: '#EAF3FB',
    success: '#057642',
    successLight: '#E8F5EE',
    warning: '#B24020',
    warningLight: '#FDF0EB',

    // Piece colors
    piece: {
      Red:    { bg: '#E8412A', light: '#FDECEA', text: '#FFFFFF', border: '#C1341E' },
      Yellow: { bg: '#F5C518', light: '#FFF8E1', text: '#191919', border: '#D4A800' },
      Green:  { bg: '#057642', light: '#E8F5EE', text: '#FFFFFF', border: '#045C33' },
      Blue:   { bg: '#0A66C2', light: '#EAF3FB', text: '#FFFFFF', border: '#004182' },
    },
  },
  fonts: {
    display: "'DM Serif Display', Georgia, serif",
    body: "'DM Sans', sans-serif",
    mono: "'DM Mono', monospace",
  },
  radius: {
    sm: '4px',
    md: '8px',
    lg: '12px',
    xl: '16px',
    full: '9999px',
  },
  shadow: {
    sm: '0 1px 3px rgba(0,0,0,0.08)',
    md: '0 4px 12px rgba(0,0,0,0.10)',
    lg: '0 8px 24px rgba(0,0,0,0.12)',
  },
  transition: 'all 0.18s ease',
};

export default theme;