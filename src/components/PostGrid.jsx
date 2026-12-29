import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { SMALL, mosaic } from "../utils/mosaic";
import PostCard from "./PostCard";

// An even number, so that a big card can stand in the middle
const columnsFor = (width) => (width < 740 ? 2 : 4);

const GAP = 8;
// The widest a card gets on a very large screen, and in a list of only a few posts
const MAX_CARD = 640;
const MAX_CARD_IN_SHORT_LIST = 480;
// The smallest card has room for its text, and a picture that keeps its proportions
const smallHeight = (cardWidth) => cardWidth * 0.6 + 105;
const rowHeight = (cardWidth) => Math.round((smallHeight(cardWidth) - GAP * (SMALL - 1)) / SMALL);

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
  const mostColumns = columnsFor(width);
  const { columns, tiles } = useMemo(() => mosaic(shown.map((post) => post._id), mostColumns), [shown, mostColumns]);
  const gridWidth = Math.min(width, columns * (columns < mostColumns ? MAX_CARD_IN_SHORT_LIST : MAX_CARD));
  const cardWidth = (gridWidth - GAP * (columns - 1)) / columns;

  // Cards float in when they first come on the screen, a few together one after another
  useEffect(() => {
    if (loading) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries
          .filter((entry) => entry.isIntersecting)
          .forEach(({ target }, i) => {
            target.style.setProperty("--wait", `${Math.min(i, 5) * 80}ms`);
            target.dataset.shown = "";
            observer.unobserve(target);
          });
      },
      { threshold: 0.1 }
    );
    box.current.querySelectorAll("article:not([data-shown])").forEach((card) => observer.observe(card));
    return () => observer.disconnect();
  }, [shown, loading]);

  return (
    <div ref={box}>
      <div
        aria-busy={loading}
        className="card-grid grid"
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
            <PostCard key={post._id} post={post} style={style} wide={w > 1} tall={h > SMALL} />
          );
        })}
      </div>
    </div>
  );
}
