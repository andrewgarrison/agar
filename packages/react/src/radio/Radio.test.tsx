import { surfaceCount } from '@agar/core';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { Radio } from './Radio';
import { RadioGroup } from './RadioGroup';
import { RadioIndicator } from './RadioIndicator';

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

const SPEEDS = ['Standard', 'Express', 'Overnight'];

function renderGroup(props: Partial<Parameters<typeof RadioGroup>[0]> = {}): void {
  render(
    <form data-testid="form">
      <RadioGroup aria-label="Shipping" name="shipping" {...props}>
        {SPEEDS.map((speed) => (
          <label key={speed}>
            <Radio value={speed} />
            {speed}
          </label>
        ))}
      </RadioGroup>
    </form>,
  );
}

function radio(name: string): HTMLElement {
  return screen.getByRole('radio', { name });
}

describe(RadioGroup, () => {
  it('is named by its label, and a click checks one radio and unchecks the rest', async () => {
    expect.assertions(4);
    withoutCanvas();
    renderGroup({ defaultValue: 'Standard' });
    expect(screen.getByRole('radiogroup', { name: 'Shipping' })).toHaveClass('agar-radio-group');
    expect(radio('Standard')).toHaveAttribute('aria-checked', 'true');
    await userEvent.click(screen.getByText('Express'));
    expect(radio('Express')).toHaveAttribute('aria-checked', 'true');
    expect(radio('Standard')).toHaveAttribute('aria-checked', 'false');
  });

  it('has one tab stop, and arrow keys move the choice', async () => {
    expect.assertions(3);
    withoutCanvas();
    renderGroup({ defaultValue: 'Express' });
    await userEvent.tab();
    expect(radio('Express')).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    expect(radio('Overnight')).toHaveAttribute('aria-checked', 'true');
    await userEvent.keyboard('{ArrowDown}');
    expect(radio('Standard')).toHaveAttribute('aria-checked', 'true');
  });

  it('reports each change and its reason', async () => {
    expect.assertions(2);
    withoutCanvas();
    const onValueChange = vi.fn<(value: string | null, details: { reason: string }) => void>();
    renderGroup({ onValueChange });
    await userEvent.click(radio('Express'));
    expect(onValueChange).toHaveBeenLastCalledWith('Express', expect.objectContaining({ reason: 'item-press' }));
    await userEvent.keyboard('{ArrowUp}');
    expect(onValueChange).toHaveBeenLastCalledWith('Standard', expect.objectContaining({ reason: 'list-navigation' }));
  });

  it('submits the checked value under its name', async () => {
    expect.assertions(2);
    withoutCanvas();
    renderGroup();
    const form = formIn(screen.getByTestId('form'));
    expect(new FormData(form).get('shipping')).toBeNull();
    await userEvent.click(radio('Overnight'));
    expect(new FormData(form).get('shipping')).toBe('Overnight');
  });

  it('stays put when read-only, and skips a disabled radio', async () => {
    expect.assertions(2);
    withoutCanvas();
    render(
      <>
        <RadioGroup aria-label="Plan" defaultValue="free" readOnly>
          <Radio value="free" aria-label="Free" />
          <Radio value="pro" aria-label="Pro" />
        </RadioGroup>
        <RadioGroup aria-label="Backups" defaultValue="daily">
          <Radio value="hourly" aria-label="Hourly" />
          <Radio value="daily" aria-label="Daily" />
          <Radio value="weekly" aria-label="Weekly" disabled />
        </RadioGroup>
      </>,
    );
    await userEvent.click(radio('Pro'));
    expect(radio('Free')).toHaveAttribute('aria-checked', 'true');
    radio('Daily').focus();
    await userEvent.keyboard('{ArrowDown}');
    expect(radio('Hourly')).toHaveAttribute('aria-checked', 'true');
  });

  it('shows the dot only on the checked radio', async () => {
    expect.assertions(2);
    withoutCanvas();
    renderGroup({ defaultValue: 'Standard' });
    await userEvent.click(radio('Express'));
    expect(radio('Express').querySelector('.agar-radio-indicator')).toBeInTheDocument();
    expect(radio('Standard').querySelector('.agar-radio-indicator:not([data-ending-style])')).toBeNull();
  });
});

describe('radio jelly', () => {
  it('forwards its ref, className and props', () => {
    expect.assertions(3);
    withoutCanvas();
    const ref = createRef<HTMLButtonElement>();
    render(
      <RadioGroup aria-label="Size">
        <Radio ref={ref} value="small" className="mine" aria-label="Small" />
      </RadioGroup>,
    );
    const control = radio('Small');
    expect(ref.current).toBe(control);
    expect(control).toHaveClass('agar-radio', 'mine');
    expect(control.querySelector('canvas')).toHaveAttribute('aria-hidden', 'true');
  });

  it('runs the consumer’s handlers', async () => {
    expect.assertions(2);
    withCanvas();
    const onPointerDown = vi.fn<(event: unknown) => void>();
    const onKeyDown = vi.fn<(event: unknown) => void>();
    render(
      <RadioGroup aria-label="Size">
        <Radio value="small" aria-label="Small" onPointerDown={onPointerDown} onKeyDown={onKeyDown} />
      </RadioGroup>,
    );
    await userEvent.click(radio('Small'));
    await userEvent.keyboard(' ');
    expect(onPointerDown).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ type: 'pointerdown' }));
    expect(onKeyDown).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ key: ' ' }));
  });

  it('keeps the plain fill when there is no canvas to draw on', () => {
    expect.assertions(1);
    withoutCanvas();
    renderGroup({ defaultValue: 'Standard' });
    expect(radio('Standard')).not.toHaveAttribute('data-jelly');
  });

  it('gives every radio its own surface, and cleans up on unmount', () => {
    expect.assertions(3);
    withCanvas();
    const { unmount } = render(
      <RadioGroup aria-label="Size">
        <Radio value="small" aria-label="Small" />
        <Radio value="large" aria-label="Large" />
      </RadioGroup>,
    );
    expect(radio('Small')).toHaveAttribute('data-jelly', 'ready');
    expect(surfaceCount()).toBe(2);
    unmount();
    expect(surfaceCount()).toBe(0);
  });

  it('only reads the state as one jelly pops in and the other shrinks away', async () => {
    expect.assertions(2);
    withCanvas();
    renderGroup({ defaultValue: 'Standard' });
    await userEvent.click(radio('Express'));
    expect(radio('Express')).toHaveAttribute('aria-checked', 'true');
    await userEvent.keyboard('{ArrowUp}');
    expect(radio('Standard')).toHaveAttribute('aria-checked', 'true');
  });

  it('takes a custom mark', () => {
    expect.assertions(1);
    withoutCanvas();
    render(
      <RadioGroup aria-label="Size" defaultValue="small">
        <Radio value="small" aria-label="Small">
          <RadioIndicator className="my-mark">★</RadioIndicator>
        </Radio>
      </RadioGroup>,
    );
    expect(radio('Small').querySelector('.agar-radio-indicator')).toHaveClass('my-mark');
  });
});
