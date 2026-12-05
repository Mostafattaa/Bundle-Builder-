import { useEffect, useRef, useState } from 'react';
import catalog, { quantityLimits } from '../data/catalog';
import { formatMoney, formatPrice } from '../lib/money';
import { useCart } from '../state/CartContext';
import { getReviewGroups, getSelectedLines, getTotals } from '../state/cart';
import { saveSystem } from '../state/persistence';
import { ResponsiveIcon } from './Icons';
import QuantityStepper from './QuantityStepper';

// Shared per-tier type scale for line names and prices (mobile / wide / desktop).
const statusColor = { success: 'text-success', error: 'text-sale', info: 'text-label' };

const lineName = 'text-[12px] leading-[16px] font-medium tracking-[0.005em] text-ink wide:text-[18px] desk:text-[14px]';
const linePrices =
  'flex shrink-0 flex-col items-end text-right text-[12px] leading-[16px] tracking-[0.005em] whitespace-nowrap wide:flex-row wide:items-center wide:gap-[10px] wide:text-[16px] desk:flex-col desk:items-end desk:gap-0 desk:text-[14px]';

function LinePrice({ price, compareAtPrice, billing }) {
  const discounted = compareAtPrice != null && compareAtPrice > price;
  return (
    <p className={linePrices}>
      {discounted && (
        <s className="font-medium text-muted">
          <span className="sr-only">Regular price </span>
          {formatPrice(compareAtPrice, billing)}
        </s>
      )}
      <span className="font-semibold text-brand">
        {discounted && <span className="sr-only">Your price </span>}
        {formatPrice(price, billing)}
      </span>
    </p>
  );
}

function Thumbnail({ src }) {
  return (
    <span className="flex size-[41px] shrink-0 items-center justify-center overflow-hidden rounded-[5px] bg-white">
      <img src={src} alt="" className="size-full object-contain" />
    </span>
  );
}

function ProductLine({ line, showVariant }) {
  const { setQuantity } = useCart();
  const { product, variant, quantity } = line;
  const { min, max } = quantityLimits(product);
  const label = variant ? `${product.title}, ${variant.label}` : product.title;

  return (
    <li className="flex items-center gap-[16px]">
      <div className="flex min-w-0 flex-1 items-center gap-[12px]">
        <Thumbnail src={product.image} />
        <p className="min-w-0 flex-1">
          <span className={`block ${lineName}`}>{product.title}</span>
          {variant && (
            <span className={showVariant ? 'block text-[12px] leading-[16px] font-medium text-muted' : 'sr-only'}>
              {variant.label}
            </span>
          )}
        </p>
        <QuantityStepper
          variant="review"
          value={quantity}
          min={min}
          max={max}
          label={label}
          onChange={(next) => {
            setQuantity(product.id, variant?.id ?? null, next);
            // At 0 this line (and the focused button) disappears; keep focus in the panel.
            if (next <= 0) document.getElementById('review-heading')?.focus();
          }}
        />
      </div>
      <LinePrice
        price={line.total}
        compareAtPrice={product.compareAtPrice != null ? line.compareAtTotal : null}
        billing={product.billing}
      />
    </li>
  );
}

function PlanLine({ line }) {
  const { product } = line;
  const accent = product.titleAccent ?? '';
  const lead = accent ? product.title.slice(0, product.title.length - accent.length) : product.title;

  return (
    <li className="flex items-start justify-between gap-[16px]">
      <p className="flex items-center gap-[3px]">
        <ResponsiveIcon src={product.image} className="shrink-0" />
        <span className="text-[14px] leading-none font-bold tracking-[-0.002em] whitespace-nowrap text-black wide:text-[20px] desk:text-[16px]">
          {lead}
          {accent && <span className="text-brand">{accent}</span>}
          {line.quantity > 1 && <span className="font-medium text-muted"> × {line.quantity}</span>}
        </span>
      </p>
      <LinePrice price={line.total} compareAtPrice={line.compareAtTotal} billing={product.billing} />
    </li>
  );
}

function Section({ id, label, labelMobile, children }) {
  const headingId = `review-${id}`;
  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-[8px] border-t border-line pt-[15px]">
      <h3 id={headingId} className="text-[12px] leading-[16px] font-normal tracking-[0.36px] text-subtle uppercase">
        <span className="wide:hidden">{labelMobile ?? label}</span>
        <span className="hidden wide:inline">{label}</span>
      </h3>
      <ul className="flex flex-col gap-[12px]">{children}</ul>
    </section>
  );
}

/**
 * A variant line shows its color unless it is the only line of that product
 * and is the default color (keeps the seeded view identical to the design
 * while still telling "White ×2" and "Black ×1" apart).
 */
function variantLabelVisibility(lines) {
  const lineCounts = new Map();
  for (const line of lines) lineCounts.set(line.product.id, (lineCounts.get(line.product.id) ?? 0) + 1);
  return (line) =>
    Boolean(line.variant) &&
    (lineCounts.get(line.product.id) > 1 || line.variant.id !== line.product.variants[0].id);
}

export default function ReviewPanel() {
  const { state } = useCart();
  const [status, setStatus] = useState(null);
  const statusTimer = useRef(null);

  const groups = getReviewGroups(state);
  const totals = getTotals(state);
  const showVariant = variantLabelVisibility(getSelectedLines(state));
  const { shipping, guarantee } = catalog;

  useEffect(() => () => clearTimeout(statusTimer.current), []);

  function announce(message, tone = 'success') {
    clearTimeout(statusTimer.current);
    setStatus({ message, tone });
    statusTimer.current = setTimeout(() => setStatus(null), 5000);
  }

  function handleSave() {
    if (saveSystem(state)) announce('Saved! Your system will be right here when you come back.');
    else announce("We couldn't save your system. Your browser may be blocking storage.", 'error');
  }

  function handleCheckout() {
    announce(
      `Checkout isn't connected in this prototype. Your system: ${totals.itemCount} ${
        totals.itemCount === 1 ? 'item' : 'items'
      }, ${formatMoney(totals.total)}.`,
      'info',
    );
  }

  return (
    <aside
      id="review"
      aria-labelledby="review-heading"
      className="flex flex-col gap-[5px] bg-surface pt-[15px] wide:rounded-[10px] desk:sticky desk:top-[24px] desk:self-start"
    >
      <p className="px-[15px] text-[10px] leading-none font-medium tracking-[1.6px] text-label uppercase wide:hidden desk:block desk:text-[12px]">
        Review
      </p>

      <div className="flex flex-col gap-[10px] px-[20px] pt-[20px] pb-[31px] lg:flex-row lg:items-start lg:justify-center lg:gap-[52px] desk:flex-col desk:items-stretch desk:gap-[10px]">
        {/* Left column on the wide layout: heading + line items */}
        <div className="flex min-w-0 flex-col gap-[10px] lg:flex-[552_1_0%] desk:flex-none">
          <header className="flex flex-col gap-[5px] tracking-[0.6px]">
            <h2
              id="review-heading"
              tabIndex={-1}
              className="text-[22px] leading-none font-semibold text-ink-soft wide:text-[28px] desk:text-[22px]"
            >
              Your security system
            </h2>
            <p className="text-[12px] leading-[1.3] font-medium text-ink-soft/75 wide:text-[16px] desk:text-[14px]">
              Review your personalized protection system designed to keep what matters most safe.
            </p>
          </header>

          <div className="flex flex-col gap-[10px]">
            {groups.length === 0 && (
              <p className="border-t border-line pt-[15px] text-[14px] leading-[1.3] font-medium text-muted">
                Your system is empty. Add a camera to get started.
              </p>
            )}

            {groups.map(({ category, lines }) => (
              <Section key={category.id} id={category.id} label={category.label} labelMobile={category.labelMobile}>
                {lines.map((line) =>
                  line.product.kind === 'plan' ? (
                    <PlanLine key={line.key} line={line} />
                  ) : (
                    <ProductLine key={line.key} line={line} showVariant={showVariant(line)} />
                  ),
                )}
              </Section>
            ))}

            <div className="flex items-center gap-[16px] border-t border-line pt-[15px]">
              <div className="flex min-w-0 flex-1 items-center gap-[12px]">
                <span className="flex size-[41px] shrink-0 items-center justify-center rounded-[5px] bg-white">
                  <img src={shipping.icon} alt="" className="size-[29px]" />
                </span>
                <p className={`flex-1 ${lineName}`}>{shipping.label}</p>
              </div>
              <LinePrice price={shipping.price} compareAtPrice={shipping.compareAtPrice} />
            </div>
          </div>
        </div>

        {/* Right column on the wide layout: guarantee, totals and actions */}
        <div className="flex min-w-0 flex-col gap-[8px] lg:flex-[486_1_0%] desk:flex-none">
          <div className="flex flex-col gap-[4px]">
            <div className="flex items-center justify-between wide:flex-col wide:items-stretch wide:gap-[16px] desk:flex-row desk:items-center desk:gap-0">
              <div className="flex items-center gap-[25px]">
                <img
                  src={guarantee.image}
                  alt={guarantee.alt}
                  className="size-[78px] shrink-0 object-cover wide:size-[131px] desk:size-[78px]"
                />
                <div className="hidden text-[18px] leading-[1.1] tracking-[0.6px] text-ink-soft wide:block desk:hidden">
                  <p className="font-semibold">{guarantee.title}</p>
                  <p className="mt-[1.1em]">{guarantee.body}</p>
                </div>
              </div>

              <div className="flex flex-col items-end justify-center gap-[8px] wide:flex-row wide:flex-wrap wide:items-center wide:justify-between desk:flex-col desk:flex-nowrap desk:items-end">
                <p className="rounded-[3px] bg-brand px-[8px] py-[5px] text-[12px] leading-none font-medium tracking-[-0.05em] whitespace-nowrap text-white wide:p-[8px] wide:text-[16px] desk:px-[8px] desk:py-[5px] desk:text-[12px]">
                  as low as {formatMoney(totals.monthly)}/mo
                </p>
                <p className="flex items-baseline gap-[8px] whitespace-nowrap">
                  {totals.compareAtTotal > totals.total && (
                    <s className="text-[18px] leading-[20px] font-medium tracking-[0.0025em] text-muted wide:text-[22px] desk:text-[18px]">
                      <span className="sr-only">Regular total </span>
                      {formatMoney(totals.compareAtTotal)}
                    </s>
                  )}
                  <strong className="text-[24px] leading-[32px] font-bold tracking-[-0.00125em] text-brand wide:text-[28px] desk:text-[24px]">
                    <span className="sr-only">Total </span>
                    {formatMoney(totals.total)}
                  </strong>
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-[4px] pt-[10px]">
              {totals.savings > 0 && (
                <p className="text-center text-[12px] leading-none font-semibold tracking-[-0.056px] text-success wide:text-[14px] desk:text-[12px]">
                  Congrats! You’re saving {formatMoney(totals.savings)} on your security bundle!
                </p>
              )}
              <button
                type="button"
                onClick={handleCheckout}
                className="w-full cursor-pointer rounded-[4px] bg-brand px-[16px] py-[13px] text-center font-button text-[17px] leading-normal font-bold text-white transition-colors hover:bg-brand/90"
              >
                Checkout
              </button>
            </div>
          </div>

          <div className="flex flex-col">
            <button
              type="button"
              onClick={handleSave}
              className="mx-auto cursor-pointer text-center text-[12px] leading-[1.2] font-normal tracking-[-0.016px] text-label italic underline underline-offset-2 hover:text-brand wide:text-[14px]"
            >
              Save my system for later
            </button>

            {/* Always rendered (never display:none) so screen readers announce new messages.
                Empty, it has no height; the margin only appears once there is text. */}
            <p
              role="status"
              className={`mt-[8px] text-center text-[12px] leading-[1.3] font-medium empty:mt-0 ${
                statusColor[status?.tone] ?? ''
              }`}
            >
              {status?.message}
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
}
