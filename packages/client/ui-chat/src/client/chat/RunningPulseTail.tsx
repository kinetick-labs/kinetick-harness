/** Animated chevron mask and static SVG fallback for the running Chat status. */
import css from './ChatView.module.css'

const REST_PATH = 'M3 3.5 V12.5 M8.6 3.5 L5.4 8 L8.6 12.5 M13.4 3.5 L10.2 8 L13.4 12.5'

/**
 * Render the decorative running icon; the APNG asset owns its animation timing.
 * @returns mask and static SVG selected by browser capabilities and accessibility preferences.
 */
export function RunningPulseTail() {
  return (
    <span className={css.runningIcon} aria-hidden="true">
      <span className={css.runningPulseAnimated} />
      <svg className={css.runningPulseStill} width="100%" height="100%" viewBox="0 0 16 16" fill="none">
        <path d={REST_PATH} stroke="currentColor" strokeWidth={1} />
      </svg>
    </span>
  )
}
