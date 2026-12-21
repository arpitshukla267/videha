"use client";
import {
  UserRound,
  ArrowRight,
  ChevronRight,
} from "lucide-react";
import { path, type Team } from "../lib/trade";
import buyerData from "../lib/buyers.json";
import { useStore } from "./Store";
import { Voyage } from "./Voyage";
import { CompanyIntro, Registrations, StoryTop, Process } from "./Sections";

type BuyerEntry = [
  icon: string,
  audience: string,
  heading: string,
  description: string,
  productId: number,
  family: string,
];
const buyers: BuyerEntry[] = buyerData.map((row) => {
  const [icon, audience, heading, description, productId, family] = row;
  if (
    typeof icon !== "string" ||
    typeof audience !== "string" ||
    typeof heading !== "string" ||
    typeof description !== "string" ||
    typeof productId !== "number" ||
    typeof family !== "string"
  )
    throw new Error("Invalid buyer profile in lib/buyers.json");
  return [icon, audience, heading, description, productId, family];
});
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

export function Story({ team }: { team: Team }) {
  const p = team.people[0];
  return (
    <>
      <div className="storypage">
        <StoryTop />
        <Voyage mode="story" />
        <CompanyIntro />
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
        <section className="wrap section team py-16" id="team">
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

export function Buyers({ page = false }: { page?: boolean }) {
  const { products } = useStore();
  return (
    <section className="wrap section first">
      <div className="heading">
        <h1>{page ? "Who we serve" : "Our buyers"}</h1>
        <p>Product options and supply formats for different business needs.</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {buyers.map(([, audience, heading, description, productId, family]) => {
          const product = products[productId];
          return (
            <article
              key={audience}
              className="rounded-2xl border border-[#dce4dc] bg-white p-6"
            >
              <p className="text-sm font-semibold text-[#536459]">{audience}</p>
              <h2 className="text-xl font-semibold text-[#082616]">
                {heading}
              </h2>
              <p className="text-sm leading-relaxed text-[#536459]">
                {description}
              </p>
              <a className="under" href={product ? path(product) : "/shop"}>
                {product ? family : "Explore products"} <ArrowRight />
              </a>
            </article>
          );
        })}
      </div>
    </section>
  );
}
