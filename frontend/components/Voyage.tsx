"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { runEarth } from "../lib/globe";
import { ShipSteps } from "./Sections";

const markets = [
  {
    name: "North America",
    text: "For the US and Canada, share your delivery city, preferred pack weight and retail label requirements.",
    route: "M728 395Q404 3 130 447",
  },
  {
    name: "Europe",
    text: "Include your destination country, required label languages and batch documentation.",
    route: "M725 395Q567 90 419 196",
  },
  {
    name: "Middle East",
    text: "Specify the destination port, carton configuration and any bilingual packaging needs.",
    route: "M742 410Q549 251 544 356",
  },
  {
    name: "Southeast Asia",
    text: "Tell us the target market, flavour preferences and preferred pouch or bulk format.",
    route: "M772 397Q1092 280 1185 441",
  },
  {
    name: "Australia & Oceania",
    text: "Share the port of entry, intended use and documents your importer needs.",
    route: "M766 403Q1258 298 1380 634",
  },
];

const PLANE =
  "M20 0Q19 -3 13 -3L6 -3 -5 -18 -9 -18 -5 -3 -14 -2 -19 -7 -21 -7 -19 0 -21 7 -19 7 -14 2 -5 3 -9 18 -5 18 6 3 13 3Q19 3 20 0";

export function Voyage({
  mode = "home",
}: {
  mode?: "home" | "story" | "regions" | "page";
}) {
  const [market, choose] = useState(0);
  // null = abhi pata nahi, isliye globe do baar start nahi hota
  const [paused, setPaused] = useState<boolean | null>(null);
  const voyageRef = useRef<HTMLDivElement>(null);
  const flightsRef = useRef<SVGSVGElement>(null);

  const showVoyage = mode !== "regions";
  const showIntro = mode === "home" || mode === "page";
  const H = mode === "page" ? "h1" : "h2";

  // Animation sirf tab chale jab section screen ke paas ho
  useEffect(() => {
    const el = voyageRef.current;
    if (!el) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    const update = () => setPaused(!visible || motion.matches);

    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        update();
      },
      { rootMargin: "200px 0px" },
    );
    observer.observe(el);
    motion.addEventListener("change", update);

    return () => {
      observer.disconnect();
      motion.removeEventListener("change", update);
    };
  }, [showVoyage]);

  useEffect(() => {
    if (!showVoyage || paused === null) return;
    // SVG wale planes bhi globe ke saath rukte/chalte hain
    if (paused) flightsRef.current?.pauseAnimations();
    else flightsRef.current?.unpauseAnimations();
    return runEarth(paused);
  }, [paused, showVoyage]);

  return (
    <section id={showVoyage ? "presence" : "markets"} className="seaway">
      {showIntro && (
        <div className="wrap ports shipheading">
          <div className="tag">Global presence</div>
          <div className="worldtext">
            <H>Planning a shipment from India?</H>
            <p>
              Choose a grade and quantity. We’ll check packing and freight
              options for your destination.
            </p>
          </div>
        </div>
      )}

      {showVoyage && (
        <div className="voyage" ref={voyageRef}>
          <img
            src="/images/sea.webp"
            alt="A container ship sailing across open water"
            className="vessel"
            loading="lazy"
            decoding="async"
          />
          <canvas
            className="surface"
            width="1600"
            height="666"
            aria-hidden="true"
          />
          <canvas id="ripples" width="1600" height="666" aria-hidden="true" />

          <div
            id="atlas"
            role="img"
            aria-label="Rotating globe with illustrated air routes over the sea"
          >
            <div className="worldzoom">
              <canvas id="earth" width="1500" height="800" aria-hidden="true" />
              <svg
                ref={flightsRef}
                className="airlines"
                viewBox="0 0 1500 800"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                {markets.map(({ name, route }, i) => (
                  <g
                    key={name}
                    className={market === i ? "flight selected" : "flight"}
                  >
                    <path
                      d={route}
                      stroke="#f5f9fcaa"
                      strokeDasharray="4 7"
                      strokeWidth="1.5"
                      fill="none"
                    />
                    <path d={PLANE} fill="#fff" transform="scale(.61)">
                      <animateMotion
                        path={route}
                        dur={`${9 + i * 2}s`}
                        begin={`-${4 + i}s`}
                        rotate="auto"
                        repeatCount="indefinite"
                      />
                    </path>
                  </g>
                ))}
              </svg>
            </div>
          </div>

          <div className="indiaOrigin">
            <span className="radar" />
            <span>India</span>
          </div>

          <div className="wrap seaInner">
            <div className="mission">
              <div className="tag">Global delivery</div>
              <h2>
                We deliver <br />
                globally.
              </h2>
              <p>
                We source in India and arrange delivery to your market, from
                retail packs of makhana to bulk orders of guar gum.
              </p>
            </div>
            <div className="vision">
              <div className="tag">Export support</div>
              <h2>
                From India <br />
                to your port.
              </h2>
              <p>
                Tell us your destination. We’ll check packing, freight options
                and paperwork with you before dispatch.
              </p>
            </div>
          </div>
        </div>
      )}

      {showIntro && <ShipSteps />}

      {mode !== "story" && (
        <div className="wrap ports pickmarket">
          <h3>Where are you shipping?</h3>
          <div className="regions">
            {markets.map(({ name }, i) => (
              <button
                key={name}
                type="button"
                aria-pressed={market === i}
                onClick={() => choose(i)}
              >
                {name}
              </button>
            ))}
          </div>
          <div id="regiontext" aria-live="polite">
            <div>
              <h3>{markets[market].name}</h3>
              <p>{markets[market].text}</p>
            </div>
            <Link href={`/contact/market-${market}`} className="btn dark">
              Enquire for this region <ArrowRight />
            </Link>
          </div>
        </div>
      )}
    </section>
  );
}
