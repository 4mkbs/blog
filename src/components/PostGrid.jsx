import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { mosaic } from "../utils/mosaic";
import PostCard from "./PostCard";

const columnsFor = (width) => (width < 640 ? 2 : width < 1000 ? 3 : width < 1600 ? 4 : 5);

const GAP = 8;
const MAX_CARD = 480;
// Room for the text, and a picture that keeps its proportions at every card width
const rowHeight = (cardWidth) => Math.round(cardWidth * 0.6 + 105);

const WAITING = Array.from({ length: 12 }, (_, i) => ({ _id: `waiting-${i}` }));

/** Cards of different sizes without empty places between them. */
export default function PostGrid({ posts, loading = false }) {
  const box = useRef(null);
  const [width, setWidth] = useState(window.innerWidth);

  useLayoutEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(box.current);
    return () => observer.disconnect();
  }, []);

  const shown = loading ? WAITING : posts;
  // A few posts get fewer columns, so they still fill their row
  const columns = Math.max(1, Math.min(columnsFor(width), shown.length));
  const gridWidth = Math.min(width, columns * MAX_CARD);
  const cardWidth = (gridWidth - GAP * (columns - 1)) / columns;
  const tiles = useMemo(() => mosaic(shown.map((post) => post._id), columns), [shown, columns]);

  return (
    <div ref={box}>
      <div
        aria-busy={loading}
        className="grid"
        style={{
          gap: GAP,
          maxWidth: gridWidth,
          gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
          gridAutoRows: rowHeight(cardWidth),
        }}
      >
        {shown.map((post, i) => {
          const { row, column, w, h } = tiles[i];
          const style = { gridArea: `${row + 1} / ${column + 1} / span ${h} / span ${w}` };
          return loading ? (
            <div key={post._id} style={style} className="rounded-xl bg-gray-200 animate-pulse" />
          ) : (
            <PostCard key={post._id} post={post} style={style} wide={w > 1} tall={h > 1} />
          );
        })}
      </div>
    </div>
  );
}
