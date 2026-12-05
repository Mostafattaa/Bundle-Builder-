import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';

const reviewPanel = () => within(screen.getByRole('complementary', { name: 'Your security system' }));
const card = (title) => within(screen.getByRole('article', { name: title }));
const stepHeader = (title) => screen.getByRole('button', { name: new RegExp(`^${title}`) });

describe('Bundle Builder', () => {
  it('loads looking like the design', () => {
    render(<App />);

    expect(stepHeader('Choose your cameras')).toHaveAttribute('aria-expanded', 'true');
    expect(stepHeader('Choose your plan')).toHaveAttribute('aria-expanded', 'false');
    expect(stepHeader('Choose your cameras')).toHaveTextContent('2 selected');
    expect(reviewPanel().getByText('$187.89')).toBeInTheDocument();
    expect(reviewPanel().getByText('$238.81')).toBeInTheDocument();
    expect(reviewPanel().getByText(/You’re saving \$50\.92/)).toBeInTheDocument();
  });

  it('binds the card stepper to the active color and keeps other colors in the review', async () => {
    const user = userEvent.setup();
    render(<App />);
    const cam = card('Wyze Cam v4');

    await user.click(cam.getByRole('button', { name: 'Increase quantity of Wyze Cam v4, White' }));
    expect(cam.getByRole('group', { name: 'Quantity of Wyze Cam v4, White' })).toHaveTextContent('2');

    await user.click(cam.getByRole('button', { name: 'Grey' }));
    expect(cam.getByRole('group', { name: 'Quantity of Wyze Cam v4, Grey' })).toHaveTextContent('0');
    // White x2 is untouched and still listed on the right.
    expect(reviewPanel().getByRole('group', { name: 'Quantity of Wyze Cam v4, White' })).toHaveTextContent('2');

    await user.click(cam.getByRole('button', { name: 'Increase quantity of Wyze Cam v4, Grey' }));
    expect(reviewPanel().getByRole('group', { name: 'Quantity of Wyze Cam v4, Grey' })).toHaveTextContent('1');
    expect(reviewPanel().getByText('Grey')).toBeVisible();
  });

  it('keeps card and review steppers in sync in both directions', async () => {
    const user = userEvent.setup();
    render(<App />);
    const pan = card('Wyze Cam Pan v3');
    const label = 'Quantity of Wyze Cam Pan v3, White';

    await user.click(reviewPanel().getByRole('button', { name: 'Decrease quantity of Wyze Cam Pan v3, White' }));
    expect(pan.getByRole('group', { name: label })).toHaveTextContent('1');

    await user.click(pan.getByRole('button', { name: 'Decrease quantity of Wyze Cam Pan v3, White' }));
    expect(reviewPanel().queryByRole('group', { name: label })).not.toBeInTheDocument();
    expect(stepHeader('Choose your cameras')).toHaveTextContent('1 selected');
  });

  it('locks the steppers of the required hub', async () => {
    const user = userEvent.setup();
    render(<App />);
    const minus = reviewPanel().getByRole('button', { name: 'Decrease quantity of Wyze Sense Hub (Required)' });
    const plus = reviewPanel().getByRole('button', { name: 'Increase quantity of Wyze Sense Hub (Required)' });
    expect(minus).toHaveAttribute('aria-disabled', 'true');
    expect(plus).toHaveAttribute('aria-disabled', 'true');

    await user.click(minus);
    await user.click(plus);
    expect(reviewPanel().getByRole('group', { name: 'Quantity of Wyze Sense Hub (Required)' })).toHaveTextContent('1');
  });

  it('keeps keyboard focus on a card stepper that reaches zero', async () => {
    const user = userEvent.setup();
    render(<App />);
    const minus = card('Wyze Cam v4').getByRole('button', { name: 'Decrease quantity of Wyze Cam v4, White' });

    minus.focus();
    await user.keyboard('{Enter}');
    expect(card('Wyze Cam v4').getByRole('group', { name: 'Quantity of Wyze Cam v4, White' })).toHaveTextContent('0');
    expect(minus).toHaveFocus();
    expect(minus).toHaveAttribute('aria-disabled', 'true');
  });

  it('moves focus to the panel heading when a review line is removed', async () => {
    const user = userEvent.setup();
    render(<App />);
    const minus = reviewPanel().getByRole('button', { name: 'Decrease quantity of Wyze Cam v4, White' });

    minus.focus();
    await user.keyboard('{Enter}');
    expect(screen.getByRole('heading', { name: 'Your security system' })).toHaveFocus();
  });

  it('advances with the Next button', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Next: Choose your plan' }));
    expect(stepHeader('Choose your plan')).toHaveAttribute('aria-expanded', 'true');
    expect(stepHeader('Choose your cameras')).toHaveAttribute('aria-expanded', 'false');
  });

  it('restores a saved system after a reload', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App />);

    await user.click(card('Wyze Cam v4').getByRole('button', { name: 'Black' }));
    await user.click(card('Wyze Cam v4').getByRole('button', { name: 'Increase quantity of Wyze Cam v4, Black' }));
    await user.click(screen.getByRole('button', { name: 'Save my system for later' }));
    expect(screen.getByRole('status')).toHaveTextContent('Saved!');
    unmount();

    render(<App />);
    const cam = card('Wyze Cam v4');
    expect(cam.getByRole('button', { name: 'Black' })).toHaveAttribute('aria-pressed', 'true');
    expect(cam.getByRole('group', { name: 'Quantity of Wyze Cam v4, Black' })).toHaveTextContent('1');
    expect(reviewPanel().getByText('$215.87')).toBeInTheDocument();
  });

  it('does not persist anything until the shopper clicks save', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App />);
    await user.click(card('Wyze Duo Cam Doorbell').getByRole('button', { name: /Increase/ }));
    unmount();

    render(<App />);
    expect(card('Wyze Duo Cam Doorbell').getByRole('group')).toHaveTextContent('0');
  });
});
