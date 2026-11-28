import { Link } from "react-router";
import { useSiteNavigation, useTransitionLink } from "../GlobalShell";
import { GearMark } from "../marks/GearMark";
import { ARCHIVE_GROUP_YEARS, FUTURE_YEARS, workcaseHref, type ArchiveRow } from "../../data/workProjects";

/* N3 Work V3 archive table (OPERATOR, WORK V3 _ archive.svg x284-1199).
   The gray (N4 P-K) `Work` bar, the column head, then one group per year (2027
   first, subdued) with row separators; the selected row is gray.

   Mandatory column alignment (OPERATOR annotation): the head, every row and
   every group use ONE grid definition (`--wv3-cols` on .wv3-table, global.css)
   with the same padding and gap, and every text cell starts at its column's
   leading edge; the trailing glyph is the last column, at the right. Long
   text is cut on one line with an ellipsis (one rule for every cell), so no
   state moves a column. The artboard's centred placement is NOT reproduced.
   N4 (OPERATOR): the columns are proportional, so they spread across the
   whole table instead of bunching at its left.

   Rows are buttons: hover or focus selects the row and fills the preview
   (WorkArchivePreview), so a keyboard reaches every project. R3 S9 (OPERATOR): a press
   selects AND opens (the case study, or the Products explainer through the transition
   coordinator); a row with neither only selects.

   N4 glyphs (OPERATOR): `[+]` opens the project's case study (only where a
   Workcase exists), `[↗]` goes to the page that explains the project
   (`explainerHref`, /products/ccos for CC.OS). N4 P-M (OPERATOR: "they don't
   add value"): `[x]` and a `[+]` with no case are no longer drawn; a row
   without a live glyph keeps an empty last cell. A live glyph is a control
   laid over the row's last column, a sibling of the row button, so no
   interactive element is nested and the grid does not move.
   W5 (OPERATOR): a row with neither a case nor an explainer is drawn at half
   strength, as 2027 is (`data-muted`); the `[↗]` link goes through the
   transition coordinator (useTransitionLink), as the rest of the site's links. */

function Cells({ entry }: { entry: Pick<ArchiveRow, "year" | "category" | "responsibility" | "name" | "client"> }) {
  return (
    <>
      <span className="wv3-cell">{entry.year}</span>
      <span className="wv3-cell">{entry.category}</span>
      <span className="wv3-cell">{entry.responsibility}</span>
      <span className="wv3-cell">{entry.name}</span>
      <span className="wv3-cell">{entry.client}</span>
      {/* N4 P-M: the glyph cell stays as the last column (grid unchanged) but is always empty; live glyphs are sibling controls */}
      <span className="wv3-cell wv3-cell--glyph" aria-hidden="true" />
    </>
  );
}

export function WorkArchiveTable({
  rows,
  selectedId,
  onSelect,
  onOpenCase,
}: {
  rows: ArchiveRow[];
  selectedId: string;
  onSelect: (id: string) => void;
  onOpenCase: (href: string) => void;
}) {
  const nav = useSiteNavigation();
  const link = useTransitionLink();
  const groups = ARCHIVE_GROUP_YEARS.map((year) => ({ year, rows: rows.filter((entry) => entry.year === year) })).filter(
    (group) => group.rows.length > 0,
  );

  return (
    <div className="wv3-table">
      <p className="wv3-table__bar">
        <GearMark className="wv3-table__gear" fill="#1A1A1A" dotFill="#D9D9D9" />
        Work
      </p>
      <div className="wv3-row wv3-row--head" aria-hidden="true">
        {/* N4 P-L: header labels normalised to one bracket spacing */}
        <span className="wv3-cell">[ YEAR ]</span>
        <span className="wv3-cell">[ CATEG. ]</span>
        <span className="wv3-cell">[ ROLE ]</span>
        <span className="wv3-cell">[ PROJECT NAME ]</span>
        <span className="wv3-cell">[ CLIENT ]</span>
        <span className="wv3-cell wv3-cell--glyph">[+]</span>
      </div>

      {groups.length === 0 ? (
        <p className="wv3-table__empty">[ No projects for this filter ]</p>
      ) : (
        groups.map((group) => (
          <ul
            key={group.year}
            className="wv3-group"
            aria-label={group.year}
            data-future={FUTURE_YEARS.includes(group.year) ? "" : undefined}
          >
            {group.rows.map((entry) => {
              const caseHref = entry.glyph === "[+]" && entry.projectId ? workcaseHref(entry.projectId) : undefined;
              const explainer = entry.glyph === "[↗]" ? entry.explainerHref : undefined;
              return (
                <li
                  key={entry.id}
                  className="wv3-item"
                  data-muted={caseHref || explainer ? undefined : ""}
                  onPointerEnter={() => onSelect(entry.id)}
                >
                  <button
                    type="button"
                    className="wv3-row"
                    aria-pressed={entry.id === selectedId}
                    aria-label={`${entry.year}, ${entry.category}, ${entry.responsibility}, ${entry.name}, ${entry.client}${caseHref || explainer ? ", open project" : ""}`}
                    onFocus={() => onSelect(entry.id)}
                    onClick={() => {
                      onSelect(entry.id);
                      if (caseHref) onOpenCase(caseHref);
                      else if (explainer) nav.go(explainer);
                    }}
                  >
                    <Cells entry={entry} />
                  </button>
                  {caseHref ? (
                    <button
                      type="button"
                      className="wv3-item__glyph"
                      aria-label={`Open case study: ${entry.name}`}
                      onClick={() => {
                        onSelect(entry.id);
                        onOpenCase(caseHref);
                      }}
                    >
                      {entry.glyph}
                    </button>
                  ) : explainer ? (
                    <Link className="wv3-item__glyph" {...link(explainer)} aria-label={`See ${entry.name} in Products`} onFocus={() => onSelect(entry.id)}>
                      {entry.glyph}
                    </Link>
                  ) : null}
                </li>
              );
            })}
          </ul>
        ))
      )}
    </div>
  );
}
