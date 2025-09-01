export const COLORS = {
  // 主色调
  primary: '#2CAD69',      // 绿色
  secondary: '#008D81',    // 青绿色
  accent: '#FFD10F',       // 黄色
  
  // 辅助色
  lightGreen: '#94C63D',   // 浅绿色
  darkTeal: '#006A7A',     // 深青色
  darkBlue: '#2F4858',     // 深蓝灰色
  
  // 功能色
  background: '#000000',
  surface: 'rgba(47, 72, 88, 0.8)',
  surfaceLight: 'rgba(0, 106, 122, 0.6)',
  
  // 文字色
  textPrimary: '#ffffff',
  textSecondary: '#9ca3af',
  textMuted: '#6b7280',
  
  // 边框色
  border: 'rgba(148, 198, 61, 0.3)',
  borderLight: 'rgba(148, 198, 61, 0.2)',
};

export const GRADIENTS = {
  primary: [COLORS.primary, COLORS.secondary],
  accent: [COLORS.accent, COLORS.lightGreen],
  surface: [COLORS.darkTeal, COLORS.darkBlue],
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
};

export const BORDER_RADIUS = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  full: 9999,
};