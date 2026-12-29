import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { mosaic } from "../utils/mosaic";
import PostCard from "./PostCard";

const columnsFor = (width) => (width < 640 ? 2 : width < 1000 ? 3 : width < 1600 ? 4 : 5);

const WAITING = Array.from({ length: 12 }, (_, i) => ({ _id: `waiting-${i}` }));

/** Cards of different sizes without empty places between them. */
export default function PostGrid({ posts, loading = false }) {
  const grid = useRef(null);
  const [columns, setColumns] = useState(() => columnsFor(window.innerWidth));

  useLayoutEffect(() => {
    const observer = new ResizeObserver(([entry]) => setColumns(columnsFor(entry.contentRect.width)));
    observer.observe(grid.current);
    return () => observer.disconnect();
  }, []);

  const shown = loading ? WAITING : posts;
  const tiles = useMemo(() => mosaic(shown.map((post) => post._id), columns), [shown, columns]);

  return (
    <div ref={grid} aria-busy={loading} className="grid gap-1.5 sm:gap-2 auto-rows-[220px] sm:auto-rows-[260px]" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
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
  );
}
