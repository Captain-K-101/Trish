// Trish Brand Colors - Tactile Romance
const PRIMARY = '#8F243E';
const PRIMARY_DARK = '#6B1A2E';
const PRIMARY_LIGHT = '#B84D6A';
const ACCENT = '#CC9933';
const ACCENT_DARK = '#A67A29';

const BrandColorsObject = {
  // Primary: Deep Burgundy
  primary: PRIMARY,
  primaryDark: PRIMARY_DARK,
  primaryLight: PRIMARY_LIGHT,
  
  // Secondary: Blush Pink
  secondary: '#FADCE3',
  secondaryDark: '#F5C4D1',
  
  // Accent: Gold/Bronze
  accent: ACCENT,
  accentDark: ACCENT_DARK,
  accentLight: '#E6B84D',
  
  // Backgrounds
  background: '#FAF5F6',
  backgroundLight: '#FFFFFF',
  
  // Text
  textPrimary: '#1F2937',
  textSecondary: '#6B7280',
  textLight: '#9CA3AF',
  
  // UI
  border: '#E5E7EB',
  borderLight: '#F3F4F6',
  
  // Status
  success: '#10B981',
  error: '#EF4444',
  warning: '#F59E0B',
  info: '#3B82F6',
  
  // Social
  google: '#FFFFFF',
  apple: '#000000',
};

// Explicit named export to ensure Hermes compatibility
export const BrandColors: typeof BrandColorsObject = BrandColorsObject;

// Gradient combinations
const GradientsObject = {
  primary: [PRIMARY, PRIMARY_DARK],
  primaryAccent: [PRIMARY, ACCENT],
  warm: [PRIMARY, ACCENT_DARK],
};

export const Gradients: typeof GradientsObject = GradientsObject;

// Typography - System Fonts
import { Platform } from 'react-native';

export const getSystemFont = (type: 'display' | 'body' | 'serif'): string => {
  if (Platform.OS === 'ios') {
    return type === 'display' ? 'SF Pro Display' : 
           type === 'serif' ? 'Georgia' : 'SF Pro Text';
  } else {
    return type === 'serif' ? 'serif' : 'Roboto';
  }
};

const TypographyObject = {
  display: getSystemFont('display'),
  body: getSystemFont('body'),
  bodyBold: getSystemFont('body'),
  bodyMedium: getSystemFont('body'),
  serif: getSystemFont('serif'),
};

export const Typography: typeof TypographyObject = TypographyObject;

