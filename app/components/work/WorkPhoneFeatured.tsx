import { GearMark } from "../marks/GearMark";
import { WorkActions } from "./WorkActions";
import { ARCHIVE_ROWS, FEATURED_PROJECTS, archiveTitle } from "../../data/workProjects";

/* N4 P-J (OPERATOR, WORK V3_responsive y764..1672): Featured on phones and
   tablets. The project: its gray bar, the Work line and its description, its
   two actions (WorkActions: the same honest states as the archive; N4 P-K:
   above the image), then its one image (the phone landing, whole). The
   project's actions are its archive row's.
   W1 (OPERATOR): the FEATURED label module and its squares are gone; the
   section keeps a visually hidden h2. The project shown is the first featured
   one (the squares that used to switch between them are gone with them).
   N6 R1 B9: the copy is the project's own description only; the Studio
   paragraph (WORK_INTRO) no longer sits above it. N6 R1 B5: unavailable
   actions are hidden, not drawn disabled. */

export function WorkPhoneFeatured() {
  const project = FEATURED_PROJECTS[0];
  const row = ARCHIVE_ROWS.find((entry) => entry.projectId === project.projectId);
  const title = row ? archiveTitle(row) : project.caption;

  return (
    <section className="wv3p-section" aria-labelledby="wv3p-featured-title">
      <h2 className="sr-only" id="wv3p-featured-title">
        Featured
      </h2>

      <article className="wv3p-feature" aria-labelledby="wv3p-feature-name">
        <h3 className="wv3p-bar" id="wv3p-feature-name">
          <GearMark className="wv3p-bar__gear" fill="#1A1A1A" dotFill="#D9D9D9" />
          {title}
        </h3>
        <div className="wv3p-feature__copy">
          <p>{project.description}</p>
        </div>
        {row ? <WorkActions entry={row} className="wv3p-actions" hideUnavailable /> : null}
        <div className="wv3p-feature__image">
          <img
            src={project.poster.src}
            alt={project.poster.alt}
            width={project.poster.width}
            height={project.poster.height}
            decoding="async"
          />
        </div>
      </article>
    </section>
  );
}
