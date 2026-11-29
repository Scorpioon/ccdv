import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { Link } from "react-router";
import { FEATURED_PROJECTS, workcaseHref, type FeaturedTile } from "../../data/workProjects";
import { index } from "../../motion/studioMotion";

/* N3 Work V3 Featured canvas (OPERATOR, WORK V3.svg). The artboard's black
   boxes are only its compositional language: the tiles are the real ADG-ARC
   captures (FEATURED_PROJECTS). W-A1 (OPERATOR): one composition per featured
   project. R6 (OPERATOR): full-stage case-study mosaic. On desktop (>= 1024)
   the mosaic fills the stage: a 3-column grid of two equal rows, with no
   sideways scroll. Story order: the subject (column A, both rows); the entry
   (the Tt icon, never cropped, then the landing, column B top); exploring (the
   map sheet, column B bottom); on the street (two phone captures, column C).
   Each tile takes its grid area from its own `area` and is cropped to its cell
   (object-fit cover, positioned by `focus`); the specimen is drawn whole. The
   icon tile (`data-icon`) is a small app icon, not a full tile. `data-deck-hscroll`
   is kept (decision R6): the mosaic no longer scrolls, so the deck's wheel
   handling never finds a sideways strip and the wheel moves the deck. One square
   per featured project; the open square is the one shown, and a switch fades the
   canvas out and brings the new tiles up in order (instant under reduced motion).
   For now ADG-ARC is the only featured project. The caption opens its case. */

const SWITCH_OUT_MS = 250;

/* the tiles of one grid area, in list order (they sit side by side in the cell) */
function groupByArea(tiles: FeaturedTile[]) {
  const cells: { area: string; tiles: { image: FeaturedTile; i: number }[] }[] = [];
  tiles.forEach((image, i) => {
    let cell = cells.find((entry) => entry.area === image.area);
    if (!cell) {
      cell = { area: image.area, tiles: [] };
      cells.push(cell);
    }
    cell.tiles.push({ image, i });
  });
  return cells;
}

function Tile({ image, eager, i }: { image: FeaturedTile; eager: boolean; i: number }) {
  const style = {
    ...index(i),
    ...(image.ground ? { "--ground": image.ground } : null),
  } as CSSProperties;
  return (
    <div
      className="wv3-mosaic__tile"
      data-specimen={image.specimen ? "" : undefined}
      data-icon={image.icon ? "" : undefined}
      style={style}
    >
      <img
        src={image.src}
        alt={image.alt}
        width={image.width}
        height={image.height}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        style={image.focus ? { objectPosition: image.focus } : undefined}
      />
    </div>
  );
}

export function WorkMosaic({ reduced }: { reduced: boolean }) {
  const [active, setActive] = useState(0);
  const [shown, setShown] = useState(0);
  const [phase, setPhase] = useState<"idle" | "out" | "in">("idle");
  const timer = useRef(0);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const select = (next: number) => {
    if (next === active) return;
    setActive(next);
    window.clearTimeout(timer.current);
    if (reduced) {
      setShown(next);
      return;
    }
    setPhase("out");
    timer.current = window.setTimeout(() => {
      setShown(next);
      setPhase("in");
    }, SWITCH_OUT_MS);
  };

  const project = FEATURED_PROJECTS[shown];
  const caseHref = workcaseHref(project.projectId);

  return (
    <section className="wv3-feature" aria-label="Featured">
      <figure className="wv3-mosaic" data-phase={phase} data-deck-hscroll aria-labelledby="wv3-caption">
        <div className="wv3-mosaic__grid" key={project.id}>
          {groupByArea(project.tiles).map((cell) => (
            <div key={cell.area} className="wv3-mosaic__cell" style={{ gridArea: cell.area }}>
              {cell.tiles.map(({ image, i }) => (
                /* the first three tiles (subject, entry) are above the fold: eager */
                <Tile key={image.src} image={image} eager={i < 3} i={i} />
              ))}
            </div>
          ))}
        </div>
      </figure>

      <div className="wv3-feature__foot">
        <p className="wv3-feature__caption" id="wv3-caption">
          {caseHref ? (
            <Link to={caseHref} preventScrollReset>
              {project.caption}
            </Link>
          ) : (
            project.caption
          )}
        </p>
        <div className="wv3-feature__pages" role="group" aria-label="Featured projects">
          {FEATURED_PROJECTS.map((entry, i) => (
            <button
              key={entry.id}
              type="button"
              className="wv3-feature__page"
              aria-pressed={i === active}
              aria-label={`Show ${entry.caption}`}
              onClick={() => select(i)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
