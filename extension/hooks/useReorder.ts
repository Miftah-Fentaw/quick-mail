import {
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
  type PointerEvent,
} from 'react';
import { flushSync } from 'react-dom';

/** How far the pointer moves before a press becomes a drag, not a click. */
const DRAG_THRESHOLD = 4;
/** How close to the edge a dragged item starts scrolling what it is in. */
const SCROLL_ZONE = 36;
const MAX_SCROLL_SPEED = 9;
const SETTLE = { duration: 280, easing: 'cubic-bezier(0.3, 1.25, 0.5, 1)' };

interface ReorderOptions {
  /** The items that can move, in their current order. */
  ids: string[];
  axis: 'x' | 'y';
  /** Has to update the order right away, so the items can glide into place. */
  onReorder: (ids: string[]) => void;
}

interface Slot {
  start: number;
  end: number;
}

interface Press {
  id: string;
  pointerId: number;
  origin: number;
  pointer: number;
  /** What scrolls around the items, if anything. */
  scroller: HTMLElement | null;
  scrollOrigin: number;
  /** Where every item sits. Measured when the drag begins. */
  slots?: Slot[];
  /** Where the item lands if released now. */
  to: number;
}

interface Drag {
  from: number;
  to: number;
  offset: number;
  size: number;
}

function scrollerOf(element: HTMLElement, axis: 'x' | 'y'): HTMLElement | null {
  for (
    let parent = element.parentElement;
    parent;
    parent = parent.parentElement
  ) {
    const { overflowX, overflowY } = getComputedStyle(parent);
    const canScroll =
      axis === 'x'
        ? overflowX === 'auto' && parent.scrollWidth > parent.clientWidth
        : overflowY === 'auto' && parent.scrollHeight > parent.clientHeight;
    if (canScroll) return parent;
  }
  return null;
}

/**
 * Drag to reorder a row or a column. The order only changes on release. Until
 * then, items are shifted to show where the dragged one would land.
 */
export function useReorder({ ids, axis, onReorder }: ReorderOptions) {
  const elements = useRef(new Map<string, HTMLElement>());
  const press = useRef<Press | null>(null);
  const hasDragged = useRef(false);
  const [drag, setDrag] = useState<Drag | null>(null);
  /** The item being moved, until it has come to rest. */
  const [activeId, setActiveId] = useState<string | null>(null);

  const pointerAt = (event: PointerEvent) =>
    axis === 'x' ? event.clientX : event.clientY;
  const shiftBy = (pixels: number) =>
    axis === 'x' ? `${pixels}px 0` : `0 ${pixels}px`;
  const positionOf = (element: HTMLElement) =>
    element.getBoundingClientRect()[axis];

  /** Ignores transforms, so items still gliding from the last move are fine. */
  const measure = (id: string): Slot => {
    const element = elements.current.get(id)!;
    return axis === 'x'
      ? {
          start: element.offsetLeft,
          end: element.offsetLeft + element.offsetWidth,
        }
      : {
          start: element.offsetTop,
          end: element.offsetTop + element.offsetHeight,
        };
  };

  /** Puts an item in its new place and glides everything there. */
  const place = (id: string, to: number) => {
    const next = ids.filter((other) => other !== id);
    next.splice(to, 0, id);

    const before = new Map(
      [...elements.current].map(([key, element]) => [key, positionOf(element)]),
    );
    flushSync(() => {
      setDrag(null);
      setActiveId(id);
      if (next.some((other, index) => other !== ids[index])) onReorder(next);
    });

    const glides: Promise<unknown>[] = [];
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      for (const [key, element] of elements.current) {
        const distance = (before.get(key) ?? 0) - positionOf(element);
        if (Math.abs(distance) < 0.5) continue;
        glides.push(
          element.animate({ translate: [shiftBy(distance), '0 0'] }, SETTLE)
            .finished,
        );
      }
    }
    void Promise.allSettled(glides).then(() => {
      // Unless something else was picked up in the meantime.
      if (!press.current?.slots) setActiveId(null);
    });
  };

  const scrollOf = (scroller: HTMLElement | null) =>
    (axis === 'x' ? scroller?.scrollLeft : scroller?.scrollTop) ?? 0;

  const update = (current: Press) => {
    const { slots } = current;
    const from = ids.indexOf(current.id);
    const own = slots?.[from];
    if (!slots || !own) return;

    const moved =
      current.pointer -
      current.origin +
      scrollOf(current.scroller) -
      current.scrollOrigin;
    const offset = Math.min(
      Math.max(moved, slots[0]!.start - own.start),
      slots.at(-1)!.end - own.end,
    );
    // Items give way once the dragged one covers half of them.
    const middle = (slot: Slot) => (slot.start + slot.end) / 2;
    let to = from;
    while (to > 0 && own.start + offset < middle(slots[to - 1]!)) to--;
    while (
      to < slots.length - 1 &&
      own.end + offset > middle(slots[to + 1]!)
    ) {
      to++;
    }
    current.to = to;
    setDrag({ from, to, offset, size: own.end - own.start });
  };

  /** Scrolls while the item is held near an edge. Runs until it is released. */
  const followScroll = (current: Press, lastScroll: number) => {
    const { scroller, pointer } = current;
    if (!scroller || press.current !== current) return;

    const box = scroller.getBoundingClientRect();
    const [start, end] =
      axis === 'x' ? [box.left, box.right] : [box.top, box.bottom];
    const depth =
      Math.min(pointer - start - SCROLL_ZONE, 0) +
      Math.max(pointer - end + SCROLL_ZONE, 0);
    if (depth !== 0) {
      const speed = Math.min(Math.abs(depth) / 4, MAX_SCROLL_SPEED);
      scroller[axis === 'x' ? 'scrollLeft' : 'scrollTop'] +=
        Math.sign(depth) * speed;
    }

    const scroll = scrollOf(scroller);
    if (scroll !== lastScroll) update(current);
    requestAnimationFrame(() => followScroll(current, scroll));
  };

  const onPointerMove = (event: PointerEvent<HTMLElement>) => {
    const current = press.current;
    if (!current || current.pointerId !== event.pointerId) return;
    if (event.buttons === 0) {
      // Released somewhere else, before it became a drag.
      press.current = null;
      return;
    }
    current.pointer = pointerAt(event);

    if (!current.slots) {
      if (Math.abs(current.pointer - current.origin) < DRAG_THRESHOLD) return;
      event.currentTarget.setPointerCapture(event.pointerId);
      for (const element of elements.current.values()) {
        element.getAnimations().forEach((animation) => animation.cancel());
      }
      current.slots = ids.map(measure);
      hasDragged.current = true;
      setActiveId(current.id);
      current.scroller = scrollerOf(event.currentTarget, axis);
      current.scrollOrigin = scrollOf(current.scroller);
      followScroll(current, current.scrollOrigin);
    }
    update(current);
  };

  const release = (isCancelled: boolean) => {
    const current = press.current;
    press.current = null;
    if (!current?.slots) return;
    place(current.id, isCancelled ? ids.indexOf(current.id) : current.to);
    // The click that follows a drag arrives before this runs.
    setTimeout(() => (hasDragged.current = false));
  };

  const styleFor = (index: number): CSSProperties | undefined => {
    if (!drag) return undefined;
    const { from, to, offset, size } = drag;
    if (index === from) return { translate: shiftBy(offset) };
    const shift =
      index > from && index <= to ? -size : index < from && index >= to ? size : 0;
    return {
      translate: shiftBy(shift),
      transition: 'translate 0.2s cubic-bezier(0.25, 1, 0.4, 1)',
    };
  };

  return {
    isReordering: activeId !== null,

    /** Moves an item one place, for the keyboard. Returns its new index. */
    moveBy: (id: string, step: -1 | 1): number => {
      const to = ids.indexOf(id) + step;
      if (to < 0 || to >= ids.length) return to - step;
      place(id, to);
      return to;
    },

    /** Spread on every item that can move. */
    itemProps: (id: string) => ({
      ref: (element: HTMLElement | null) => {
        if (element) elements.current.set(id, element);
        else elements.current.delete(id);
      },
      style: styleFor(ids.indexOf(id)),
      'data-moving': activeId === id || undefined,
      onPointerDown: (event: PointerEvent) => {
        if (event.button !== 0) return;
        press.current = {
          id,
          pointerId: event.pointerId,
          origin: pointerAt(event),
          pointer: pointerAt(event),
          scroller: null,
          scrollOrigin: 0,
          to: ids.indexOf(id),
        };
      },
      onPointerMove,
      onPointerUp: () => release(false),
      onPointerCancel: () => release(true),
      onClickCapture: (event: MouseEvent) => {
        if (!hasDragged.current) return;
        event.preventDefault();
        event.stopPropagation();
      },
    }),
  };
}
