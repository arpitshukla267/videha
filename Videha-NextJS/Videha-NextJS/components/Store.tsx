"use client";
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  ChevronLeft,
  ChevronRight,
  Menu,
  Heart,
  Search,
  ShoppingBag,
  X,
  Check,
} from "lucide-react";
import {
  type Contact,
  type Lead,
  type Product,
  type Item,
  combine,
  valid,
  price,
} from "../lib/trade";
import nav from "../lib/navigation.json";
type Local = {
  cart: Item[];
  saved: number[];
  history: Lead[];
  profile: Contact;
  draft?: Contact;
};
const empty: Local = {
  cart: [],
  saved: [],
  history: [],
  profile: { name: "", contact: "" },
};
const storage = "videha-store-v1";
type State = Local & {
  products: Product[];
  ready: boolean;
  save: (x: Partial<Local>) => void;
  flash: (v: string) => void;
  add: (item: Item) => boolean;
};
const StoreContext = createContext<State | null>(null);
export const useStore = () => useContext(StoreContext)!;
export function Store({
  children,
  products,
  route,
}: {
  children: ReactNode;
  products: Product[];
  route: string;
}) {
  const [state, set] = useState(empty),
    [ready, mounted] = useState(false),
    [toast, flash] = useState("");
  const stateRef = useRef(empty);
  function save(patch: Partial<Local>) {
    const next = { ...stateRef.current, ...patch };
    try {
      localStorage.setItem(storage, JSON.stringify(next));
    } catch {
      flash("Storage unavailable. Enable storage before continuing.");
      return false;
    }
    stateRef.current = next;
    set(next);
    return true;
  }
  useEffect(() => {
    function read() {
      try {
        const data: Local = {
          ...empty,
          ...JSON.parse(localStorage.getItem(storage) || "{}"),
        };
        data.cart = data.cart
          .filter((x) => products[x.id])
          .map((x) => ({
            ...x,
            qty: Math.max(price(products, x).minimum, x.qty),
          }))
          .filter((x) => valid(products, x));
        data.saved = data.saved.filter((i) => products[i]);
        stateRef.current = data;
        set(data);
      } catch {
        flash("Unable to load saved selections.");
      }
      mounted(true);
    }
    read();
    const sync = (e: StorageEvent) => {
      if (e.key === storage) read();
    };
    window.addEventListener("storage", sync);
    window.addEventListener("pageshow", read);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener("pageshow", read);
    };
  }, [products]);
  useEffect(() => {
    if (toast) {
      const id = setTimeout(() => flash(""), 4200);
      return () => clearTimeout(id);
    }
  }, [toast]);
  function add(item: Item) {
    const cart = combine(stateRef.current.cart, item);
    if (cart.length > 120 || !cart.every((x) => valid(products, x))) {
      flash("Check the quantity. Maximum 99,999 per line and 120 lines.");
      return false;
    }
    if (!save({ cart })) return false;
    flash("Added to cart");
    return true;
  }
  return (
    <StoreContext.Provider
      value={{ ...state, products, ready, save, flash, add }}
    >
      <Header route={route} />
      <main id="main" tabIndex={-1}>
        {children}
      </main>
      {toast && (
        <aside id="toast" role="status">
          <Check />
          <span>{toast}</span>
          {state.cart.length > 0 && route !== "cart" && (
            <a href="/cart">View cart</a>
          )}
          <button
            className="icon"
            aria-label="Dismiss"
            onClick={() => flash("")}
          >
            <X />
          </button>
        </aside>
      )}
    </StoreContext.Provider>
  );
}
function Header({ route }: { route: string }) {
  const { cart } = useStore(),
    [notice, show] = useState(0);
  const menu = useRef<HTMLDialogElement>(null),
    bar = useRef<HTMLElement>(null);
  const links = (entries: string[][]) =>
    entries.map(([url, title]) => {
      const active =
        url === "shop"
          ? route === "shop" || route === "products" || route.startsWith("product/")
          : route === url;
      return (
        <a
          key={url}
          href={"/" + url}
          className={active ? "active" : ""}
          aria-current={active ? "page" : undefined}
        >
          {title}
        </a>
      );
    });
  return (
    <>
      <div className="announcement" id="top">
        <button
          className="icon"
          aria-label="Previous announcement"
          onClick={() => show((notice + 2) % 3)}
        >
          <ChevronLeft />
        </button>
        <div id="msg">{links([nav.notices[notice]])}</div>
        <button
          className="icon"
          aria-label="Next announcement"
          onClick={() => show((notice + 1) % 3)}
        >
          <ChevronRight />
        </button>
      </div>
      <header>
        <div className="nav">
          <button
            className="icon mobile"
            aria-label="Open navigation"
            onClick={() => menu.current?.showModal()}
          >
            <Menu />
          </button>
          <nav aria-label="Main navigation" ref={bar}>
            {links(nav.mainNav)}
          </nav>
          <a href="/" className="brand">
            <img src="/images/logo.png" alt="Videha Overseas" />
          </a>
          <div className="tools">
            <a className="icon" href="/search" aria-label="Search">
              <Search />
            </a>
            <a href="/cart" className="icon bag" aria-label="Cart">
              <ShoppingBag />
              <span id="badge" hidden={!cart.length}>
                {cart.length}
              </span>
            </a>
          </div>
        </div>
      </header>
      <dialog className="menu" ref={menu}>
        <div className="row">
          <h2>Explore</h2>
          <button
            className="icon"
            aria-label="Close"
            onClick={() => menu.current?.close()}
          >
            <X />
          </button>
        </div>
        <div className="menuitems">
          {links(nav.mainNav)}
        </div>
      </dialog>
    </>
  );
}
export function Page({
  title,
  children,
  intro,
}: {
  title: string;
  children: ReactNode;
  intro?: string;
}) {
  return (
    <section className="wrap section first">
      <div className="heading">
        <h1>{title}</h1>
        {intro && <p>{intro}</p>}
      </div>
      {children}
    </section>
  );
}
export function Favourite({ id }: { id: number }) {
  const { products, saved, save } = useStore(),
    active = saved.includes(id);
  return (
    <button
      type="button"
      className="icon fav"
      aria-pressed={active}
      aria-label={(active ? "Unsave " : "Save ") + products[id].name}
      onClick={() =>
        save({ saved: active ? saved.filter((n) => n !== id) : [...saved, id] })
      }
    >
      <Heart />
    </button>
  );
}
