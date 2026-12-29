// [columns, rows, how often]. None is wider than it is high: that would cut its
// picture down to a flat strip.
const SHAPES = [
  [1, 1, 50],
  [1, 2, 25],
  [2, 2, 25],
];
const TOTAL = SHAPES.reduce((sum, [, , share]) => sum + share, 0);
const MAX_TAIL = 8;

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

/** Puts a tile in the first empty cell, narrower if there is no room. Never leaves a hole. */
const place = (rows, columns, [wide, high]) => {
  const next = rows.map((row) => [...row]);
  let row = next.findIndex((cells) => cells.includes(false));
  if (row < 0) row = next.push(Array(columns).fill(false)) - 1;
  const column = next[row].indexOf(false);
  let w = 1;
  while (w < wide && next[row][column + w] === false) w += 1;
  while (next.length < row + high) next.push(Array(columns).fill(false));
  for (let r = row; r < row + high; r += 1) next[r].fill(true, column, column + w);
  return { rows: next, tile: { row, column, w, h: high } };
};

const isFull = (rows) => rows.every((row) => !row.includes(false));

/** Shapes for the last tiles that make the bottom edge straight, or null. */
const finish = (rows, columns, count, shapes) => {
  if (!count) return isFull(rows) ? [] : null;
  for (const shape of shapes) {
    const { rows: next, tile } = place(rows, columns, shape);
    const rest = finish(next, columns, count - 1, shapes);
    if (rest) return [tile, ...rest];
  }
  return null;
};

/**
 * Tiles of different sizes that fill a grid completely: { row, column, w, h } for
 * every id, in order. Only as many of the last tiles as needed get another shape.
 * Needs at least as many ids as columns.
 */
export const mosaic = (ids, columns) => {
  const steps = [{ rows: [], tile: null }];
  for (const id of ids) steps.push(place(steps.at(-1).rows, columns, shapeOf(id)));
  const tiles = steps.slice(1).map((step) => step.tile);
  if (isFull(steps.at(-1).rows)) return tiles;

  for (let count = 1; count <= Math.min(ids.length, MAX_TAIL); count += 1) {
    const start = ids.length - count;
    const tail = finish(steps[start].rows, columns, count, SHAPES);
    if (tail) return [...tiles.slice(0, start), ...tail];
  }
  return tiles;
};
