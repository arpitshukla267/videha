"use client";
import { useState, useRef, useEffect, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { ArrowRight, X } from "lucide-react";
import { useStore } from "./Store";
import { ContactFields } from "./ContactFields";
import { Receipt } from "./Receipt";
import {
  type Item,
  type Contact,
  detail,
  photo,
  contactOK,
} from "../lib/trade";

export function QuoteDialog({
  item,
  onClose,
}: {
  item: Item;
  onClose: () => void;
}) {
  const { products, profile, history, save } = useStore();
  const line = detail(products, item),
    dialog = useRef<HTMLDialogElement>(null);
  const [data, setData] = useState<Contact>({
    ...profile,
    intent: "Product quotation",
  });
  const [review, showReview] = useState(false),
    [error, warn] = useState(""),
    [busy, wait] = useState(false);
  useEffect(() => {
    const el = dialog.current!;
    el.showModal();
    return () => el.close();
  }, []);
  useEffect(() => {
    if (dialog.current) dialog.current.scrollTop = 0;
  }, [review]);
  function check(e: FormEvent) {
    e.preventDefault();
    if (!data.name.trim() || !contactOK(data.contact)) {
      warn("Enter a name and a valid email or phone number with 7–15 digits.");
      return;
    }
    warn("");
    showReview(true);
  }
  async function send() {
    if (busy) return;
    wait(true);
    warn("");
    try {
      const r = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scope: "single",
          data,
          items: [item],
          amounts: [line.amount],
        }),
      });
      const lead = await r.json();
      if (!r.ok) throw Error(lead.error || "Could not save the request.");
      save({ history: [lead, ...history].slice(0, 100) });
      location.assign("/confirmation/" + lead.ref);
    } catch (e) {
      warn(e instanceof Error ? e.message : "Could not save the request.");
      wait(false);
    }
  }
  return createPortal(
    <>
      <dialog
        className="singleQuote"
        ref={dialog}
        aria-labelledby="quoteTitle"
        onCancel={(e) => {
          e.preventDefault();
          if (!busy) onClose();
        }}
      >
        <div className="row">
          <h2 id="quoteTitle">
            {review ? "Review your request" : "Request a quote"}
          </h2>
          <button
            type="button"
            className="icon"
            aria-label="Close quote"
            onClick={onClose}
            disabled={busy}
          >
            <X />
          </button>
        </div>
        <div className="oneLine">
          <img src={photo(products[item.id], item.id)} alt={line.name} />
          <div>
            <strong>{line.name}</strong>
            <small>{line.spec}</small>
            <small>{line.packing}</small>
            <span>
              {line.quantity} · {line.amount}
            </span>
          </div>
        </div>
        {review ? (
          <>
            <p>
              {[data.name, data.company, data.contact, data.destination]
                .filter(Boolean)
                .join(" · ")}
            </p>
            <p>{[data.intent, data.notes].filter(Boolean).join(" · ")}</p>
            <div className="actions">
              <button
                type="button"
                className="btn"
                disabled={busy}
                onClick={send}
              >
                {busy ? "Sending…" : "Send request"} <ArrowRight />
              </button>
              <button
                type="button"
                className="under"
                disabled={busy}
                onClick={() => showReview(false)}
              >
                Edit details
              </button>
            </div>
          </>
        ) : (
          <form onSubmit={check}>
            <ContactFields data={data} set={setData} expanded />
            <div className="actions">
              <button className="btn">
                Review request <ArrowRight />
              </button>
              <button type="button" className="under" onClick={onClose}>
                Cancel
              </button>
            </div>
          </form>
        )}
        {error && <p role="alert">{error}</p>}
        <p className="small">
          This request covers only the product shown. Your cart stays unchanged.
        </p>
      </dialog>
      <Receipt data={data} lines={[line]} />
    </>,
    document.body,
  );
}
