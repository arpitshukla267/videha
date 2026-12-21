"use client";
import { Page, useStore } from "./Store";
import { Cart, Account } from "./Enquiry";
import { BuildBox } from "./Catalogue";
export function Personal({ route, part }: { route: string; part: string }) {
  const { ready } = useStore();
  if (!ready)
    return (
      <Page
        title={
          route === "cart"
            ? "Your cart"
            : route === "build-a-box"
              ? "Edit your box"
              : route === "contact"
                ? "Contact us"
                : "Your enquiry"
        }
      >
        <p>Loading…</p>
      </Page>
    );
  if (route === "build-a-box") return <BuildBox line={Number(part.slice(5))} />;
  if (route === "contact") return <Cart contact={part} />;
  if (["cart", "quote", "checkout"].includes(route))
    return <Cart quote={route !== "cart"} />;
  return <Account route={route} refId={part} />;
}
