export const colors = {
  ink: '#14181F',
  inkSoft: '#1F2530',
  surface: '#FAF9F6',
  surfaceRaised: '#FFFFFF',
  line: '#E4E0D8',
  lineStrong: '#CFC9BC',
  textPrimary: '#14181F',
  textSecondary: '#5B5A52',
  textMuted: '#8A8779',

  amber: '#C8742A',
  amberSoft: '#F2DFC8',
  amberDeep: '#9C5A1E',

  green: '#3D7A55',
  greenSoft: '#DCEBE1',

  red: '#B23A3A',
  redSoft: '#F3DCDC',

  blue: '#3A5DA8',
  blueSoft: '#DDE5F3',

  white: '#FFFFFF',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
};

export const radii = {
  sm: 6,
  md: 10,
  lg: 16,
};

export const statusConfig = {
  pending: { label: 'Pending', color: colors.textSecondary, bg: '#ECE9E1' },
  approved: { label: 'Approved', color: colors.blue, bg: colors.blueSoft },
  processing: { label: 'Processing', color: colors.amberDeep, bg: colors.amberSoft },
  out_for_delivery: { label: 'Out for delivery', color: colors.amberDeep, bg: colors.amberSoft },
  delivered: { label: 'Delivered', color: colors.green, bg: colors.greenSoft },
  rejected: { label: 'Rejected', color: colors.red, bg: colors.redSoft },
  cancelled: { label: 'Cancelled', color: colors.textMuted, bg: '#ECE9E1' },
};
