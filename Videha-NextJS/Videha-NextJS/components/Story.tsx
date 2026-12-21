"use client";
import {
  UserRound,
  ArrowRight,
  ChevronRight,
} from "lucide-react";
import { type Team } from "../lib/trade";
import { Voyage } from "./Voyage";
import { CompanyIntro, Registrations, StoryTop, Process } from "./Sections";
function Portrait({
  person,
  founder = false,
}: {
  person: Team["people"][number];
  founder?: boolean;
}) {
  return person.image ? (
    <img
      className="portrait"
      src={person.image}
      alt={person.name || person.role}
    />
  ) : (
    <div className="portrait blank">
      <UserRound />
      <span>{founder ? "Founder portrait" : "Team portrait"}</span>
    </div>
  );
}
const clientCards = [
  {
    name: "Al-Emirates Global Foods",
    short: "AL-EMIRATES",
    sub: "GLOBAL FOODS",
    color: "#082616",
    accent: "#a1c83b",
  },
  {
    name: "EuroHarvest Naturals GmbH",
    short: "EUROHARVEST",
    sub: "NATURALS",
    color: "#1b3a57",
    accent: "#3b82f6",
  },
  {
    name: "Pacific Rim Snack Co.",
    short: "PACIFIC RIM",
    sub: "SNACKS",
    color: "#7c2d12",
    accent: "#ea580c",
  },
  {
    name: "Mithila Agro Exports",
    short: "MITHILA",
    sub: "AGRO EXPORTS",
    color: "#14532d",
    accent: "#22c55e",
  },
  {
    name: "PurePeak Organics Ltd.",
    short: "PUREPEAK",
    sub: "ORGANICS",
    color: "#1e3a8a",
    accent: "#60a5fa",
  },
  {
    name: "Gulf Gourmet Trading",
    short: "GULF GOURMET",
    sub: "TRADING LLC",
    color: "#701a75",
    accent: "#c084fc",
  },
  {
    name: "NutriCore Ingredients",
    short: "NUTRICORE",
    sub: "INGREDIENTS",
    color: "#3f6212",
    accent: "#84cc16",
  },
  {
    name: "Atlas Bulk Commodities",
    short: "ATLAS BULK",
    sub: "COMMODITIES",
    color: "#0f172a",
    accent: "#38bdf8",
  },
];

export function Buyers({ page = false }: { page?: boolean }) {
  const H = page ? "h1" : "h2";
  return (
    <section className="wrap py-10 md:py-14" id="partners">
      {page && (
        <nav className="crumb !pt-0 !pb-6" aria-label="Breadcrumb">
          <a href="/">Home</a>
          <ChevronRight />
          <span>Our Clients</span>
        </nav>
      )}
      <div className="max-w-2xl mb-10">
        <H className="text-[32px] sm:text-[42px] font-bold text-[#0f1f2e] tracking-tight leading-tight m-0 mb-3">
          Trusted by Industry Leaders
        </H>
        <p className="text-[15px] text-[#536459] leading-relaxed m-0">
          From bulk food processing to retail snack brands and global importers,
          we&apos;ve partnered with organizations across sectors — delivering
          quality commodities they rely on year after year.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {clientCards.map((client) => (
          <article
            key={client.name}
            className="bg-white border border-[#e5e9ec] rounded-[12px] px-5 py-7 flex flex-col items-center justify-between text-center gap-6 transition-shadow hover:shadow-md"
          >
            <div className="h-16 flex items-center justify-center w-full">
              <div className="flex flex-col items-center justify-center">
                <div className="flex items-center gap-1.5">
                  <span
                    className="inline-block w-3 h-3 rounded-xs"
                    style={{ backgroundColor: client.accent }}
                  />
                  <span
                    className="text-[17px] font-extrabold tracking-[0.06em]"
                    style={{ color: client.color }}
                  >
                    {client.short}
                  </span>
                </div>
                <span className="text-[10px] font-semibold tracking-[0.18em] text-[#64748b] mt-0.5">
                  {client.sub}
                </span>
              </div>
            </div>
            <h3 className="text-[13.5px] font-semibold text-[#0f1f2e] m-0">
              {client.name}
            </h3>
          </article>
        ))}
      </div>
    </section>
  );
}
export function Story({ team }: { team: Team }) {
  const p = team.people[0];
  return (
    <>
      <div className="storypage">
        <StoryTop />
        <Voyage mode="story" />
        <CompanyIntro count={Number(team.count)} />
        <section className="founder">
          <div className="wrap">
            <Portrait person={p} founder />
            <div>
              <div className="tag">From the founder</div>
              <h2>Why I started Videha</h2>
              <p>
                India’s makhana growers know their harvest. I started Videha to
                give them a direct line to buyers, with clear terms for grades,
                pricing and repeat orders.
              </p>
              <blockquote>“{team.quote}”</blockquote>
              <b>{p.name || "Founder’s office"}</b>
              <span>{p.name ? p.role + " · " : ""}Videha Overseas</span>
            </div>
          </div>
        </section>
        <Process />
        <section className="wrap section team" id="team">
          <div className="tag">Meet the team</div>
          <h2>The people behind Videha.</h2>
          <div>
            {team.people.slice(1).map((m, i) => (
              <article key={i}>
                <Portrait person={m} />
                <h3>{m.name || "Team member 0" + (i + 1)}</h3>
                <p>{m.role}</p>
              </article>
            ))}
          </div>
        </section>
        <Buyers />
        <Voyage mode="regions" />
        <Registrations />
      </div>
      <section className="bar">
        <div className="wrap row">
          <h2>Find your flavour.</h2>
          <a href="/shop" className="btn dark">
            Shop makhana <ArrowRight />
          </a>
        </div>
      </section>
    </>
  );
}
