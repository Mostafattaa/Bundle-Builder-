import { badgeText, hasVariants, quantityLimits } from '../data/catalog';
import { formatPrice } from '../lib/money';
import { useCart } from '../state/CartContext';
import { getProductQuantity, getQuantity } from '../state/cart';
import QuantityStepper from './QuantityStepper';
import VariantSelector from './VariantSelector';

function imageSrc(image) {
  return typeof image === 'string' ? image : image.desktop;
}

/*
 * Layout per tier (see docs/design-spec.md §4):
 *  mobile + desktop: horizontal card, 101px image column on the left
 *  wide (768–1239):  vertical card, image on top, prices side by side
 */
export default function ProductCard({ product }) {
  const { state, setQuantity, selectVariant } = useCart();

  const variantId = hasVariants(product) ? state.activeVariants[product.id] : null;
  const activeVariant = variantId ? product.variants.find((variant) => variant.id === variantId) : null;
  const quantity = getQuantity(state, product.id, variantId);
  const selected = getProductQuantity(state, product) > 0;
  const { min, max } = quantityLimits(product);
  const badge = badgeText(product);
  const isPlan = product.kind === 'plan';
  const stepperLabel = activeVariant ? `${product.title}, ${activeVariant.label}` : product.title;
  const titleId = `product-${product.id}-title`;

  return (
    <article
      aria-labelledby={titleId}
      className={`flex items-center gap-[13px] overflow-hidden rounded-[10px] border-2 bg-white p-[9px] transition-colors wide:flex-col wide:justify-center wide:py-[13px] desk:flex-row desk:py-[9px] desk:last:odd:col-span-2 desk:last:odd:w-[360px] desk:last:odd:justify-self-center ${
        selected ? 'border-brand/70' : 'border-transparent'
      }`}
    >
      <div className="relative flex min-h-[101px] w-[101px] shrink-0 items-center justify-center self-stretch wide:h-[152px] wide:min-h-0 wide:w-full wide:self-auto desk:h-auto desk:min-h-[101px] desk:w-[101px] desk:self-stretch">
        <img
          src={imageSrc(product.image)}
          alt=""
          loading="lazy"
          className={
            isPlan
              ? 'w-[56px]'
              : 'aspect-square w-full object-contain wide:h-full wide:w-auto desk:h-auto desk:w-full'
          }
        />
        {badge && (
          <span className="absolute top-0 left-0 rounded-[10px] bg-brand px-[6px] py-[2px] text-[12px] leading-normal font-semibold whitespace-nowrap text-white">
            {badge}
          </span>
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-[10px] wide:w-full wide:flex-none desk:w-auto desk:flex-1">
        <div className="flex flex-col gap-[8px] tracking-[0.6px]">
          <h3
            id={titleId}
            className="text-[16px] leading-none font-semibold text-ink-soft wide:text-[18px] desk:text-[16px]"
          >
            {product.title}
          </h3>
          <p className="text-[12px] leading-[1.3] font-medium text-ink-soft/75 wide:text-[14px] desk:text-[12px]">
            {product.description}{' '}
            <a
              href={product.learnMoreUrl}
              target="_blank"
              rel="noreferrer"
              className="text-link underline underline-offset-2 hover:no-underline"
            >
              Learn More<span className="sr-only"> about {product.title} (opens in a new tab)</span>
            </a>
          </p>
        </div>

        {hasVariants(product) && (
          <VariantSelector
            product={product}
            activeVariantId={variantId}
            onSelect={(id) => selectVariant(product.id, id)}
          />
        )}

        <div className="flex items-end gap-[10px]">
          <QuantityStepper
            value={quantity}
            min={min}
            max={max}
            label={stepperLabel}
            onChange={(next) => setQuantity(product.id, variantId, next)}
          />
          <p className="flex flex-1 flex-col items-end justify-center gap-[3px] self-stretch text-right text-[16px] leading-none tracking-[0.6px] wide:flex-row wide:flex-wrap wide:items-center wide:justify-end desk:flex-col desk:flex-nowrap desk:items-end">
            {product.compareAtPrice != null && (
              <s className="text-sale">
                <span className="sr-only">Regular price </span>
                {formatPrice(product.compareAtPrice, product.billing)}
              </s>
            )}
            <span className="text-price">
              {product.compareAtPrice != null && <span className="sr-only">Sale price </span>}
              {formatPrice(product.price, product.billing)}
            </span>
          </p>
        </div>
      </div>
    </article>
  );
}
