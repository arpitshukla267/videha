"use client";
import type { Contact } from "../lib/trade";
import { Plus } from "lucide-react";
const labels = [
  "Bulk supply",
  "Product quotation",
  "Sample request",
  "Gifting",
  "Private label",
  "Request a call",
  "Other",
];

export function ContactFields({
  data,
  set,
  extra = false,
  expanded = false,
}: {
  data: Contact;
  set: (d: Contact) => void;
  extra?: boolean;
  expanded?: boolean;
}) {
  const field = (k: keyof Contact, label: string, required = false) => (
    <label>
      {label}
      <input
        type="text"
        name={k}
        required={required}
        maxLength={k === "name" ? 120 : 160}
        value={data[k] || ""}
        autoComplete={k === "name" ? "name" : "off"}
        placeholder={
          k === "contact" ? "Email or phone with country code" : undefined
        }
        onChange={(e) => set({ ...data, [k]: e.target.value })}
      />
    </label>
  );
  return (
    <>
      <div className="formgrid">
        {field("name", "Full name", true)}
        {field("contact", "Email or phone", true)}
      </div>
      <details
        className="optional"
        open={
          expanded ||
          extra ||
          !!data.destination ||
          !!data.notes ||
          !!data.company
        }
      >
        <summary>
          Delivery and other details {extra ? "" : "(optional)"} <Plus />
        </summary>
        <div className="formgrid">
          {field("company", "Company")}
          {field("destination", "Delivery city or port")}
          <label className="full">
            Enquiry type
            <select
              name="intent"
              value={data.intent || labels[0]}
              onChange={(e) => set({ ...data, intent: e.target.value })}
            >
              {labels.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
          <label className="full">
            {extra ? "Your request" : "Notes"}
            <textarea
              name="notes"
              maxLength={2000}
              required={extra}
              value={data.notes || ""}
              onChange={(e) => set({ ...data, notes: e.target.value })}
            />
          </label>
        </div>
      </details>
    </>
  );
}
