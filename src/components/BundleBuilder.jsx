import { useEffect, useRef } from 'react';
import catalog from '../data/catalog';
import { useCart } from '../state/CartContext';
import BuilderStep from './BuilderStep';

function scrollAndFocus(element) {
  if (!element) return;
  const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  element.scrollIntoView?.({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
  element.focus({ preventScroll: true });
}

export default function BundleBuilder() {
  const { state, openStep } = useCart();
  const { steps } = catalog;
  // Focus is only moved after a "Next" click, never on a plain header toggle.
  const focusAfterOpen = useRef(null);

  useEffect(() => {
    if (focusAfterOpen.current && focusAfterOpen.current === state.openStepId) {
      scrollAndFocus(document.getElementById(`step-${state.openStepId}-header`));
      focusAfterOpen.current = null;
    }
  }, [state.openStepId]);

  function handleNext(stepId) {
    const next = steps[steps.findIndex((step) => step.id === stepId) + 1];
    if (next) {
      focusAfterOpen.current = next.id;
      openStep(next.id);
    } else {
      scrollAndFocus(document.getElementById('review-heading'));
    }
  }

  return (
    <div className="flex flex-col wide:gap-[13px]">
      {steps.map((step, index) => (
        <BuilderStep
          key={step.id}
          step={step}
          index={index}
          total={steps.length}
          nextStep={steps[index + 1]}
          onNext={handleNext}
        />
      ))}
    </div>
  );
}
