"use client";
import { createPortal } from "react-dom";
import { useStore } from "./Store";
import { totals, type Contact, type Lead, type Line } from "../lib/trade";
import company from "../lib/company.json";
export const date = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
export function Receipt({
  lines,
  data,
  lead,
  show = false,
}: {
  lines: Line[];
  data: Contact;
  lead?: Lead;
  show?: boolean;
}) {
  const { ready } = useStore(),
    sum = totals(lines);
  const body = (
    <>
      <div className="printHead">
        <div>
          Videha Overseas
          <br />
          <small>
            {company.mail} · {company.phone}
          </small>
        </div>
        <div>
          {lead?.ref || "Draft estimate"}
          <br />
          {lead && <small>{date(lead.date)}</small>}
        </div>
      </div>
      <h2>Trade enquiry</h2>
      <p>
        {[data.name, data.company, data.contact, data.destination]
          .filter(Boolean)
          .join(" · ")}
      </p>
      {lines.length > 0 && (
        <>
          <table>
            <thead>
              <tr>
                <th>Product and packaging</th>
                <th>Quantity</th>
                <th>Rate</th>
                <th>Estimate</th>
              </tr>
            </thead>
            <tbody>
              {lines.map((l, i) => (
                <tr key={i}>
                  <td>
                    {l.name}
                    <br />
                    <small>
                      {l.spec}
                      <br />
                      {l.packing}
                    </small>
                  </td>
                  <td>{l.quantity}</td>
                  <td>{l.rate}</td>
                  <td>{l.amount}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>
            {sum.label} · {sum.amount} · {sum.weight}
            {sum.pending > 0 ? " · " + sum.pending + " awaiting pricing" : ""}
          </p>
          <small>
            Freight and taxes are separate. Final rates require confirmation.
          </small>
        </>
      )}
      <p>{[data.intent, data.notes].filter(Boolean).join(" · ")}</p>
    </>
  );
  return (
    <>
      {ready &&
        createPortal(
          <section id="printReceipt">{body}</section>,
          document.body,
        )}
      {show && <section className="receipt overflow-x-auto">{body}</section>}
    </>
  );
}
