import BundleBuilder from './components/BundleBuilder';
import ReviewPanel from './components/ReviewPanel';
import { CartProvider } from './state/CartContext';

export default function App() {
  return (
    <CartProvider>
      <main className="mx-auto grid max-w-[1261px] pt-[31px] pb-[64px] wide:gap-[34px] wide:px-[24px] wide:pt-[49px] desk:max-w-[1244px] desk:grid-cols-[minmax(0,768px)_399px] desk:justify-center desk:gap-[29px]">
        <div className="min-w-0">
          {/* Visible on the mobile frame only; still the page's h1 for screen readers. */}
          <h1 className="mb-[20px] text-center text-[31.875px] leading-[1.1] font-bold tracking-[-0.064px] text-ink-soft wide:sr-only">
            Let’s get started!
          </h1>
          <BundleBuilder />
        </div>
        <ReviewPanel />
      </main>
    </CartProvider>
  );
}
