/** Single source of truth for raw design tokens used outside of NativeWind classes. */
export const colors = {
  bg: '#0E0B0A',
  surface: '#1A1614',
  surfaceMuted: '#13100F',
  edge: '#2A2522',
  edgeHi: '#3D3633',
  text: '#F4ECDC',
  textMuted: '#9C8B6A',
  textSubtle: '#6E6248',
  cherry: '#FF3B47',
  cherryDeep: '#A2141D',
  mustard: '#FFB627',
  mustardDeep: '#B67809',
  mint: '#00E5A8',
  mintDeep: '#008060',
  bone: '#F4ECDC',
} as const;

/** Hard-offset shadow color (no blur). Applied via offset View under the button. */
export const hardShadow = {
  cherry: '#A2141D',
  mustard: '#B67809',
  mint: '#008060',
  bone: '#6E6248',
  slate: '#000000',
} as const;

/** Shake (m/s^2 above gravity baseline) threshold for the roll trigger. */
export const SHAKE_THRESHOLD = 1.8;

/** Roll animation total duration. */
export const ROLL_DURATION_MS = 1800;
