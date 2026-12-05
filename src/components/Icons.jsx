// Path data is copied verbatim from the Figma "12/minus", "12/add" and
// "12/carrot-*" components. The icons use currentColor so the stepper's
// enabled / disabled / locked states only need a text color change.

export function MinusIcon(props) {
  return (
    <svg width="8" height="1.6" viewBox="0 0 8 1.6" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M7.33333 1.6H0.666667C0.489856 1.6 0.320286 1.51571 0.195262 1.36569C0.0702379 1.21566 0 1.01217 0 0.8C0 0.587827 0.0702379 0.384344 0.195262 0.234315C0.320286 0.0842856 0.489856 0 0.666667 0H7.33333C7.51014 0 7.67971 0.0842856 7.80474 0.234315C7.92976 0.384344 8 0.587827 8 0.8C8 1.01217 7.92976 1.21566 7.80474 1.36569C7.67971 1.51571 7.51014 1.6 7.33333 1.6Z" />
    </svg>
  );
}

export function PlusIcon(props) {
  return (
    <svg width="8" height="8" viewBox="0 0 8 8" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M7.33333 3.33333H4.66667V0.666667C4.66667 0.489856 4.59643 0.320286 4.4714 0.195262C4.34638 0.0702379 4.17681 0 4 0C3.82319 0 3.65362 0.0702379 3.5286 0.195262C3.40357 0.320286 3.33333 0.489856 3.33333 0.666667V3.33333H0.666667C0.489856 3.33333 0.320286 3.40357 0.195262 3.5286C0.0702379 3.65362 0 3.82319 0 4C0 4.17681 0.0702379 4.34638 0.195262 4.4714C0.320286 4.59643 0.489856 4.66667 0.666667 4.66667H3.33333V7.33333C3.33333 7.51014 3.40357 7.67971 3.5286 7.80474C3.65362 7.92976 3.82319 8 4 8C4.17681 8 4.34638 7.92976 4.4714 7.80474C4.59643 7.67971 4.66667 7.51014 4.66667 7.33333V4.66667H7.33333C7.51014 4.66667 7.67971 4.59643 7.80474 4.4714C7.92976 4.34638 8 4.17681 8 4C8 3.82319 7.92976 3.65362 7.80474 3.5286C7.67971 3.40357 7.51014 3.33333 7.33333 3.33333Z" />
    </svg>
  );
}

/** The 12px filled caret. Points up when `up`, down otherwise. */
export function CaretIcon({ up = false }) {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 12 12"
      fill="currentColor"
      aria-hidden="true"
      className={`shrink-0 transition-transform duration-200 ${up ? 'rotate-180' : ''}`}
    >
      <path d="M6.40682 9.43039C6.20741 9.70956 5.7925 9.70956 5.59309 9.43038L1.56472 3.79062C1.32834 3.45968 1.5649 3 1.97159 3L10.0284 3C10.4351 3 10.6716 3.45969 10.4353 3.79062L6.40682 9.43039Z" />
    </svg>
  );
}

/**
 * Renders the per-layout export of an icon (mobile / wide / desktop frames).
 * Each size is its own Figma export because the stroke width stays 1.5px.
 * <picture> lets the browser download only the one that matches the screen.
 * The media queries mirror the `wide` and `desk` breakpoints in index.css.
 */
export function ResponsiveIcon({ src, className = '' }) {
  if (typeof src === 'string') return <img src={src} alt="" className={className} />;
  return (
    <picture className="contents">
      <source media="(min-width: 77.5rem)" srcSet={src.desktop} />
      <source media="(min-width: 48rem)" srcSet={src.wide} />
      <img src={src.mobile} alt="" className={className} />
    </picture>
  );
}
