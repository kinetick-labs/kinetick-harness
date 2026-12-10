/** Animated chevron mask and static SVG fallback for the running Chat status. */
import css from './ChatView.module.css'

const REST_PATH = 'M3.5 4.5 L6.5 8 L3.5 11.5 M7.5 4.5 L10.5 8 L7.5 11.5 M11.5 4.5 L14.5 8 L11.5 11.5'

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
