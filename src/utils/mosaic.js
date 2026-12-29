/** Rows in the height of the smallest card. */
export const SMALL = 3;

// [columns, rows]. The heights are close to each other, so that no picture becomes a
// flat strip or a tall column.
const SHAPES = [[1, SMALL], [1, 4], [2, 5]];
const TALL = 1;
const BIG = 2;

// Posts come in pages of 12. Every page is a block with a straight bottom edge, so
// loading more posts does not move the ones already on the screen.
const BLOCK = 12;
// The share of small cards to aim for, and how far from it is still fine
const SHARE = 2 / 3;
const NEAR = 0.09;
const MAX_STEPS = 3000;

const hash = (text) => {
  let value = 2166136261;
  for (const letter of text) value = Math.imul(value ^ letter.codePointAt(0), 16777619);
  return value >>> 0;
};

/** The same numbers between 0 and 1 for the same seed. */
const randomFrom = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let value = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
  return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
};

/** How many tiles of every shape fill the columns exactly, the best mix first. */
const mixes = (count, columns) => {
  const found = [];
  for (let small = 0; small <= count; small += 1) {
    for (let big = 0; small + big <= count && (!big || columns > 1); big += 1) {
      const counts = [small, count - small - big, big];
      const space = counts.reduce((sum, n, i) => sum + n * SHAPES[i][0] * SHAPES[i][1], 0);
      if (space % columns) continue;
      const off = Math.abs(small / count - SHARE);
      const uneven = Math.abs(counts[1] - big) + (big ? 0 : 2);
      found.push({ counts, bottom: space / columns, off, score: off * 100 + uneven });
    }
  }
  return found.sort((a, b) => a.score - b.score);
};

/**
 * Places the mix in a random order without holes, or null.
 * `lead` has the shapes that the first tiles must have. With `apart`, a big tile does
 * not go right below another one.
 */
const arrange = ({ counts, bottom }, columns, random, lead, apart) => {
  let steps = 0;
  const next = (ends, left, index, lastBig) => {
    const row = Math.min(...ends);
    if (row === bottom) return [];
    steps += 1;
    if (steps > MAX_STEPS) return null;
    // Always the highest free place, and a big tile only where both columns end together
    const column = ends.indexOf(row);
    const order = left
      .map((n, shape) => [n && random() ** (1 / n), shape])
      .filter(([weight, shape]) => weight && (lead[index] ?? shape) === shape)
      .sort((a, b) => b[0] - a[0]);
    for (const [, shape] of order) {
      const [w, h] = SHAPES[shape];
      const rest = bottom - row - h;
      if (rest < 0 || (rest > 0 && rest < SMALL) || (w > 1 && ends[column + 1] !== row)) continue;
      const tile = { row, column, w, h };
      if (apart && shape === BIG && lastBig && Math.abs(lastBig.column - column) < 2 && row < lastBig.row + h + SMALL) continue;
      const tiles = next(
        ends.map((end, i) => (i >= column && i < column + w ? end + h : end)),
        left.map((n, i) => (i === shape ? n - 1 : n)),
        index + 1,
        shape === BIG ? tile : lastBig
      );
      if (tiles) return [tile, ...tiles];
    }
    return null;
  };
  return next(Array(columns).fill(0), counts, 0, null);
};

const block = (ids, columns, { near = 1, first = false } = {}) => {
  const random = randomFrom(hash(ids[0]));
  const place = (lead, limit) => {
    for (const mix of mixes(ids.length, columns)) {
      if (mix.off > limit) continue;
      const tiles = arrange(mix, columns, random, lead, true) ?? arrange(mix, columns, random, lead, false);
      if (tiles) return { tiles, bottom: mix.bottom };
    }
    return null;
  };
  if (!first) return place([], near);
  // The newest post is big, with a tall one beside it, so the first screen starts strong
  const beside = columns > 3 && random() < 0.5 ? [BIG, undefined, TALL] : [BIG, TALL];
  return place(beside, NEAR) ?? place([BIG], NEAR) ?? place(beside, 2 * NEAR) ?? place([BIG], 2 * NEAR) ?? place([], near);
};

/**
 * Tiles of different sizes that fill a grid completely: { row, column, w, h } for
 * every id, in order. About two thirds are small. A few ids may get fewer columns,
 * because they cannot fill more.
 */
export const mosaic = (ids, mostColumns) => {
  if (ids.length < BLOCK) {
    for (let columns = Math.min(mostColumns, ids.length); columns > 0; columns -= 1) {
      const found = block(ids, columns, { first: true });
      if (found) return { columns, tiles: found.tiles };
    }
    return { columns: 1, tiles: [] };
  }

  const columns = mostColumns;
  const blocks = [];
  for (let start = 0; start < ids.length; start += BLOCK) blocks.push(ids.slice(start, start + BLOCK));
  // The last posts join the block before them if they cannot fill one well themselves
  if (blocks.at(-1).length < BLOCK && !block(blocks.at(-1), columns, { near: NEAR })) {
    const last = blocks.pop();
    blocks.push([...blocks.pop(), ...last]);
  }

  const filled = blocks.map((part, i) => block(part, columns, { first: i === 0 }));
  if (filled.includes(null)) return mosaic(ids, columns - 1);

  let top = 0;
  const tiles = filled.flatMap(({ tiles: placed, bottom }) => {
    const moved = placed.map((tile) => ({ ...tile, row: tile.row + top }));
    top += bottom;
    return moved;
  });
  return { columns, tiles };
};
