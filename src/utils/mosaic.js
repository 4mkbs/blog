/** Rows in the height of the smallest card. */
export const SMALL = 3;

// [columns, rows, how often]. The heights are close to each other, so that no picture
// becomes a flat strip or a tall column.
const SHAPES = [
  [1, SMALL, 45],
  [1, 4, 30],
  [2, 5, 25],
  [1, 5, 0], // only where the bottom edge cannot be straight without it
];
const TOTAL = SHAPES.reduce((sum, [, , share]) => sum + share, 0);
const TALLEST = 5;
const MAX_TAIL = 10;

const hash = (text) => {
  let value = 2166136261;
  for (const letter of text) value = Math.imul(value ^ letter.codePointAt(0), 16777619);
  return (value ^ (value >>> 15)) >>> 0;
};

/** Looks random, but a post keeps its shape on every visit. */
const shapeOf = (id) => {
  let left = hash(id) % TOTAL;
  return SHAPES.find(([, , share]) => (left -= share) < 0);
};

// `ends` is the row where every column ends so far. The next tile goes to the highest
// free place, and a wide one only where both columns end together: so there are no holes.
const nextColumn = (ends) => ends.indexOf(Math.min(...ends));
const fits = (ends, column, w) => w === 1 || ends[column + 1] === ends[column];
const add = (ends, column, w, h) => ends.map((end, i) => (i >= column && i < column + w ? end + h : end));

/** `count` tiles that bring every column to `bottom`, or null. */
const finish = (ends, bottom, count, shapes) => {
  const space = ends.reduce((sum, end) => sum + bottom - end, 0);
  if (!count) return space ? null : [];
  if (space < count * SMALL || space > count * 2 * TALLEST) return null;
  const column = nextColumn(ends);
  for (const [w, h] of shapes) {
    const left = bottom - ends[column] - h;
    if (!fits(ends, column, w) || left < 0 || (left > 0 && left < SMALL)) continue;
    const rest = finish(add(ends, column, w, h), bottom, count - 1, shapes);
    if (rest) return [{ row: ends[column], column, w, h }, ...rest];
  }
  return null;
};

const fill = (ids, columns) => {
  const steps = [Array(columns).fill(0)];
  const tiles = [];
  let wideWaiting = 0;
  for (const id of ids) {
    const ends = steps.at(-1);
    const column = nextColumn(ends);
    let [w, h] = shapeOf(id);
    if (w > 1) wideWaiting += 1;
    // A wide tile without room waits for the next place that has it
    if (wideWaiting && fits(ends, column, 2)) {
      [w, h] = [2, TALLEST];
      wideWaiting -= 1;
    } else if (w > 1) {
      [w, h] = [1, 4];
    }
    tiles.push({ row: ends[column], column, w, h });
    steps.push(add(ends, column, w, h));
  }

  // Only as many of the last tiles as needed get another shape
  for (const shapes of [SHAPES.slice(0, -1), SHAPES]) {
    for (let count = 0; count <= Math.min(ids.length, MAX_TAIL); count += 1) {
      const start = ids.length - count;
      const lowest = Math.max(...steps[start]);
      for (let bottom = lowest; bottom <= lowest + 2 * TALLEST; bottom += 1) {
        const tail = finish(steps[start], bottom, count, shapes);
        if (tail) return [...tiles.slice(0, start), ...tail];
      }
    }
  }
  return null;
};

/**
 * Tiles of different sizes that fill a grid completely: { row, column, w, h } for
 * every id, in order. A few ids may get fewer columns, because they cannot fill more.
 */
export const mosaic = (ids, mostColumns) => {
  for (let columns = Math.min(mostColumns, ids.length); columns > 0; columns -= 1) {
    const tiles = fill(ids, columns);
    if (tiles) return { columns, tiles };
  }
  return { columns: 1, tiles: [] };
};
