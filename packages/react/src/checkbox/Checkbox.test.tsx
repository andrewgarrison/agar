import { surfaceCount } from '@agar/core';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { Checkbox } from './Checkbox';
import { CheckboxGroup } from './CheckboxGroup';
import { CheckboxIndicator } from './CheckboxIndicator';

function isContext(value: unknown): value is CanvasRenderingContext2D {
  return (
    (typeof value === 'function' || typeof value === 'object') &&
    value !== null &&
    typeof Reflect.get(value, 'drawImage') === 'function'
  );
}

// A 2D context that accepts every call, so the stage can draw in jsdom.
function fakeContext(): CanvasRenderingContext2D {
  const fake: unknown = new Proxy(() => fake, { get: () => fake });
  if (!isContext(fake)) {
    throw new TypeError('expected a context');
  }
  return fake;
}

function withCanvas(): void {
  const context = fakeContext();
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation((kind: string) =>
    kind === '2d' ? context : null,
  );
}

function withoutCanvas(): void {
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
}

function formIn(element: HTMLElement): HTMLFormElement {
  if (!(element instanceof HTMLFormElement)) {
    throw new TypeError('expected a form');
  }
  return element;
}

function renderCheckbox(props: Parameters<typeof Checkbox>[0] = {}): HTMLElement {
  render(
    <label>
      <Checkbox {...props} />
      Accept the terms
    </label>,
  );
  return screen.getByRole('checkbox', { name: 'Accept the terms' });
}

describe(Checkbox, () => {
  it('is named by its label and toggles on click', async () => {
    expect.assertions(3);
    withoutCanvas();
    const control = renderCheckbox();
    expect(control).toHaveAttribute('aria-checked', 'false');
    await userEvent.click(control);
    expect(control).toHaveAttribute('aria-checked', 'true');
    await userEvent.click(screen.getByText('Accept the terms'));
    expect(control).toHaveAttribute('aria-checked', 'false');
  });

  it('toggles with Space, never with Enter', async () => {
    expect.assertions(2);
    withoutCanvas();
    const control = renderCheckbox();
    control.focus();
    await userEvent.keyboard('{Enter}');
    expect(control).toHaveAttribute('aria-checked', 'false');
    await userEvent.keyboard(' ');
    expect(control).toHaveAttribute('aria-checked', 'true');
  });

  it('reports each change and its reason', async () => {
    expect.assertions(1);
    withoutCanvas();
    const onCheckedChange = vi.fn<(checked: boolean | 'indeterminate', details: { reason: string }) => void>();
    const control = renderCheckbox({ onCheckedChange });
    await userEvent.click(control);
    expect(onCheckedChange).toHaveBeenCalledExactlyOnceWith(true, expect.objectContaining({ reason: 'press' }));
  });

  it('is mixed while indeterminate, and checked once pressed', async () => {
    expect.assertions(3);
    withoutCanvas();
    const control = renderCheckbox({ defaultChecked: 'indeterminate' });
    expect(control).toHaveAttribute('aria-checked', 'mixed');
    expect(control.querySelector('.agar-checkbox-indicator')).toHaveAttribute('data-indeterminate');
    await userEvent.click(control);
    expect(control).toHaveAttribute('aria-checked', 'true');
  });

  it('stays put when disabled or read-only', async () => {
    expect.assertions(2);
    withoutCanvas();
    render(
      <>
        <label>
          <Checkbox disabled />
          Disabled
        </label>
        <label>
          <Checkbox readOnly defaultChecked />
          Read-only
        </label>
      </>,
    );
    await userEvent.click(screen.getByRole('checkbox', { name: 'Disabled' }));
    await userEvent.click(screen.getByRole('checkbox', { name: 'Read-only' }));
    expect(screen.getByRole('checkbox', { name: 'Disabled' })).toHaveAttribute('aria-checked', 'false');
    expect(screen.getByRole('checkbox', { name: 'Read-only' })).toHaveAttribute('aria-checked', 'true');
  });

  it('submits its name and value while checked', async () => {
    expect.assertions(2);
    withoutCanvas();
    render(
      <form data-testid="form">
        <label>
          <Checkbox name="digest" value="weekly" />
          Weekly digest
        </label>
      </form>,
    );
    const form = formIn(screen.getByTestId('form'));
    expect(new FormData(form).get('digest')).toBeNull();
    await userEvent.click(screen.getByRole('checkbox', { name: 'Weekly digest' }));
    expect(new FormData(form).get('digest')).toBe('weekly');
  });

  it('shows the check only while checked', async () => {
    expect.assertions(2);
    withoutCanvas();
    const control = renderCheckbox();
    expect(control.querySelector('.agar-checkbox-indicator')).toBeNull();
    await userEvent.click(control);
    expect(control.querySelector('.agar-checkbox-indicator')).toBeInTheDocument();
  });
});

describe('checkbox jelly', () => {
  it('forwards its ref, className and props', () => {
    expect.assertions(3);
    withoutCanvas();
    const ref = createRef<HTMLButtonElement>();
    render(<Checkbox ref={ref} className="mine" aria-label="Remember me" />);
    const control = screen.getByRole('checkbox', { name: 'Remember me' });
    expect(ref.current).toBe(control);
    expect(control).toHaveClass('agar-checkbox', 'mine');
    expect(control.querySelector('canvas')).toHaveAttribute('aria-hidden', 'true');
  });

  it('runs the consumer’s handlers', async () => {
    expect.assertions(2);
    withCanvas();
    const onPointerDown = vi.fn<(event: unknown) => void>();
    const onKeyDown = vi.fn<(event: unknown) => void>();
    const control = renderCheckbox({ onPointerDown, onKeyDown });
    await userEvent.click(control);
    await userEvent.keyboard(' ');
    expect(onPointerDown).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ type: 'pointerdown' }));
    expect(onKeyDown).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ key: ' ' }));
  });

  it('keeps the plain fill when there is no canvas to draw on', () => {
    expect.assertions(1);
    withoutCanvas();
    expect(renderCheckbox({ defaultChecked: true })).not.toHaveAttribute('data-jelly');
  });

  it('hands the fill to the jelly when it can draw, and cleans up on unmount', () => {
    expect.assertions(3);
    withCanvas();
    const { unmount } = render(<Checkbox aria-label="Remember me" />);
    expect(screen.getByRole('checkbox', { name: 'Remember me' })).toHaveAttribute('data-jelly', 'ready');
    expect(surfaceCount()).toBe(1);
    unmount();
    expect(surfaceCount()).toBe(0);
  });

  it('only reads the state as the jelly pops in and shrinks away', async () => {
    expect.assertions(2);
    withCanvas();
    const control = renderCheckbox();
    await userEvent.click(control);
    expect(control).toHaveAttribute('aria-checked', 'true');
    await userEvent.click(control);
    expect(control).toHaveAttribute('aria-checked', 'false');
  });

  it('takes a custom mark', () => {
    expect.assertions(1);
    withoutCanvas();
    render(
      <Checkbox aria-label="Remember me" defaultChecked>
        <CheckboxIndicator className="my-mark">✓</CheckboxIndicator>
      </Checkbox>,
    );
    expect(screen.getByRole('checkbox', { name: 'Remember me' }).querySelector('.agar-checkbox-indicator')).toHaveClass(
      'my-mark',
    );
  });
});

const TOPPINGS = ['Cheese', 'Olives', 'Peppers'];

function renderGroup(props: Partial<Parameters<typeof CheckboxGroup>[0]> = {}): void {
  render(
    <form data-testid="form">
      <CheckboxGroup aria-label="Toppings" name="toppings" allValues={TOPPINGS} {...props}>
        <label>
          <Checkbox parent />
          All toppings
        </label>
        {TOPPINGS.map((topping) => (
          <label key={topping}>
            <Checkbox value={topping} />
            {topping}
          </label>
        ))}
      </CheckboxGroup>
    </form>,
  );
}

describe(CheckboxGroup, () => {
  it('is named by its label and submits every checked value', async () => {
    expect.assertions(2);
    withoutCanvas();
    renderGroup({ defaultValue: ['Cheese'] });
    expect(screen.getByRole('group', { name: 'Toppings' })).toHaveClass('agar-checkbox-group');
    await userEvent.click(screen.getByRole('checkbox', { name: 'Peppers' }));
    const form = formIn(screen.getByTestId('form'));
    expect(new FormData(form).getAll('toppings')).toStrictEqual(['Cheese', 'Peppers']);
  });

  it('has a parent that is mixed in between, and checks them all', async () => {
    expect.assertions(3);
    withoutCanvas();
    const onValueChange = vi.fn<(value: string[]) => void>();
    renderGroup({ defaultValue: ['Olives'], onValueChange });
    const parent = screen.getByRole('checkbox', { name: 'All toppings' });
    expect(parent).toHaveAttribute('aria-checked', 'mixed');
    await userEvent.click(parent);
    expect(parent).toHaveAttribute('aria-checked', 'true');
    expect(onValueChange).toHaveBeenLastCalledWith(TOPPINGS, expect.anything());
  });
});
