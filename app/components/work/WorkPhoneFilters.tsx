import { useId, useState } from "react";
import { WorkFilterLists } from "./WorkFilterLists";

/* N4 P-J (OPERATOR, WORK V3_responsive / _responsive2): under the head, one
   row of three buttons: Featured, All works and Filters
   (W1: was Filtros as a bar under the switch). The first two are toggle
   buttons (aria-pressed, controlling the list) that set the list and let
   WorkWorkspace replace the URL; the pressed one is the view shown. The third
   (aria-expanded) folds the Year and Category lists below it, which
   start closed (W1). The panel stays mounted and folds by grid rows (CSS);
   closed it is inert. A filter chosen on Featured opens All works
   (WorkWorkspace). The Filters button is the gray one (CSS, .wv3p).
   The brackets are drawn by CSS (::before / ::after) on the pressed tab and
   on the open Filters button only (M7 1), not written as text.
   N6 R1 B1-B3: the controls are gray with an ink border (CSS, .wv3p); the
   filter heads fold their options and the options lose their brackets.
   The lists come from the `collapsible` prop of WorkFilterLists, passed only here. */

export function WorkPhoneFilters({
  list,
  onList,
  year,
  category,
  onYear,
  onCategory,
}: {
  list: "featured" | "archive";
  onList: (next: "featured" | "archive") => void;
  year: string | null;
  category: string | null;
  onYear: (value: string | null) => void;
  onCategory: (value: string | null) => void;
}) {
  const [open, setOpen] = useState(false);
  const panelId = useId();

  return (
    <div className="wv3p-controls">
      <div className="wv3p-switch" role="group" aria-label="Work views">
        <button
          type="button"
          className="wv3p-switch__item"
          aria-pressed={list === "featured"}
          aria-controls="wv3p-list"
          onClick={() => onList("featured")}
        >
          Featured
        </button>
        <button
          type="button"
          className="wv3p-switch__item"
          aria-pressed={list === "archive"}
          aria-controls="wv3p-list"
          onClick={() => onList("archive")}
        >
          All works
        </button>
        <button
          type="button"
          className="wv3p-switch__item wv3p-switch__item--filters"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((value) => !value)}
        >
          Filters
        </button>
      </div>

      <div className="wv3p-controls__panel" id={panelId} data-open={open ? "" : undefined} inert={!open}>
        <div className="wv3p-controls__inner">
          <div className="wv3p-filters">
            <WorkFilterLists year={year} category={category} onYear={onYear} onCategory={onCategory} collapsible />
          </div>
        </div>
      </div>
    </div>
  );
}
