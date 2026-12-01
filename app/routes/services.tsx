import { useRef } from "react";
import { SiteFooter } from "../components/SiteFooter";
import { ServicesCover } from "../components/services/ServicesCover";
import { ServiceIndex } from "../components/services/ServiceIndex";
import { WorkshopsScene } from "../components/services/WorkshopsScene";
import { useMotionPolicy } from "../motion/reducedMotion";
import { useCoverStage, useSceneReveal } from "../motion/studioMotion";
import { useBoundaryNav, useNavIdle, usePinTop } from "../motion/routeNav";
import { useStepScroll } from "../motion/stepScroll";

export function meta() {
  return [
    { title: "CCDV — Services" },
    { name: "description", content: "CCDV services: UX & information architecture, development, motion and workshops." },
  ];
}

/* Services route: one document; on touch phones and tablets paged one screen
   per swipe (R9 M10, motion/stepScroll.ts), natively inside taller steps. On
   desktop (>= 1024px) a wheel gesture or step key moves between stops (the
   .pin-snap markers and the scene starts, motion/stepScroll.ts), and the index
   pins while the red section rises over it (usePinTop). Mounted, in order,
   inside the scene curtain:

     S1  ServicesCover    red cover: identity lockup, Whatis, Arrow Trace   .sv-cv
     S2  ServiceIndex     black index: category bars and the Rubik cube
                          (pattern mode) left, the editorial panel right     .sv-ix
     S3  WorkshopsScene   red Workshops: title, copy, four chips, the LLM
                          voxel card                                         .sv-red > .sv-ws
     footer               SiteFooter

   The masthead is as Studio (motion/routeNav.ts); phones get the M1 bar and
   menu with Services current. The former Formation and Work with scenes are not
   mounted (A5: their files are removed); Workshops takes the red section's place.
   Service data is data/servicesContent.ts; scene copy is data/servicesScenes.ts. */
export default function Services() {
  const { reduced } = useMotionPolicy();
  const rootRef = useRef<HTMLDivElement>(null);
  const indexRef = useRef<HTMLElement>(null);
  const redRef = useRef<HTMLDivElement>(null);

  useSceneReveal(rootRef, reduced);
  useCoverStage(rootRef, ".sv-cv", reduced);
  // NAV-T3: the bar appears once the cover lockup (A8: the V3 card) has scrolled past
  useBoundaryNav(rootRef, indexRef, ".masthead--services", ".cmh");
  useNavIdle(rootRef);
  usePinTop(indexRef, redRef);
  // A3: one gesture, one rise; stops at the markers and the Workshops scene
  // R9 M10: on phones one screen per swipe; the stops are the What-is column, the index and each .step
  useStepScroll(rootRef, ".pin-snap, .step:not(.step--phone)", reduced, {
    phoneStops: ".sv-cv__whatis-col, .sv-index, .step",
  });

  return (
    <div className="r11 r11--services page-snap" ref={rootRef}>
      {/* NAV-T3 curtain + PIN-T1 pin (desktop, global.css): the cover pins
          while the index rises over it; the index then pins, one screen tall,
          while the red rises over it. The in-flow markers (`pin-snap`) are the
          stepper's stops (motion/stepScroll.ts, A3), since a sticky element's
          own position moves with it. N4 P-H A-14: the curtain is the main
          landmark, so the footer is the page's contentinfo */}
      <main className="scene-curtain">
        <ServicesCover reduced={reduced} />

        <span className="pin-snap" aria-hidden="true" />
        <section className="sv-index" aria-labelledby="services-index-title" data-module="services-index" ref={indexRef}>
          <ServiceIndex reduced={reduced} titleId="services-index-title" />
        </section>

        <span className="pin-snap" aria-hidden="true" />
        <div className="sv-red sv-grid" ref={redRef}>
          <WorkshopsScene reduced={reduced} />
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
