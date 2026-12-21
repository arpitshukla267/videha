"use client";
import { useState, useRef } from "react";
import {
  Flame,
  Wind,
  Leaf,
  ChevronLeft,
  ChevronRight,
  ArrowDown,
  ArrowRight,
} from "lucide-react";
const slides = [
  {
    name: "all four flavours",
    src: "hero.webp",
    alt: "Lotus Pop Roasted, Peri Peri, Mint Masala and Cream & Onion makhana",
    tag: "Roasted in India",
    line: "From Mithila, with love.",
    url: "/shop",
  },
  {
    name: "Peri Peri",
    src: "peri-peri-makhana.jpeg",
    tag: "Lotus Pop · Spicy",
    line: "A little chilli kick.",
    url: "/product/peri-peri-makhana",
  },
  {
    name: "Cream & Onion",
    src: "cream-onion-makhana.webp",
    tag: "Lotus Pop · Savoury",
    line: "Smooth and savoury.",
    url: "/product/cream-onion-makhana",
  },
  {
    name: "Mint Masala",
    src: "mint-masala-makhana.jpeg",
    tag: "Lotus Pop · Minty",
    line: "Cool mint, warm spice.",
    url: "/product/mint-masala-makhana",
  },
  {
    name: "Roasted",
    src: "roasted-makhana.webp",
    tag: "Lotus Pop · Classic",
    line: "Simply roasted.",
    url: "/product/roasted-makhana",
  },
];
export function Hero() {
  const [i, show] = useState(0),
    s = slides[i],
    swipe = useRef<[number, number] | null>(null);
  const move = (d: number) =>
    show((n) => (n + d + slides.length) % slides.length);
  return (
    <section
      id="hero"
      aria-label="Featured collections"
      aria-roledescription="carousel"
      onTouchStart={(e) => {
        const t = e.touches[0];
        swipe.current = e.touches.length === 1 ? [t.clientX, t.clientY] : null;
      }}
      onTouchEnd={(e) => {
        if (!swipe.current) return;
        const t = e.changedTouches[0],
          dx = t.clientX - swipe.current[0],
          dy = t.clientY - swipe.current[1];
        swipe.current = null;
        if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4)
          move(dx < 0 ? 1 : -1);
      }}
    >
      <div
        className={"slide s0 banner" + i + (i ? " flavourHero" : " rangeHero")}
      >
        <img
          className="heroart"
          src={"/images/" + s.src}
          alt={s.alt || "Lotus Pop " + s.name + " makhana"}
          fetchPriority="high"
        />
        <div className="herocopy" aria-live="polite">
          <div className="tag">{s.tag}</div>
          <h1>
            {i === 0 ? (
              <>
                Makhana <br />
                with a{" "}
                <em>
                  bold
                  <svg
                    className="rays"
                    viewBox="0 0 64 55"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="6.5"
                    strokeLinecap="round"
                    aria-hidden="true"
                  >
                    <path d="M9 25 18 5M25 32 49 13M36 46l22-4" />
                  </svg>
                </em>{" "}
                <br />
                crunch.
              </>
            ) : (
              <>
                <em>{s.name}</em> <br />
                Makhana
              </>
            )}
          </h1>
          <div className="perks">
            <span>
              <Flame /> Roasted
            </span>
            <span>
              <Wind /> Light & crisp
            </span>
            <span>
              <Leaf /> Mithila grown
            </span>
          </div>
          <div className="signed">
            {s.line}
            <svg className="swish" viewBox="0 0 180 18" aria-hidden="true">
              <path
                d="M4 13Q72 -1 176 6Q92 6 50 15"
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeWidth="3"
              />
            </svg>
          </div>
          <div className="heroactions">
            <a href={s.url} className="btn">
              Shop {i ? s.name : "Makhana"}
              <ArrowRight />
            </a>
            {!i && (
              <a className="btn outline" href="#range">
                Quote calculator <ArrowDown />
              </a>
            )}
          </div>
        </div>
        <div className="bannerNav">
          <button
            type="button"
            className="icon moveBanner"
            aria-label="Previous banner"
            onClick={() => move(-1)}
          >
            <ChevronLeft />
          </button>
          <div className="dots">
            {slides.map((b, n) => (
              <button
                type="button"
                key={b.name}
                className={n === i ? "on" : ""}
                aria-pressed={n === i}
                aria-label={"Show " + b.name + (n ? " Makhana" : "")}
                onClick={() => show(n)}
              />
            ))}
          </div>
          <button
            type="button"
            className="icon moveBanner"
            aria-label="Next banner"
            onClick={() => move(1)}
          >
            <ChevronRight />
          </button>
        </div>
      </div>
    </section>
  );
}
