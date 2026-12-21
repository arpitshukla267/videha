import {
  Phone,
  Mail,
  PackageOpen,
  Globe2,
  Sprout,
  Flame,
  Flower2,
  Gift,
  ArrowRight,
  Plus,
  Ship,
  MapPin,
  ListChecks,
  BadgeCheck,
  FileText,
  ArrowUpRight,
  ChevronRight,
} from "lucide-react";
export function Footer() {
  return (
    <footer className="bg-[#082616] text-white py-6 px-6 border-t border-white/10">
      <div className="wrap flex flex-col md:flex-row items-center justify-between gap-6">
        <a href="/" className="flex items-center gap-3 no-underline text-white shrink-0">
          <img
            src="/images/logo.png"
            alt="Videha Overseas"
            className="h-7 w-auto object-contain"
          />
          <span
            className="text-base tracking-[0.12em] font-serif uppercase text-white"
            style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}
          >
            VIDEHA OVERSEAS
          </span>
        </a>

        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap items-center justify-center gap-6 md:gap-8 text-sm text-white/90"
        >
          <a href="/" className="hover:text-white transition-colors no-underline">
            Home
          </a>
          <a href="/about" className="hover:text-white transition-colors no-underline">
            About
          </a>
          <a href="/shop" className="hover:text-white transition-colors no-underline">
            Products
          </a>
          <a href="/clients" className="hover:text-white transition-colors no-underline">
            Clients
          </a>
          <a href="/contact" className="hover:text-white transition-colors no-underline">
            Contact
          </a>
        </nav>

        <p className="text-xs sm:text-sm text-white/75 m-0 text-center md:text-right shrink-0">
          © 2025 Videha Overseas Pvt Ltd. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
export function Ticker() {
  return (
    <>
      <div className="ticker">
        <div>
          <div>
            <span>
              <Flower2 size={22} strokeWidth={1.75} aria-hidden="true" />
              Mithila Makhana
            </span>
            <span>
              <Flame size={22} strokeWidth={1.75} aria-hidden="true" />
              Roasted in India
            </span>
            <span>
              <PackageOpen size={22} strokeWidth={1.75} aria-hidden="true" />
              Mix & Match
            </span>
            <span>
              <Sprout size={22} strokeWidth={1.75} aria-hidden="true" />
              Farm to Pack
            </span>
            <span>
              <Gift size={22} strokeWidth={1.75} aria-hidden="true" />
              Custom Gifting
            </span>
            <span>
              <Globe2 size={22} strokeWidth={1.75} aria-hidden="true" />
              Export Supply
            </span>
          </div>
          <div aria-hidden="true">
            <span>
              <Flower2 size={22} strokeWidth={1.75} aria-hidden="true" />
              Mithila Makhana
            </span>
            <span>
              <Flame size={22} strokeWidth={1.75} aria-hidden="true" />
              Roasted in India
            </span>
            <span>
              <PackageOpen size={22} strokeWidth={1.75} aria-hidden="true" />
              Mix & Match
            </span>
            <span>
              <Sprout size={22} strokeWidth={1.75} aria-hidden="true" />
              Farm to Pack
            </span>
            <span>
              <Gift size={22} strokeWidth={1.75} aria-hidden="true" />
              Custom Gifting
            </span>
            <span>
              <Globe2 size={22} strokeWidth={1.75} aria-hidden="true" />
              Export Supply
            </span>
          </div>
        </div>
      </div>
    </>
  );
}
export function Mithila() {
  return (
    <>
      <section className="split reverse">
        <img
          src="/images/pond.webp"
          alt="Harvest at a makhana pond"
          className=""
          loading="lazy"
        />
        <div>
          <div className="tag">Our story</div>
          <h2>
            Rooted in <em>Mithila.</em>
          </h2>
          <p>
            Our story begins in the ponds of Bihar. Follow the harvest from dark
            seeds in the water to the white puffs inside every pack.
          </p>
          <a href="/about" className="btn dark">
            Meet Videha
            <ArrowRight size={22} strokeWidth={1.75} aria-hidden="true" />
          </a>
        </div>
      </section>
    </>
  );
}
export function HomeCollections() {
  return (
    <>
      <section className="wrap section">
        <div className="row">
          <h2>
            Shop by <em>collection.</em>
          </h2>
          <a href="/shop" className="under">
            View all{" "}
            <ArrowRight size={22} strokeWidth={1.75} aria-hidden="true" />
          </a>
        </div>
        <div className="collections">
          <a href="/shop" className="">
            <img src="/images/fox.webp" alt="" className="" loading="lazy" />
            <div>
              <h3>Bulk Makhana</h3>
              <ArrowRight size={22} strokeWidth={1.75} aria-hidden="true" />
            </div>
          </a>
          <a href="/shop" className="">
            <img src="/images/gum.webp" alt="" className="" loading="lazy" />
            <div>
              <h3>Guar Gum</h3>
              <ArrowRight size={22} strokeWidth={1.75} aria-hidden="true" />
            </div>
          </a>
          <a href="/shop" className="">
            <img
              src="/images/jaggery.webp"
              alt=""
              className=""
              loading="lazy"
            />
            <div>
              <h3>More Supplies</h3>
              <ArrowRight size={22} strokeWidth={1.75} aria-hidden="true" />
            </div>
          </a>
        </div>
      </section>
    </>
  );
}
export function MixStory() {
  return (
    <>
      <section className="split mix">
        <img
          src="/images/mint-masala-makhana.jpeg"
          alt="Lotus Pop Mint Masala pouch"
          className=""
          loading="lazy"
        />
        <div>
          <div className="tag">Build your box</div>
          <h2>
            Pick your <em>mix.</em>
          </h2>
          <p>
            Choose four or six pouches. Go all in on Peri Peri or leave room for
            something cool and minty.
          </p>
          <a href="/build-a-box" className="btn dark">
            Start mixing
            <ArrowRight size={22} strokeWidth={1.75} aria-hidden="true" />
          </a>
        </div>
      </section>
      <section className="wrap section questions">
        <div>
          <div className="tag">Good to know</div>
          <h2>
            Curious about <em>makhana?</em>
          </h2>
          <a href="/faq" className="under">
            View all FAQs{" "}
            <ArrowRight size={22} strokeWidth={1.75} aria-hidden="true" />
          </a>
        </div>
        <div>
          <details>
            <summary>
              What is makhana?
              <Plus size={22} strokeWidth={1.75} aria-hidden="true" />
            </summary>
            <div>
              Also known as fox nuts, makhana are the popped seeds of a water
              plant grown in the ponds of Bihar. The puffs are light and crisp
              when roasted.
            </div>
          </details>
          <details>
            <summary>
              Can I mix flavours in one box?
              <Plus size={22} strokeWidth={1.75} aria-hidden="true" />
            </summary>
            <div>
              Yes.{" "}
              <a href="/build-a-box" className="textlink">
                Build Your Box
              </a>{" "}
              lets you mix four or six pouches. Repeat a favourite or try one of
              each.
            </div>
          </details>
          <details>
            <summary>
              How do I get a price?
              <Plus size={22} strokeWidth={1.75} aria-hidden="true" />
            </summary>
            <div>
              Choose a product, enter the total weight and select how to pack
              it. For bulk items, see an estimated range as you enter the
              quantity. The team confirms these details in a quotation before
              payment.
            </div>
          </details>
          <details>
            <summary>
              Do you offer wholesale packs?
              <Plus size={22} strokeWidth={1.75} aria-hidden="true" />
            </summary>
            <div>
              Choose{" "}
              <a href="/wholesale" className="textlink">
                Bulk Makhana
              </a>{" "}
              for an order by weight or explore{" "}
              <a href="/product/private-label-makhana" className="textlink">
                Private Label
              </a>{" "}
              for packs featuring your own brand.
            </div>
          </details>
        </div>
      </section>
      <section className="bar">
        <div className="wrap row">
          <h2>Have a question?</h2>
          <a href="/contact" className="btn dark">
            Contact us
            <ArrowRight size={22} strokeWidth={1.75} aria-hidden="true" />
          </a>
        </div>
      </section>
    </>
  );
}
export function StoryTop() {
  return (
    <>
      <section className="storycover">
        <img
          src="/images/about.webp"
          alt="Two makhana farmers with woven baskets in the waters of Bihar"
          className=""
        />
        <div>
          <div className="tag">About Videha Overseas</div>
          <h1>
            Indian Sourcing.
            <br />
            Global Standards.
            <br />
            Trusted Trade.
          </h1>
          <p>
            We bring makhana from Mithila and Indian guar gum to buyers
            worldwide. From the first sample to the final shipment, our team
            helps you choose the right grade and pack.
          </p>
        </div>
      </section>
      <div className="chapterlinks">
        <div className="wrap">
          <a className="" href="#presence">
            Global delivery
            <ArrowRight size={22} strokeWidth={1.75} aria-hidden="true" />
          </a>
          <a className="" href="#companyProfile">
            About us
            <ArrowRight size={22} strokeWidth={1.75} aria-hidden="true" />
          </a>
          <a className="" href="#roots">
            Our process
            <ArrowRight size={22} strokeWidth={1.75} aria-hidden="true" />
          </a>
          <a className="" href="#team">
            Our team
            <ArrowRight size={22} strokeWidth={1.75} aria-hidden="true" />
          </a>
        </div>
      </div>
    </>
  );
}
export function CompanyIntro({ count }: { count: number }) {
  return (
    <>
      <section className="wrap section" id="companyProfile">
        <div className="counterRow">
          <div>
            <b>2026</b>Established
          </div>
          <div>
            <b>39</b>Bulk products
          </div>
          <div>
            <b>16</b>Makhana varieties
          </div>
          <div>
            <b>20</b>Guar gum grades
          </div>
          {count > 0 && (
            <div>
              <b>{count}</b>Buyers served
            </div>
          )}
        </div>
        <div className="companyblock">
          <div>
            <div className="tag">About us · Pune, India</div>
            <h2>Meet Videha Overseas.</h2>
            <p>
              Established in 2026, Videha Overseas is an Indian exporter,
              supplier and trader of agricultural, food and industrial products.
              We work with wholesalers, retailers, processors and industrial
              buyers in India and overseas.
            </p>
            <p>
              Our makhana range spans 4 to 7 Suta, from everyday fox nuts to
              jumbo and export grades. For guar gum, we match the application to
              the grade, from food, cosmetics and pharma to textiles and oil
              drilling.
            </p>
            <p>
              Tell us how you use the product and how much you need. We’ll agree
              on a specification, sample, pack and price with you before
              planning dispatch.
            </p>
            <a href="/wholesale" className="btn ">
              Explore our range
              <ArrowRight size={22} strokeWidth={1.75} aria-hidden="true" />
            </a>
          </div>
          <dl>
            <div>
              <dt>Nature of business</dt>
              <dd>Exporter, supplier and trader</dd>
            </div>
            <div>
              <dt>Year established</dt>
              <dd>2026</dd>
            </div>
            <div>
              <dt>CEO</dt>
              <dd>Mr. Amol Tule</dd>
            </div>
            <div>
              <dt>Team size</dt>
              <dd>0–5 employees</dd>
            </div>
            <div>
              <dt>Markets</dt>
              <dd>Worldwide</dd>
            </div>
            <div>
              <dt>Annual turnover</dt>
              <dd>Approx. ₹0.5–2.5 crore</dd>
            </div>
            <div>
              <dt>Legal status</dt>
              <dd>Corporation / Limited Liability Company</dd>
            </div>
            <div>
              <dt>GST number</dt>
              <dd>27AAMCV3205B1ZM</dd>
            </div>
          </dl>
        </div>
      </section>
    </>
  );
}
export function Process() {
  return (
    <>
      <div className="wrap narrative">
        <section id="roots">
          <figure>
            <img
              src="/images/source.webp"
              alt="A grower lifting a basket of freshly harvested black makhana seeds"
              className=""
              loading="lazy"
            />
            <figcaption>
              <MapPin size={22} strokeWidth={1.75} aria-hidden="true" />{" "}
              Mithila, Bihar
            </figcaption>
          </figure>
          <div>
            <div className="tag">How we work · 01 / Harvest</div>
            <h2>
              Before the crunch,
              <br />
              there’s a seed.
            </h2>
            <p>
              The white puffs in a pack of makhana start as small, dark seeds.
              They sink to the bed of a pond, beneath a canopy of broad, green
              leaves.
            </p>
            <p>
              In Mithila, growers gather those seeds by hand. They wash the
              harvest and lay it out to dry. This is where our work at Videha
              begins, with the people who know these ponds season after season.
            </p>
            <a href="/guides" className="under">
              Get to know makhana{" "}
              <ArrowRight size={22} strokeWidth={1.75} aria-hidden="true" />
            </a>
          </div>
        </section>
        <section id="craft">
          <figure>
            <img
              src="/images/quality.webp"
              alt="Makhana being checked by hand on grading trays"
              className=""
              loading="lazy"
            />
            <figcaption>
              <ListChecks size={22} strokeWidth={1.75} aria-hidden="true" />{" "}
              Grade selection
            </figcaption>
          </figure>
          <div>
            <div className="tag">02 / Popping & grading</div>
            <h2>
              The moment
              <br />a seed pops.
            </h2>
            <p>
              After roasting and resting, the seeds go back over the heat in
              small batches. A quick tap breaks the shell and the centre opens
              into a white puff. Timing gives each piece its shape.
            </p>
            <p>
              The puffs are sorted by size, known locally as <i>suta</i>. Some
              stay plain for cooking. Others get a second roast and a dusting of
              seasoning for our Lotus Pop range.
            </p>
            <a href="/quality" className="under">
              How we check a batch{" "}
              <ArrowRight size={22} strokeWidth={1.75} aria-hidden="true" />
            </a>
          </div>
        </section>
        <section>
          <figure>
            <img
              src="/images/dispatch.webp"
              alt="Packed cartons ready for dispatch, with a cargo ship at port"
              className=""
              loading="lazy"
            />
            <figcaption>
              <Ship size={22} strokeWidth={1.75} aria-hidden="true" /> Export
              packing
            </figcaption>
          </figure>
          <div>
            <div className="tag">03 / Packing & export</div>
            <h2>
              A pack for
              <br />
              every shelf.
            </h2>
            <p>
              A snack aisle might need a 100 g pouch of Peri Peri. A food maker
              might need whole, unseasoned makhana by the kilo.
            </p>
            <p>
              Our team in Pune works with each buyer on the grade, pack weight
              and label. Once the sample is agreed, we plan the cartons and
              shipping documents for the destination.
            </p>
            <a href="/bulk" className="under">
              Explore bulk and gifting{" "}
              <ArrowRight size={22} strokeWidth={1.75} aria-hidden="true" />
            </a>
          </div>
        </section>
      </div>
    </>
  );
}
export function Registrations() {
  return (
    <>
      <section className="wrap register">
        <div className="tag">Company registrations</div>
        <div>
          <div>
            <BadgeCheck size={22} strokeWidth={1.75} aria-hidden="true" />
            <div>
              <strong>IEC</strong>
              <span>AAMCV3205B</span>
            </div>
          </div>
          <div>
            <BadgeCheck size={22} strokeWidth={1.75} aria-hidden="true" />
            <div>
              <strong>GST</strong>
              <span>27AAMCV3205B1ZM</span>
            </div>
          </div>
          <div>
            <BadgeCheck size={22} strokeWidth={1.75} aria-hidden="true" />
            <div>
              <strong>FSSAI</strong>
              <span>11526996000869</span>
            </div>
          </div>
          <div>
            <BadgeCheck size={22} strokeWidth={1.75} aria-hidden="true" />
            <div>
              <strong>APEDA / RCMC</strong>
              <span>RCMC/APEDA/33029/2026-2027</span>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
export function ContactBar() {
  return (
    <>
      <section className="bar">
        <div className="wrap row">
          <h2>Have a question?</h2>
          <a href="/contact" className="btn dark">
            Contact us
            <ArrowRight size={22} strokeWidth={1.75} aria-hidden="true" />
          </a>
        </div>
      </section>
    </>
  );
}
export function ShipSteps() {
  return (
    <>
      <div className="wrap shipsteps">
        <article>
          <span>
            <ListChecks size={22} strokeWidth={1.75} aria-hidden="true" /> 01
          </span>
          <h3>Pick your products</h3>
          <p>
            Choose the grade, total weight and pack size. Combine several
            products in one cart.
          </p>
          <a href="/wholesale" className="under">
            Browse grades{" "}
            <ArrowUpRight size={22} strokeWidth={1.75} aria-hidden="true" />
          </a>
        </article>
        <article>
          <span>
            <FileText size={22} strokeWidth={1.75} aria-hidden="true" /> 02
          </span>
          <h3>Request one quote</h3>
          <p>
            Check the pack counts and enter your name and preferred contact. Add
            a destination for freight.
          </p>
          <a href="/cart" className="under">
            Review cart{" "}
            <ArrowUpRight size={22} strokeWidth={1.75} aria-hidden="true" />
          </a>
        </article>
        <article>
          <span>
            <Ship size={22} strokeWidth={1.75} aria-hidden="true" /> 03
          </span>
          <h3>Plan dispatch</h3>
          <p>
            Agree on samples, labels, shipping terms and delivery dates with the
            export team.
          </p>
          <a href="/shipping" className="under">
            Shipping details{" "}
            <ArrowUpRight size={22} strokeWidth={1.75} aria-hidden="true" />
          </a>
        </article>
      </div>
    </>
  );
}
export function Gifting() {
  return (
    <>
      <div className="wrap crumb">
        <a href="/" className="">
          Home
        </a>
        <ChevronRight size={22} strokeWidth={1.75} aria-hidden="true" />
        <span>Bulk &amp; Gifting</span>
      </div>
      <section className="wrap visual">
        <div>
          <div className="tag">For teams and businesses</div>
          <h1>
            Snacks with <em>your name.</em>
          </h1>
          <p>
            Planning a festive gift, stocking a store or launching a snack
            brand? Pick your format and tell us the quantity, packaging and
            delivery date you have in mind.
          </p>
          <a href="/contact/gifting" className="btn ">
            Plan a gift
            <ArrowRight size={22} strokeWidth={1.75} aria-hidden="true" />
          </a>
        </div>
        <img
          src="/images/cream-onion-makhana.webp"
          alt="Bulk &amp; Gifting"
          className=""
        />
      </section>
      <section className="wrap section panels">
        <article>
          <img
            src="/images/roasted-makhana.webp"
            alt="Lotus Pop"
            className=""
            loading="lazy"
          />
          <h3>Gift boxes</h3>
          <p>
            Mix your favourites and add the number of boxes you need in the
            cart.
          </p>
          <a href="/build-a-box" className="under">
            Build a box{" "}
            <ArrowRight size={22} strokeWidth={1.75} aria-hidden="true" />
          </a>
        </article>
        <article>
          <img
            src="/images/bulk-makhana.webp"
            alt="Commercial packs"
            className=""
            loading="lazy"
          />
          <h3>Wholesale</h3>
          <p>
            Choose whole makhana in bulk by weight, grade and packing format.
          </p>
          <a href="/wholesale" className="under">
            Shop bulk{" "}
            <ArrowRight size={22} strokeWidth={1.75} aria-hidden="true" />
          </a>
        </article>
        <article>
          <img
            src="/images/private-label-makhana.webp"
            alt="Custom pouch"
            className=""
            loading="lazy"
          />
          <h3>Private label</h3>
          <p>
            Choose your finish and share the artwork and pack size you have in
            mind.
          </p>
          <a href="/product/private-label-makhana" className="under">
            Explore packaging{" "}
            <ArrowRight size={22} strokeWidth={1.75} aria-hidden="true" />
          </a>
        </article>
      </section>
    </>
  );
}
export function Quality() {
  return (
    <>
      <div className="wrap crumb">
        <a href="/" className="">
          Home
        </a>
        <ChevronRight size={22} strokeWidth={1.75} aria-hidden="true" />
        <span>Quality &amp; Sourcing</span>
      </div>
      <section className="wrap visual">
        <div>
          <div className="tag">Indian origins</div>
          <h1>
            Know your <em>batch.</em>
          </h1>
          <p>
            Our makhana comes from Bihar and our food-grade guar gum from
            Rajasthan. Ask for a sample and the specification that matches your
            intended use.
          </p>
          <a href="/contact/sample" className="btn ">
            Ask about samples
            <ArrowRight size={22} strokeWidth={1.75} aria-hidden="true" />
          </a>
        </div>
        <img
          src="/images/source.webp"
          alt="Quality &amp; Sourcing"
          className=""
        />
      </section>
      <div className="wrap section cols">
        <div>
          <h2>Before you order</h2>
          <details open>
            <summary>
              Grade & appearance
              <Plus size={22} strokeWidth={1.75} aria-hidden="true" />
            </summary>
            <div>
              Tell us the suta range, desired uniformity and preferred finish.
              Ask to compare samples before selecting a grade.
            </div>
          </details>
          <details>
            <summary>
              Ingredient specifications
              <Plus size={22} strokeWidth={1.75} aria-hidden="true" />
            </summary>
            <div>
              For guar gum, include the target viscosity, mesh and moisture
              limits. Ask about the certificate of analysis for the lot.
            </div>
          </details>
          <details>
            <summary>
              Export paperwork
              <Plus size={22} strokeWidth={1.75} aria-hidden="true" />
            </summary>
            <div>
              Share destination labelling, document and packing requirements
              with your enquiry so the team can check feasibility.
            </div>
          </details>
        </div>
        <aside className="paper">
          <h2>Registrations</h2>
          <div className="record">
            <b>IEC</b>AAMCV3205B
          </div>
          <div className="record">
            <b>GST</b>27AAMCV3205B1ZM
          </div>
          <div className="record">
            <b>FSSAI</b>11526996000869
          </div>
          <div className="record">
            <b>APEDA / RCMC</b>RCMC/APEDA/33029/2026-2027
          </div>
        </aside>
      </div>
      <section className="bar">
        <div className="wrap row">
          <h2>Have a question?</h2>
          <a href="/contact" className="btn dark">
            Contact us
            <ArrowRight size={22} strokeWidth={1.75} aria-hidden="true" />
          </a>
        </div>
      </section>
    </>
  );
}
export function Guides() {
  return (
    <>
      <div className="wrap crumb">
        <a href="/" className="">
          Home
        </a>
        <ChevronRight size={22} strokeWidth={1.75} aria-hidden="true" />
        <span>Makhana Guide</span>
      </div>
      <section className="wrap visual">
        <div>
          <div className="tag">Buying guide</div>
          <h1>
            Which <em>makhana?</em>
          </h1>
          <p>
            Start with how you want to use it. Plain puffs take on your own
            seasoning, roasted puffs are ready to eat, and powder blends into
            recipes.
          </p>
          <a href="/shop" className="btn ">
            Shop all
            <ArrowRight size={22} strokeWidth={1.75} aria-hidden="true" />
          </a>
        </div>
        <img
          src="/images/raw-plain-makhana.jpeg"
          alt="Makhana Guide"
          className=""
        />
      </section>
      <section className="wrap section panels">
        <article>
          <img
            src="/images/premium-makhana.jpeg"
            alt="Plain puffs"
            className=""
            loading="lazy"
          />
          <h3>Choosing a grade</h3>
          <p>
            Suta is a local size measure. A higher number generally means a
            larger puff. Compare 4, 5 and 6 Suta when you choose plain makhana.
          </p>
          <a href="/wholesale" className="under">
            Choose a grade{" "}
            <ArrowRight size={22} strokeWidth={1.75} aria-hidden="true" />
          </a>
        </article>
        <article>
          <img
            src="/images/mint-masala-makhana.jpeg"
            alt="Mint masala"
            className=""
            loading="lazy"
          />
          <h3>Choosing a flavour</h3>
          <p>
            Try Peri Peri for warmth, Cream & Onion for something mellow or Mint
            Masala for a fresh finish.
          </p>
          <a href="/build-a-box" className="under">
            Mix a box{" "}
            <ArrowRight size={22} strokeWidth={1.75} aria-hidden="true" />
          </a>
        </article>
        <article>
          <img
            src="/images/makhana-powder.jpeg"
            alt="Powder"
            className=""
            loading="lazy"
          />
          <h3>Cooking with powder</h3>
          <p>
            For a smoother mix, ask about the grind size and try a small sample
            in your recipe before ordering in bulk.
          </p>
          <a href="/product/makhana-powder" className="under">
            Explore powder{" "}
            <ArrowRight size={22} strokeWidth={1.75} aria-hidden="true" />
          </a>
        </article>
      </section>
    </>
  );
}
export function Collections() {
  return (
    <>
      <div className="wrap crumb">
        <a href="/" className="">
          Home
        </a>
        <ChevronRight size={22} strokeWidth={1.75} aria-hidden="true" />
        <span>Our collections</span>
      </div>
      <section className="wrap section first ">
        <div className="heading">
          <h1>Our collections</h1>
          <p>Browse by flavour, finish or use.</p>
        </div>
        <div className="collections">
          <a href="/collections/classic" className="">
            <img
              src="/images/raw-plain-makhana.jpeg"
              alt=""
              className=""
              loading="lazy"
            />
            <div>
              <h3>Classic</h3>
              <ArrowRight size={22} strokeWidth={1.75} aria-hidden="true" />
            </div>
          </a>
          <a href="/collections/roasted" className="">
            <img
              src="/images/roasted-makhana.webp"
              alt=""
              className=""
              loading="lazy"
            />
            <div>
              <h3>Roasted</h3>
              <ArrowRight size={22} strokeWidth={1.75} aria-hidden="true" />
            </div>
          </a>
          <a href="/collections/flavoured" className="">
            <img
              src="/images/peri-peri-makhana.jpeg"
              alt=""
              className=""
              loading="lazy"
            />
            <div>
              <h3>Flavoured</h3>
              <ArrowRight size={22} strokeWidth={1.75} aria-hidden="true" />
            </div>
          </a>
          <a href="/collections/wholesale" className="">
            <img
              src="/images/private-label-makhana.webp"
              alt=""
              className=""
              loading="lazy"
            />
            <div>
              <h3>Wholesale</h3>
              <ArrowRight size={22} strokeWidth={1.75} aria-hidden="true" />
            </div>
          </a>
          <a href="/collections/ingredients" className="">
            <img
              src="/images/makhana-powder.jpeg"
              alt=""
              className=""
              loading="lazy"
            />
            <div>
              <h3>Ingredients</h3>
              <ArrowRight size={22} strokeWidth={1.75} aria-hidden="true" />
            </div>
          </a>
          <a href="/collections/bulk-makhana" className="">
            <img src="/images/fox.webp" alt="" className="" loading="lazy" />
            <div>
              <h3>Bulk Makhana</h3>
              <ArrowRight size={22} strokeWidth={1.75} aria-hidden="true" />
            </div>
          </a>
          <a href="/collections/guar-gum" className="">
            <img src="/images/gum.webp" alt="" className="" loading="lazy" />
            <div>
              <h3>Guar Gum</h3>
              <ArrowRight size={22} strokeWidth={1.75} aria-hidden="true" />
            </div>
          </a>
          <a href="/collections/more-supplies" className="">
            <img
              src="/images/jaggery.webp"
              alt=""
              className=""
              loading="lazy"
            />
            <div>
              <h3>More Supplies</h3>
              <ArrowRight size={22} strokeWidth={1.75} aria-hidden="true" />
            </div>
          </a>
        </div>
      </section>
    </>
  );
}
export function Faq() {
  return (
    <>
      <div className="wrap crumb">
        <a href="/" className="">
          Home
        </a>
        <ChevronRight size={22} strokeWidth={1.75} aria-hidden="true" />
        <span>Frequently asked questions</span>
      </div>
      <section className="wrap section first ">
        <div className="heading">
          <h1>Frequently asked questions</h1>
        </div>
        <div className="narrow">
          <details open>
            <summary>
              What is makhana?
              <Plus size={22} strokeWidth={1.75} aria-hidden="true" />
            </summary>
            <div>
              Also known as fox nuts, makhana are the popped seeds of a water
              plant grown in the ponds of Bihar. The puffs are light and crisp
              when roasted.
            </div>
          </details>
          <details>
            <summary>
              Can I mix flavours in one box?
              <Plus size={22} strokeWidth={1.75} aria-hidden="true" />
            </summary>
            <div>
              Yes.{" "}
              <a href="/build-a-box" className="textlink">
                Build Your Box
              </a>{" "}
              lets you mix four or six pouches. Repeat a favourite or try one of
              each.
            </div>
          </details>
          <details>
            <summary>
              How do I get a price?
              <Plus size={22} strokeWidth={1.75} aria-hidden="true" />
            </summary>
            <div>
              Choose a product, enter the total weight and select how to pack
              it. For bulk items, see an estimated range as you enter the
              quantity. The team confirms these details in a quotation before
              payment.
            </div>
          </details>
          <details>
            <summary>
              Do you offer wholesale packs?
              <Plus size={22} strokeWidth={1.75} aria-hidden="true" />
            </summary>
            <div>
              Choose{" "}
              <a href="/wholesale" className="textlink">
                Bulk Makhana
              </a>{" "}
              for an order by weight or explore{" "}
              <a href="/product/private-label-makhana" className="textlink">
                Private Label
              </a>{" "}
              for packs featuring your own brand.
            </div>
          </details>
          <details>
            <summary>
              Can I ask for samples?
              <Plus size={22} strokeWidth={1.75} aria-hidden="true" />
            </summary>
            <div>
              Add the product to your cart and choose Sample request at
              checkout. Include your destination and the grades you want to
              compare. Availability and sample charges need confirmation.
            </div>
          </details>
          <details>
            <summary>
              How can I check ingredients or allergens?
              <Plus size={22} strokeWidth={1.75} aria-hidden="true" />
            </summary>
            <div>
              Request the current ingredient list, allergen declaration and
              label for the specific flavour and pack you need before ordering.
            </div>
          </details>
        </div>
      </section>
      <section className="bar">
        <div className="wrap row">
          <h2>Have a question?</h2>
          <a href="/contact" className="btn dark">
            Contact us
            <ArrowRight size={22} strokeWidth={1.75} aria-hidden="true" />
          </a>
        </div>
      </section>
    </>
  );
}
export function Returns() {
  return (
    <>
      <div className="wrap crumb">
        <a href="/" className="">
          Home
        </a>
        <ChevronRight size={22} strokeWidth={1.75} aria-hidden="true" />
        <span>Returns &amp; support</span>
      </div>
      <section className="wrap section first ">
        <div className="heading">
          <h1>Returns & support</h1>
        </div>
        <div className="narrow">
          <details open>
            <summary>
              Damaged or incorrect delivery
              <Plus size={22} strokeWidth={1.75} aria-hidden="true" />
            </summary>
            <div>
              Keep the packaging, batch details and proof of delivery. Contact
              the team with your order reference, a description and clear
              photographs.
            </div>
          </details>
          <details>
            <summary>
              Changes and cancellations
              <Plus size={22} strokeWidth={1.75} aria-hidden="true" />
            </summary>
            <div>
              Contact us with your reference and requested changes. The team
              will check packing and dispatch status.
            </div>
          </details>
          <details>
            <summary>
              Return arrangements
              <Plus size={22} strokeWidth={1.75} aria-hidden="true" />
            </summary>
            <div>
              Please confirm the terms agreed for your order and request
              instructions before sending any food product back.
            </div>
          </details>
        </div>
      </section>
      <section className="bar">
        <div className="wrap row">
          <h2>Have a question?</h2>
          <a href="/contact" className="btn dark">
            Contact us
            <ArrowRight size={22} strokeWidth={1.75} aria-hidden="true" />
          </a>
        </div>
      </section>
    </>
  );
}
export function Shipping() {
  return (
    <>
      <div className="wrap crumb">
        <a href="/" className="">
          Home
        </a>
        <ChevronRight size={22} strokeWidth={1.75} aria-hidden="true" />
        <span>Shipping</span>
      </div>
      <section className="wrap section first ">
        <div className="heading">
          <h1>Shipping</h1>
        </div>
        <div className="narrow">
          <details open>
            <summary>
              Where do you ship?
              <Plus size={22} strokeWidth={1.75} aria-hidden="true" />
            </summary>
            <div>
              We handle domestic and international enquiries. Share your city,
              postal code or port so the team can check the route and delivery
              options.
            </div>
          </details>
          <details>
            <summary>
              What will delivery cost?
              <Plus size={22} strokeWidth={1.75} aria-hidden="true" />
            </summary>
            <div>
              The total depends on weight, packaging and destination. Freight
              and applicable delivery terms are included in a confirmed
              quotation.
            </div>
          </details>
          <details>
            <summary>
              When will my shipment leave?
              <Plus size={22} strokeWidth={1.75} aria-hidden="true" />
            </summary>
            <div>
              Dispatch dates depend on availability and packing requirements.
              Confirm the timeline with the team before ordering.
            </div>
          </details>
        </div>
      </section>
      <section className="bar">
        <div className="wrap row">
          <h2>Have a question?</h2>
          <a href="/contact" className="btn dark">
            Contact us
            <ArrowRight size={22} strokeWidth={1.75} aria-hidden="true" />
          </a>
        </div>
      </section>
    </>
  );
}
export function Privacy() {
  return (
    <>
      <div className="wrap crumb">
        <a href="/" className="">
          Home
        </a>
        <ChevronRight size={22} strokeWidth={1.75} aria-hidden="true" />
        <span>Privacy</span>
      </div>
      <section className="wrap section first ">
        <div className="heading">
          <h1>Privacy</h1>
        </div>
        <div className="narrow">
          <details open>
            <summary>
              What stays in your browser
              <Plus size={22} strokeWidth={1.75} aria-hidden="true" />
            </summary>
            <div>
              Your browser stores your cart, wishlist, profile and past
              requests. When you submit an enquiry, Videha stores your contact
              details and product choices to prepare a response.
            </div>
          </details>
          <details>
            <summary>
              Your choices
              <Plus size={22} strokeWidth={1.75} aria-hidden="true" />
            </summary>
            <div>
              Clear browser data from My Account. Server copies are separate. A
              downloaded quotation remains on your device until you delete it.
            </div>
          </details>
          <details>
            <summary>
              External links
              <Plus size={22} strokeWidth={1.75} aria-hidden="true" />
            </summary>
            <div>
              Opening email, telephone or WhatsApp links takes you to your
              chosen app. No enquiry is submitted automatically.
            </div>
          </details>
        </div>
      </section>
      <section className="bar">
        <div className="wrap row">
          <h2>Have a question?</h2>
          <a href="/contact" className="btn dark">
            Contact us
            <ArrowRight size={22} strokeWidth={1.75} aria-hidden="true" />
          </a>
        </div>
      </section>
    </>
  );
}
export function Terms() {
  return (
    <>
      <div className="wrap crumb">
        <a href="/" className="">
          Home
        </a>
        <ChevronRight size={22} strokeWidth={1.75} aria-hidden="true" />
        <span>Terms of enquiry</span>
      </div>
      <section className="wrap section first ">
        <div className="heading">
          <h1>Terms of enquiry</h1>
        </div>
        <div className="narrow">
          <details open>
            <summary>
              Quotations
              <Plus size={22} strokeWidth={1.75} aria-hidden="true" />
            </summary>
            <div>
              Products, images and pack choices illustrate the range. Final
              specifications, price, minimum quantity and lead time require
              written confirmation.
            </div>
          </details>
          <details>
            <summary>
              Orders and payments
              <Plus size={22} strokeWidth={1.75} aria-hidden="true" />
            </summary>
            <div>
              Submitting a request does not place an order or take payment. An
              enquiry records your selections.
            </div>
          </details>
          <details>
            <summary>
              Product details
              <Plus size={22} strokeWidth={1.75} aria-hidden="true" />
            </summary>
            <div>
              Confirm the current pack, ingredients, allergens, labelling and
              shelf life with Videha before ordering.
            </div>
          </details>
        </div>
      </section>
      <section className="bar">
        <div className="wrap row">
          <h2>Have a question?</h2>
          <a href="/contact" className="btn dark">
            Contact us
            <ArrowRight size={22} strokeWidth={1.75} aria-hidden="true" />
          </a>
        </div>
      </section>
    </>
  );
}
