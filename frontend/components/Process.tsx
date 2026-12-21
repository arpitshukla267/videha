"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";

const steps = [
  {
    img: "/images/source.webp",
    alt: "A grower lifting a basket of freshly harvested black makhana seeds",
    label: "How we work · 01 / Harvest",
    title: "Before the crunch, there’s a seed.",
    text: [
      "The white puffs in a pack of makhana start as small, dark seeds. They sink to the bed of a pond, beneath a canopy of broad, green leaves.",
      "In Mithila, growers gather those seeds by hand. They wash the harvest and lay it out to dry. This is where our work at Videha begins, with the people who know these ponds season after season.",
    ],
    href: "/guides",
    link: "Get to know makhana",
  },
  {
    img: "/images/quality.webp",
    alt: "Makhana being checked by hand on grading trays",
    label: "02 / Popping & grading",
    title: "The moment a seed pops.",
    text: [
      "After roasting and resting, the seeds go back over the heat in small batches. A quick tap breaks the shell and the centre opens into a white puff. Timing gives each piece its shape.",
      "The puffs are sorted by size, known locally as suta. Some stay plain for cooking. Others get a second roast and a dusting of seasoning for our Lotus Pop range.",
    ],
    href: "/quality",
    link: "How we check a batch",
  },
  {
    img: "/images/dispatch.webp",
    alt: "Packed cartons ready for dispatch, with a cargo ship at port",
    label: "03 / Packing & export",
    title: "A pack for every shelf.",
    text: [
      "A snack aisle might need a 100 g pouch of Peri Peri. A food maker might need whole, unseasoned makhana by the kilo.",
      "Our team in Pune works with each buyer on the grade, pack weight and label. Once the sample is agreed, we plan the cartons and shipping documents for the destination.",
    ],
    href: "/bulk",
    link: "Explore bulk and gifting",
  },
];

const clamp = (n: number) => Math.min(1, Math.max(0, n));

// Total scroll length of the section. Higher = slower animation, less sensitive.
const SCROLL_VH = 600;
// 0 to 1. Lower = smoother / laggier follow, higher = snappier.
const SMOOTHING = 0.08;

export function Process() {
  const ref = useRef<HTMLElement>(null);
  const [progress, setProgress] = useState(0); // 0 to steps.length - 1

  useEffect(() => {
    let scrollFrame = 0;
    let animFrame = 0;
    let target = 0;
    let current = 0;

    const animate = () => {
      animFrame = 0;
      const diff = target - current;
      if (Math.abs(diff) < 0.0005) {
        current = target;
      } else {
        current += diff * SMOOTHING;
        animFrame = requestAnimationFrame(animate);
      }
      setProgress(current);
    };

    const update = () => {
      scrollFrame = 0;
      const el = ref.current;
      if (!el) return;
      const { top, height } = el.getBoundingClientRect();
      const p = clamp(-top / (height - window.innerHeight));
      target = p * (steps.length - 1);
      if (!animFrame) animFrame = requestAnimationFrame(animate);
    };

    const onScroll = () => {
      if (!scrollFrame) scrollFrame = requestAnimationFrame(update);
    };

    // jump to correct position on load (no easing from 0)
    update();
    current = target;
    setProgress(current);

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(scrollFrame);
      cancelAnimationFrame(animFrame);
    };
  }, []);

  const from = Math.min(Math.floor(progress), steps.length - 2);
  // hold at the start and end of every step, move in the middle
  const t = clamp((progress - from - 0.2) / 0.6);
  const active = t < 0.5 ? from : from + 1;

  // panel edges in %: it stretches to full width, then shrinks on the other side
  const grow = clamp(t * 2);
  const shrink = clamp(t * 2 - 1);
  const goingLeft = from % 2 === 0;
  const left = goingLeft ? 50 - 50 * grow : 50 * shrink;
  const right = goingLeft ? 100 - 50 * shrink : 50 + 50 * grow;
  const fade = clamp(Math.abs(t - 0.5) * 4 - 1);

  // each image fills the space outside the panel, so it expands with it
  const imgBox = (i: number) => {
    if (i !== from && i !== from + 1) return { left: 0, width: 0 };
    return i % 2 === 0
      ? { left: 0, width: left }
      : { left: right, width: 100 - right };
  };

  return (
    <section
      ref={ref}
      id="roots"
      className="ps"
      style={{ ["--ps-height" as string]: `${SCROLL_VH}vh` }}
    >
      <style>{`
        .ps { height: var(--ps-height, 600vh); }
        .ps-stage { position: sticky; top: 0; height: 100vh; overflow: hidden; }
        .ps-img { position: absolute; top: 0; height: 100%; overflow: hidden; will-change: left, width; }
        .ps-img img { width: 100%; height: 100%; object-fit: cover; display: block; }
        .ps-panel { position: absolute; top: 0; bottom: 0; background: #082616; color: #fff; display: flex; justify-content: center; align-items: center; overflow: hidden; will-change: left, width; }
        .ps-copy { width: 50vw; flex-shrink: 0; padding: 0 clamp(24px, 5vw, 80px); }
        .ps-copy h2, .ps-copy p, .ps-copy a { color: inherit; }
        .ps-mobile { display: none; }
        @media (max-width: 800px), (max-height: 600px), (prefers-reduced-motion: reduce) {
          .ps { height: auto; }
          .ps-stage { display: none; }
          .ps-mobile { display: block; }
          .ps-mobile img { width: 100%; height: 280px; object-fit: cover; }
          .ps-mobile .ps-copy { width: auto; padding: 24px; background: #082616; color: #fff; }
        }
      `}</style>

      <div className="ps-stage">
        {steps.map((s, i) => {
          const box = imgBox(i);
          return (
            <div
              key={s.img}
              className="ps-img"
              style={{ left: `${box.left}%`, width: `${box.width}%` }}
            >
              <img src={s.img} alt={s.alt} />
            </div>
          );
        })}
        <div
          className="ps-panel"
          style={{ left: `${left}%`, width: `${right - left}%` }}
        >
          <div
            className="ps-copy"
            style={{
              opacity: fade,
              transform: `translateY(${(1 - fade) * 24}px)`,
            }}
          >
            <Copy step={steps[active]} />
          </div>
        </div>
      </div>

      <div className="ps-mobile">
        {steps.map((s) => (
          <div key={s.img}>
            <img src={s.img} alt={s.alt} loading="lazy" />
            <div className="ps-copy">
              <Copy step={s} />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function Copy({ step }: { step: (typeof steps)[number] }) {
  return (
    <>
      <h2>{step.title}</h2>
      {step.text.map((p) => (
        <p key={p}>{p}</p>
      ))}
      <a href={step.href} className="under">
        {step.link}{" "}
        <ArrowRight size={22} strokeWidth={1.75} aria-hidden="true" />
      </a>
    </>
  );
}
