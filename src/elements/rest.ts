/** Room kept between anything resting next to the buddy and the edge of the screen. */
export const MARGIN = 8;

/** What a floating piece asks for. */
interface Rest {
  /** The widest it gets. */
  widest: number;
  /** The least width worth giving it next to the buddy. With less it takes the width of the screen. */
  narrowest: number;
  /** The room it wants above the buddy. With less it goes to whichever side has more. */
  above: number;
}

/**
 * Where a floating piece of the interface goes so that it stays next to the buddy: on the side the buddy is
 * on, above it unless there is more room below, and never wider than the room beside it.
 */
export function restBeside(anchor: DOMRect, { widest, narrowest, above }: Rest) {
  const { clientWidth: width, clientHeight: height } = document.documentElement;
  const right = anchor.left + anchor.width / 2 >= width / 2;
  const room = right ? anchor.right - MARGIN : width - anchor.left - MARGIN;
  const roomy = room >= narrowest;
  const side = roomy
    ? right
      ? { right: `${width - anchor.right}px` }
      : { left: `${anchor.left}px` }
    : { left: `${MARGIN}px` };
  return {
    width,
    height,
    right,
    up: anchor.top >= above || anchor.top >= height - anchor.bottom,
    wide: Math.min(widest, roomy ? room : width - MARGIN * 2),
    side,
  };
}
