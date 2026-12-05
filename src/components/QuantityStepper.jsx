import { MinusIcon, PlusIcon } from './Icons';

/*
 * Two looks from the design:
 *  - "card":   80px wide, grey #F0F4F7 buttons; a button that can't act is white
 *              with a 2px #E6EBF0 border and a pale glyph.
 *  - "review": 72px wide, white buttons; a locked line (required item) uses
 *              #F1F1F2 with a 1px #CED6DE border.
 */
const styles = {
  card: {
    root: 'w-[80px] justify-center gap-[10px]',
    value: 'text-[16px] leading-[20px] font-medium',
    enabled: 'border-2 border-stepper bg-stepper text-glyph hover:border-line',
    disabled: 'border-2 border-stepper-border bg-white text-line',
  },
  review: {
    root: 'w-[72px] justify-between',
    value: 'text-[14px] leading-[16px] font-semibold',
    enabled: 'bg-white text-glyph-review hover:bg-stepper',
    disabled: 'border border-line bg-locked text-glyph-review',
  },
};

// aria-disabled (not disabled) keeps a button focusable when it hits a limit, so a
// keyboard user who steps a quantity down to 0 isn't thrown back to the page top.
export default function QuantityStepper({ value, min = 0, max = 99, onChange, label, variant = 'card' }) {
  const s = styles[variant];
  const canDecrease = value > min;
  const canIncrease = value < max;

  const stepButton = (enabled, delta, verb, Icon) => (
    <button
      type="button"
      className={`flex size-[20px] shrink-0 items-center justify-center rounded-[4px] transition-colors ${
        enabled ? `${s.enabled} cursor-pointer` : `${s.disabled} cursor-not-allowed`
      }`}
      onClick={() => enabled && onChange(value + delta)}
      aria-disabled={!enabled}
      aria-label={`${verb} quantity of ${label}`}
    >
      <Icon />
    </button>
  );

  return (
    <div className={`flex shrink-0 items-center py-[4px] ${s.root}`} role="group" aria-label={`Quantity of ${label}`}>
      {stepButton(canDecrease, -1, 'Decrease', MinusIcon)}
      <span className={`min-w-[1ch] text-center text-ink tabular-nums ${s.value}`} aria-live="polite" aria-atomic="true">
        {value}
      </span>
      {stepButton(canIncrease, +1, 'Increase', PlusIcon)}
    </div>
  );
}
