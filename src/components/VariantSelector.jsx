/**
 * Row of color chips. Choosing a chip only changes which variant the card's
 * stepper is bound to: quantities of the other variants are left untouched.
 */
export default function VariantSelector({ product, activeVariantId, onSelect }) {
  return (
    <div className="flex flex-wrap items-end gap-[6px]" role="group" aria-label={`${product.title} color`}>
      {product.variants.map((variant) => {
        const active = variant.id === activeVariantId;
        return (
          <button
            key={variant.id}
            type="button"
            aria-pressed={active}
            onClick={() => onSelect(variant.id)}
            className={`flex h-[26px] min-w-[63px] cursor-pointer items-center justify-center gap-[3px] rounded-[2px] border-[0.5px] px-[5px] py-px transition-colors ${
              active ? 'border-success bg-success-tint' : 'border-chip-border bg-white hover:border-muted'
            }`}
          >
            <img src={variant.swatch} alt="" className="size-[22px] shrink-0 rounded-[5px] object-cover" />
            <span className="text-[10px] leading-none font-medium tracking-[0.6px] whitespace-nowrap text-ink-soft">
              {variant.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
