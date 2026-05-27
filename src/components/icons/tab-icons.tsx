import React from 'react';
import Svg, { Path, Circle, G, Rect } from 'react-native-svg';
import { colors } from '@/theme/tokens';

export interface TabIconProps {
  size?: number;
  /** Stroke / outline color when the tab is inactive. */
  color?: string;
  /** Brand accent used to fill / re-color the icon when the tab is focused. */
  accent?: string;
  focused?: boolean;
}

const STROKE = 2.5;

/**
 * Chunky bookmark for the "Saved" tab. Outlined when idle, filled in mustard
 * when focused so it reads like a physical sticker getting punched in.
 */
export function BookmarkIcon({
  size = 26,
  color = colors.textSubtle,
  accent = colors.mustard,
  focused = false,
}: TabIconProps) {
  const stroke = focused ? accent : color;
  const fill = focused ? accent : 'none';
  return (
    <Svg width={size} height={size} viewBox="0 0 28 28" fill="none">
      <Path
        d="M7.5 4.5 H20.5 A1.5 1.5 0 0 1 22 6 V23.5 L14 18 L6 23.5 V6 A1.5 1.5 0 0 1 7.5 4.5 Z"
        stroke={stroke}
        strokeWidth={STROKE}
        strokeLinejoin="round"
        strokeLinecap="round"
        fill={fill}
      />
    </Svg>
  );
}

/**
 * Clock with a rewind arrow wrapping around it for the "History" tab. Carries
 * a clear "go back in time" semantic without leaning on emoji.
 */
export function HistoryIcon({
  size = 26,
  color = colors.textSubtle,
  accent = colors.bone,
  focused = false,
}: TabIconProps) {
  const stroke = focused ? accent : color;
  return (
    <Svg width={size} height={size} viewBox="0 0 28 28" fill="none">
      <G>
        <Path
          d="M5.5 8.5 A9.5 9.5 0 1 1 4.5 14.5"
          stroke={stroke}
          strokeWidth={STROKE}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
        <Path
          d="M2.5 4.5 V8.75 H6.75"
          stroke={stroke}
          strokeWidth={STROKE}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
        <Path
          d="M14 9.5 V14.5 L17.5 16.5"
          stroke={stroke}
          strokeWidth={STROKE}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </G>
    </Svg>
  );
}

/**
 * Party popper for the "Party" tab — celebratory and a better fit for
 * "Roll together" than a generic users glyph.
 */
export function PartyIcon({
  size = 26,
  color = colors.textSubtle,
  accent = colors.cherry,
  focused = false,
}: TabIconProps) {
  const stroke = focused ? accent : color;
  const dotFill = focused ? accent : color;
  return (
    <Svg width={size} height={size} viewBox="0 0 28 28" fill="none">
      <G>
        <Path
          d="M4.5 23.5 L15 9 L21.5 17.5 Z"
          stroke={stroke}
          strokeWidth={STROKE}
          strokeLinejoin="round"
          strokeLinecap="round"
          fill={focused ? accent : 'none'}
          opacity={focused ? 0.18 : 1}
        />
        <Path
          d="M4.5 23.5 L15 9 L21.5 17.5"
          stroke={stroke}
          strokeWidth={STROKE}
          strokeLinejoin="round"
          strokeLinecap="round"
          fill="none"
        />
        <Path
          d="M9 18 L17 21"
          stroke={stroke}
          strokeWidth={STROKE}
          strokeLinecap="round"
        />
        <Circle cx={20} cy={6} r={1.5} fill={dotFill} />
        <Circle cx={25} cy={10.5} r={1.5} fill={dotFill} />
        <Circle cx={24} cy={17} r={1.5} fill={dotFill} />
        <Rect
          x={14.4}
          y={3.5}
          width={2.2}
          height={2.2}
          rx={0.6}
          transform="rotate(20 15.5 4.6)"
          fill={dotFill}
        />
      </G>
    </Svg>
  );
}
