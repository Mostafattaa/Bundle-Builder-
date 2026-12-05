import { productsForStep } from '../data/catalog';
import { useCart } from '../state/CartContext';
import { getSelectedCount } from '../state/cart';
import { CaretIcon, ResponsiveIcon } from './Icons';
import ProductCard from './ProductCard';

export default function BuilderStep({ step, index, total, nextStep, onNext }) {
  const { state, toggleStep } = useCart();
  const open = state.openStepId === step.id;
  const selectedCount = getSelectedCount(state, step.id);
  const headerId = `step-${step.id}-header`;
  const panelId = `step-${step.id}-panel`;

  return (
    <section
      aria-labelledby={headerId}
      className={`flex flex-col gap-[5px] transition-colors ${
        open ? 'bg-surface pt-[15px] wide:rounded-[10px]' : 'pt-[5px] first:pt-0 wide:pt-0'
      }`}
    >
      <p
        className={`px-[15px] text-[10px] leading-none font-medium tracking-[1.6px] text-label uppercase wide:text-[12px] ${
          open ? 'desk:text-[12px]' : 'desk:text-[10px]'
        }`}
      >
        Step {index + 1} of {total}
      </p>

      <div className={`border-t-[0.5px] border-ink-soft ${open ? '' : 'border-b-[0.5px]'}`}>
        <h2>
          <button
            id={headerId}
            type="button"
            aria-expanded={open}
            aria-controls={panelId}
            onClick={() => toggleStep(step.id)}
            className={`flex w-full cursor-pointer items-center justify-between gap-[3px] px-[15px] pt-[20px] text-left ${
              open ? 'pb-[15px]' : 'pb-[20px]'
            }`}
          >
            <span className="flex min-w-0 flex-1 items-center gap-[8px]">
              <span className="flex min-w-[20px] shrink-0 items-center justify-center wide:min-w-[30px] desk:min-w-[26px]">
                <ResponsiveIcon src={step.icon} />
              </span>
              <span className="text-[18px] leading-none font-semibold text-ink wide:text-[28px] desk:text-[22px]">
                {step.title}
              </span>
            </span>
            <span className="flex shrink-0 items-center gap-[4px] text-brand">
              {selectedCount > 0 && (
                <span
                  className={`text-center text-[14px] leading-[16px] font-medium whitespace-nowrap ${
                    open ? '' : 'wide:hidden'
                  }`}
                >
                  {selectedCount} selected
                </span>
              )}
              <CaretIcon up={open} />
            </span>
          </button>
        </h2>

        <div
          id={panelId}
          role="region"
          aria-labelledby={headerId}
          inert={!open}
          className={`grid transition-[grid-template-rows] duration-300 ease-out ${
            open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
          }`}
        >
          <div className="overflow-hidden">
            <div className="flex flex-col items-center gap-[15px] px-[15px] pb-[20px]">
              <div className="grid w-full grid-cols-1 gap-[15px] wide:grid-cols-[repeat(auto-fill,minmax(190px,1fr))] desk:grid-cols-2">
                {productsForStep(step.id).map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              <button
                type="button"
                onClick={() => onNext(step.id)}
                className="flex h-[39px] cursor-pointer items-center justify-center rounded-[7px] border border-brand px-[24px] py-[5px] text-center text-[18px] leading-[24px] font-semibold whitespace-nowrap text-brand transition-colors hover:bg-brand hover:text-white"
              >
                {nextStep ? `Next: ${nextStep.title}` : 'Review your system'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
