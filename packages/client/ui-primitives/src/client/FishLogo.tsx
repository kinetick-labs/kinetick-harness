import type { IconProps } from './icons/props.ts'

/** Native viewBox of the Kinetick mark (width and height in user units). */
export const FISH_LOGO_VIEWBOX = { width: 24, height: 24 }

/**
 * Vertical stem of the Kinetick mark. The export name is unchanged so existing
 * icon imports keep working.
 */
export const FISH_LOGO_PATH = 'M4.2 5.2 V18.8'

/**
 * Render the KinetickHarness mark: a vertical stem and two left-pointing chevrons.
 * @param props.size - width in px (default 24; height matches width).
 * @param props.className - extra class for layout placement.
 * @returns the logo svg (aria-hidden; pair with the wordmark for accessibility).
 */
export function FishLogo({ size = 24, className }: IconProps) {
  return (
    <svg
      width={size}
      height={(size * FISH_LOGO_VIEWBOX.height) / FISH_LOGO_VIEWBOX.width}
      className={className}
      viewBox={`0 0 ${FISH_LOGO_VIEWBOX.width} ${FISH_LOGO_VIEWBOX.height}`}
      fill="none"
      aria-hidden="true"
    >
      <g stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
        <path d={FISH_LOGO_PATH} />
        <path d="M13.4 5.2 L8.2 12 L13.4 18.8" />
        <path d="M20.2 5.2 L15 12 L20.2 18.8" opacity="0.55" />
      </g>
    </svg>
  )
}
