// room kept around anything resting next to the buddy, and the least width worth giving it
export const MARGIN = 8;
const NARROWEST = 200;
const TOP_ROOM = 150;

/**
 * Where a floating piece of the interface goes so that it stays next to the buddy: on the side the buddy is
 * on, above it unless it is near the top of the screen, and never wider than the room beside it.
 */
export function restBeside(anchor: DOMRect, max: number) {
  const { clientWidth: width, clientHeight: height } = document.documentElement;
  const right = anchor.left + anchor.width / 2 >= width / 2;
  const room = right ? anchor.right - MARGIN : width - anchor.left - MARGIN;
  const roomy = room >= NARROWEST;
  const side = roomy
    ? right
      ? { right: `${width - anchor.right}px` }
      : { left: `${anchor.left}px` }
    : { left: `${MARGIN}px` };
  return {
    width,
    height,
    right,
    up: anchor.top >= TOP_ROOM,
    wide: roomy ? Math.min(max, room) : Math.min(max, width - MARGIN * 2),
    side,
  };
}
