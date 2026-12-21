const links = [
  ["/", "Home"],
  ["/about", "About"],
  ["/shop", "Products"],
  ["/clients", "Clients"],
  ["/contact", "Contact"],
];

export function Footer() {
  return (
    <footer className="bg-[#082616] text-white py-6 px-6 border-t border-white/10">
      <div className="wrap flex flex-col md:flex-row items-center justify-between gap-6">
        <a
          href="/"
          className="flex items-center gap-3 no-underline text-white shrink-0"
        >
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
          {links.map(([href, label]) => (
            <a
              key={href}
              href={href}
              className="hover:text-white transition-colors no-underline"
            >
              {label}
            </a>
          ))}
        </nav>

    
      </div>
    </footer>
  );
}
