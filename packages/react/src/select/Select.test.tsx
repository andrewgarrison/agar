import { surfaceCount } from '@agar/core';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import type { JSX } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import type { SelectProps } from './index';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectGroupLabel,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from './index';

// After a close, UI SDK checks once more in a timer that focus went back to
// the trigger. Let it run inside the test, or it fires after this file's
// jsdom is gone.
afterEach(async () => {
  let drained = false;
  setTimeout(() => {
    drained = true;
  }, 0);
  await waitFor(() => {
    if (!drained) {
      throw new Error('UI SDK’s focus check is still pending');
    }
  });
});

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

function Flavour(props: Omit<SelectProps, 'children'>): JSX.Element {
  return (
    <Select {...props}>
      <SelectLabel>Flavour</SelectLabel>
      <SelectTrigger>
        <SelectValue placeholder="Pick a flavour" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="grape">Grape</SelectItem>
        <SelectItem value="lemon" disabled>
          Lemon
        </SelectItem>
        <SelectItem value="lime">Lime</SelectItem>
        <SelectItem value="peach">Peach</SelectItem>
      </SelectContent>
    </Select>
  );
}

// A select with every part that takes a className, open.
function grouped(): JSX.Element {
  return (
    <Select defaultOpen>
      <SelectLabel className="my-label">Flavour</SelectLabel>
      <SelectTrigger />
      <SelectContent>
        <SelectGroup className="my-group">
          <SelectGroupLabel className="my-group-label">Berries</SelectGroupLabel>
          <SelectItem value="grape" className="my-item">
            Grape
          </SelectItem>
        </SelectGroup>
        <SelectSeparator className="my-separator" />
      </SelectContent>
    </Select>
  );
}

function formNamed(name: string): HTMLFormElement {
  const form = screen.getByRole('form', { name });
  if (!(form instanceof HTMLFormElement)) {
    throw new TypeError('expected a form');
  }
  return form;
}

function trigger(): HTMLElement {
  return screen.getByRole('combobox', { name: 'Flavour' });
}

describe(Select, () => {
  it('names the trigger by the label, and shows the value', () => {
    expect.assertions(2);
    withoutCanvas();
    render(<Flavour defaultValue="lime" />);
    expect(trigger()).toHaveTextContent('Lime');
    expect(trigger()).toHaveAttribute('aria-expanded', 'false');
  });

  it('opens a list named by the label, with the value selected', async () => {
    expect.assertions(4);
    withoutCanvas();
    render(<Flavour defaultValue="lime" />);
    await userEvent.click(trigger());
    expect(screen.getByRole('listbox', { name: 'Flavour' })).toBeInTheDocument();
    expect(trigger()).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getAllByRole('option')).toHaveLength(4);
    expect(screen.getByRole('option', { name: 'Lime' })).toHaveAttribute('aria-selected', 'true');
  });

  it('shows the placeholder until something is selected', () => {
    expect.assertions(2);
    withoutCanvas();
    render(<Flavour />);
    expect(trigger()).toHaveTextContent('Pick a flavour');
    expect(trigger().querySelector('.agar-select-value')).toHaveAttribute('data-placeholder');
  });

  it('chooses with the keyboard, and reports why', async () => {
    expect.assertions(2);
    withoutCanvas();
    const onValueChange = vi.fn<(value: string | null, details: { reason: string }) => void>();
    render(<Flavour defaultValue="grape" onValueChange={onValueChange} />);
    trigger().focus();
    // Down skips the disabled Lemon.
    await userEvent.keyboard('{Enter}{ArrowDown}{Enter}');
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith('lime', expect.objectContaining({ reason: 'item-press' }));
    expect(trigger()).toHaveTextContent('Lime');
  });

  it('returns focus to the trigger once chosen', async () => {
    expect.assertions(2);
    withoutCanvas();
    render(<Flavour defaultValue="grape" />);
    trigger().focus();
    await userEvent.keyboard('{Enter}{ArrowDown}{Enter}');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(trigger()).toHaveFocus();
  });

  it('closes on Escape without changing the value', async () => {
    expect.assertions(3);
    withoutCanvas();
    const onValueChange = vi.fn<(value: string | null) => void>();
    render(<Flavour defaultValue="grape" onValueChange={onValueChange} />);
    await userEvent.click(trigger());
    await userEvent.keyboard('{ArrowDown}{Escape}');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(onValueChange).not.toHaveBeenCalled();
    expect(trigger()).toHaveTextContent('Grape');
  });

  it('chooses with the pointer, and not a disabled option', async () => {
    expect.assertions(3);
    withoutCanvas();
    const onValueChange = vi.fn<(value: string | null) => void>();
    render(<Flavour onValueChange={onValueChange} />);
    await userEvent.click(trigger());
    await userEvent.click(screen.getByRole('option', { name: 'Lemon' }));
    expect(onValueChange).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('option', { name: 'Peach' }));
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith('peach', expect.anything());
    expect(trigger()).toHaveTextContent('Peach');
  });

  it('follows a controlled value', async () => {
    expect.assertions(2);
    withoutCanvas();
    const onValueChange = vi.fn<(value: string | null) => void>();
    const { rerender } = render(<Flavour value="grape" onValueChange={onValueChange} />);
    await userEvent.click(trigger());
    await userEvent.click(screen.getByRole('option', { name: 'Peach' }));
    // It asks, but the value is yours.
    expect(trigger()).toHaveTextContent('Grape');
    rerender(<Flavour value="peach" onValueChange={onValueChange} />);
    expect(trigger()).toHaveTextContent('Peach');
  });

  it('submits its value with a form', () => {
    expect.assertions(1);
    withoutCanvas();
    render(
      <form aria-label="Order">
        <Flavour name="flavour" defaultValue="peach" />
      </form>,
    );
    expect(new FormData(formNamed('Order')).get('flavour')).toBe('peach');
  });

  it("can't be opened while disabled", async () => {
    expect.assertions(1);
    withoutCanvas();
    render(<Flavour disabled />);
    await userEvent.click(trigger());
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });
});

describe(SelectContent, () => {
  it('forwards refs and classNames to the trigger and list', async () => {
    expect.assertions(4);
    withoutCanvas();
    const triggerRef = createRef<HTMLButtonElement>();
    const contentRef = createRef<HTMLDivElement>();
    render(
      <Select defaultOpen defaultValue="grape">
        <SelectTrigger ref={triggerRef} className="my-trigger" aria-label="Flavour">
          <SelectValue />
        </SelectTrigger>
        <SelectContent ref={contentRef} className="my-content">
          <SelectItem value="grape">Grape</SelectItem>
        </SelectContent>
      </Select>,
    );
    const list = await screen.findByRole('listbox');
    expect(triggerRef.current).toHaveClass('agar-select-trigger', 'my-trigger');
    expect(contentRef.current).toBe(list);
    expect(list).toHaveClass('agar-select-content', 'my-content');
    expect(screen.getByRole('option', { name: 'Grape' })).toHaveClass('agar-select-item');
  });

  it('forwards classNames to the label, items, groups and separators', async () => {
    expect.assertions(5);
    withoutCanvas();
    render(grouped());
    const list = await screen.findByRole('listbox');
    expect(screen.getByText('Flavour')).toHaveClass('agar-select-label', 'my-label');
    expect(screen.getByRole('option', { name: 'Grape' })).toHaveClass('agar-select-item', 'my-item');
    expect(screen.getByRole('group', { name: 'Berries' })).toHaveClass('agar-select-group', 'my-group');
    expect(screen.getByText('Berries')).toHaveClass('agar-select-group-label', 'my-group-label');
    expect(list.querySelector('.my-separator')).toHaveClass('agar-select-separator');
  });

  it('keeps the plain panel and highlight when there is no canvas to draw on', async () => {
    expect.assertions(4);
    withoutCanvas();
    render(<Flavour />);
    await userEvent.click(trigger());
    const list = screen.getByRole('listbox');
    expect(list).not.toHaveAttribute('data-jelly');
    expect(list.querySelector('.agar-select-list')).not.toHaveAttribute('data-jelly');
    const [panel, highlight] = list.querySelectorAll('canvas');
    expect(panel).toHaveAttribute('aria-hidden', 'true');
    expect(highlight).toHaveAttribute('aria-hidden', 'true');
  });

  it('hands the panel and highlight to the jelly when it can draw, and cleans up on unmount', () => {
    expect.assertions(4);
    withCanvas();
    const { container, unmount } = render(<Flavour />);
    const document = container.ownerDocument;
    // The list stays in the page while closed, so the jelly is ready before the first open.
    expect(document.querySelector('.agar-select-content')).toHaveAttribute('data-jelly', 'ready');
    expect(document.querySelector('.agar-select-list')).toHaveAttribute('data-jelly', 'ready');
    // The trigger's button glass, the panel, and the highlight.
    expect(surfaceCount()).toBe(3);
    unmount();
    expect(surfaceCount()).toBe(0);
  });

  it('must be inside a Select', () => {
    expect.assertions(2);
    withoutCanvas();
    vi.spyOn(console, 'error').mockReturnValue(undefined);
    expect(() => render(<SelectContent />)).toThrow('<SelectContent> must be inside a <Select>');
    expect(() => render(<SelectTrigger />)).toThrow('<SelectTrigger> must be inside a <Select>');
  });
});
