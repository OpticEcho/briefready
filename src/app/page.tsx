"use client";
import { useState } from "react";
import { Check, Copy, FileCheck2, Plus, X } from "lucide-react";
import { CATEGORIES, VAGUE, type BriefItem, type BriefOutput } from "../lib/schema";

const SAMPLES = [
  "Build a modern website quickly.",
  "Hi! We need a website for our bakery with a photo gallery and a contact form. Maybe online payments later. Need it before Diwali.",
  "Can you design a logo and some posts for my gym? I will send photos. Need them in 2 weeks.",
];
const TONE = {
  confirmed: "bg-green-100 text-green-800 border-green-300",
  unclear: "bg-amber-100 text-amber-800 border-amber-300",
  missing: "bg-rose-100 text-rose-800 border-rose-300",
};
const ORDER: BriefItem["category"][] = ["deadline", "deliverables", "definition_of_done", "features", "content", "other"];
const BTN = "inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium disabled:opacity-50";
const PRIMARY = `${BTN} bg-indigo-700 text-white hover:bg-indigo-800`;
const SECONDARY = `${BTN} border border-slate-300 bg-white hover:bg-slate-100`;
const FIELD = "w-full rounded border border-slate-200 bg-white px-2 py-1";
const CARD = "rounded-lg border border-slate-200 bg-white p-4";

type Answer = { picked: string[]; other: string };

function Evidence({ text, quote }: { text: string; quote: string | null }) {
  const start = quote ? text.indexOf(quote) : -1;
  const end = start < 0 ? -1 : start + (quote?.length ?? 0);
  const vague = [...text.matchAll(VAGUE)].map((m) => [m.index, m.index + m[0].length]);
  const cuts = [...new Set([0, text.length, start, end, ...vague.flat()])].filter((n) => n >= 0).sort((a, b) => a - b);
  return (
    <p className="whitespace-pre-wrap text-lg leading-8">
      {cuts.slice(0, -1).map((from, i) => {
        const isVague = vague.some(([a, b]) => from >= a && from < b);
        const isQuote = from >= start && from < end;
        return (
          <span key={from} title={isVague ? "Vague term" : undefined}
            className={`${isQuote ? "bg-yellow-200" : ""} ${isVague ? "underline decoration-amber-500 decoration-wavy" : ""}`}>
            {text.slice(from, cuts[i + 1])}
          </span>
        );
      })}
    </p>
  );
}

export default function Page() {
  const [text, setText] = useState("");
  const [source, setSource] = useState("");
  const [brief, setBrief] = useState<(BriefOutput & { mode: string }) | null>(null);
  const [answers, setAnswers] = useState<Record<string, Answer>>({});
  const [active, setActive] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState("");

  async function analyze() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/analyze", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ requestText: text }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setBrief(data);
      setSource(text.trim());
      setAnswers({});
      setActive(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Analysis failed. Try again.");
    } finally {
      setLoading(false);
    }
  }

  const update = (id: string, patch: Partial<BriefItem>) =>
    setBrief((b) => b && { ...b, items: b.items.map((i) => (i.id === id ? { ...i, ...patch } : i)) });
  const setList = (list: string[]) => setBrief((b) => b && { ...b, deliverablesChecklist: list });

  const items = brief?.items ?? [];
  const open = items.filter((i) => i.status !== "confirmed").sort((a, b) => ORDER.indexOf(a.category) - ORDER.indexOf(b.category));
  const optionsFor = (i: BriefItem) => [...new Set([...(i.options ?? []), "Other", "Not sure"])];
  const questionFor = (i: BriefItem) => i.question || `Can you confirm: ${i.label}?`;

  function toggle(id: string, option: string) {
    setAnswers((all) => {
      const a = all[id] ?? { picked: [], other: "" };
      const picked = a.picked.includes(option) ? a.picked.filter((p) => p !== option)
        : option === "Not sure" ? [option] : [...a.picked.filter((p) => p !== "Not sure"), option];
      return { ...all, [id]: { ...a, picked } };
    });
  }

  const questionsText = () =>
    "Hi! A few quick questions before I prepare your quote:\n\n" +
    open.map((i, n) => `${n + 1}. ${questionFor(i)}\n${optionsFor(i).map((o) => `[ ] ${o}`).join("\n")}`).join("\n\n");

  const briefText = () => {
    const confirmed = items.filter((i) => i.status === "confirmed").map((i) => `- ${i.label} (client wrote: "${i.exactQuote}")`);
    const pending = open.map((i) => {
      const a = answers[i.id];
      const noted = a?.picked.map((p) => (p === "Other" && a.other ? a.other : p)).join(", ");
      return `- ${i.label}: To be confirmed${noted ? ` (noted option, not in original request: ${noted})` : ""}`;
    });
    const list = brief?.deliverablesChecklist.filter((d) => d.trim()).map((d) => `[ ] ${d}`) ?? [];
    return ["PROJECT BRIEF (DRAFT)", "", "Confirmed requirements", ...(confirmed.length ? confirmed : ["- None yet"]), "",
      "To be confirmed", ...(pending.length ? pending : ["- None"]), "", "Deliverables checklist (draft)", ...(list.length ? list : ["- To be confirmed"])].join("\n");
  };

  async function copy(name: string, value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(name);
      setTimeout(() => setCopied(""), 1500);
    } catch {
      setError("Copy failed. Allow clipboard access and try again.");
    }
  }
  const copyButton = (name: string, value: () => string, style: string) => (
    <button className={style} onClick={() => copy(name, value())}>
      {copied === name ? <Check size={16} /> : <Copy size={16} />}
      {copied === name ? "Copied!" : name}
    </button>
  );

  return (
    <main className="mx-auto max-w-6xl p-4 sm:p-8">
      <header className="mb-6 border-b border-slate-200 pb-4">
        <h1 className="flex items-center gap-2 text-2xl font-bold text-indigo-800"><FileCheck2 /> BriefReady</h1>
        <p className="mt-1 text-sm text-slate-600">
          No account or database. Review outputs before sending; avoid pasting sensitive secrets. If AI analysis is enabled, text is sent to the AI provider.
        </p>
      </header>
      {error && <p role="alert" className="mb-4 rounded bg-rose-100 p-3 text-rose-800">{error}</p>}

      {!brief ? (
        <section className="mx-auto max-w-2xl space-y-3">
          <label htmlFor="req" className="block font-serif text-3xl">What did the client send you?</label>
          <textarea id="req" rows={9} maxLength={5000} value={text} onChange={(e) => setText(e.target.value)}
            placeholder="Paste the chat or email message here" className={`${FIELD} p-4 text-lg`} />
          <div className="flex flex-wrap justify-between gap-2">
            <div className="flex flex-wrap gap-2">
              {SAMPLES.map((s, i) => (
                <button key={s} className={SECONDARY} onClick={() => setText(s)}>{i ? `Sample ${i + 1}` : "Try sample request"}</button>
              ))}
            </div>
            <button className={PRIMARY} disabled={loading || text.trim().length < 3} onClick={analyze}>
              {loading ? "Analyzing…" : "Analyze Request"}
            </button>
          </div>
        </section>
      ) : (
        <div className="grid items-start gap-6 lg:grid-cols-2">
          <aside className={`${CARD} lg:sticky lg:top-4`}>
            <h2 className="mb-2 font-semibold">Original request</h2>
            <Evidence text={source} quote={items.find((i) => i.id === active)?.exactQuote ?? null} />
            <p className="mt-4 text-sm text-slate-500">Select a brief item to highlight its evidence. Wavy lines mark vague terms.</p>
            <button className={`${SECONDARY} mt-3`} onClick={() => setBrief(null)}>Edit request (discards brief edits)</button>
          </aside>

          <div className="space-y-4">
            <p className="text-sm text-slate-500">{brief.mode === "ai" ? "AI analysis" : "Rule-based analysis (basic keyword matching)"}</p>
            <section className={CARD}>
              <h2 className="text-lg font-semibold">{open.length} {open.length === 1 ? "item" : "items"} to confirm before quoting</h2>
              <ul className="mt-2 space-y-1">
                {open.map((i) => (
                  <li key={i.id}>
                    <a href={`#${i.id}`} onClick={() => setActive(i.id)} className="text-indigo-700 underline">{i.label}</a>
                    <span className="text-sm text-slate-500"> ({i.status})</span>
                  </li>
                ))}
              </ul>
              <div className="mt-3 flex flex-wrap gap-2">
                {copyButton("Copy Client Questions", questionsText, SECONDARY)}
                {copyButton("Copy Final Brief", briefText, PRIMARY)}
              </div>
            </section>

            {[...items].sort((a, b) => CATEGORIES.indexOf(a.category) - CATEGORIES.indexOf(b.category)).map((i) => (
              <article key={i.id} id={i.id} onClick={() => setActive(i.id)} onFocus={() => setActive(i.id)}
                className={`${CARD} space-y-2 ${active === i.id ? "ring-2 ring-indigo-500" : ""}`}>
                <div className="flex gap-2">
                  <input aria-label="Label" className={`${FIELD} font-semibold`} value={i.label} onChange={(e) => update(i.id, { label: e.target.value })} />
                  <select aria-label="Status" value={i.status} className={`rounded-full border px-2 text-sm ${TONE[i.status]}`}
                    onChange={(e) => update(i.id, { status: e.target.value as BriefItem["status"] })}>
                    <option value="confirmed" disabled={!i.exactQuote}>Confirmed</option>
                    <option value="unclear">Unclear</option>
                    <option value="missing">Missing</option>
                  </select>
                </div>
                <textarea aria-label="Reason" rows={2} className={`${FIELD} text-sm`} value={i.reason} onChange={(e) => update(i.id, { reason: e.target.value })} />
                {i.exactQuote && <button className="text-left text-sm italic text-slate-600">“{i.exactQuote}”</button>}
                {i.status !== "confirmed" && (
                  <fieldset>
                    <legend className="text-sm font-medium">To be confirmed: {questionFor(i)}</legend>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {optionsFor(i).map((o) => {
                        const on = answers[i.id]?.picked.includes(o) ?? false;
                        return (
                          <label key={o} className={`cursor-pointer rounded border px-2 py-1 text-sm ${on ? "border-indigo-600 bg-indigo-50" : "border-dashed border-slate-300"}`}>
                            <input type="checkbox" className="mr-1" checked={on} onChange={() => toggle(i.id, o)} />
                            {o}{!on && <span className="text-slate-400"> (unconfirmed)</span>}
                          </label>
                        );
                      })}
                    </div>
                    {answers[i.id]?.picked.includes("Other") && (
                      <input aria-label="Other answer" placeholder="Type the other answer" className={`${FIELD} mt-2 text-sm`} value={answers[i.id].other}
                        onChange={(e) => setAnswers((all) => ({ ...all, [i.id]: { ...all[i.id], other: e.target.value } }))} />
                    )}
                  </fieldset>
                )}
              </article>
            ))}

            <section className={`${CARD} space-y-2`}>
              <h2 className="font-semibold">Deliverables checklist</h2>
              {brief.deliverablesChecklist.length === 0 && <p className="text-sm text-slate-500">To be confirmed. Add deliverables as you agree on them.</p>}
              {brief.deliverablesChecklist.map((d, n) => (
                <div key={n} className="flex gap-2">
                  <input aria-label={`Deliverable ${n + 1}`} className={FIELD} value={d}
                    onChange={(e) => setList(brief.deliverablesChecklist.map((x, k) => (k === n ? e.target.value : x)))} />
                  <button aria-label="Remove deliverable" onClick={() => setList(brief.deliverablesChecklist.filter((_, k) => k !== n))}><X size={18} /></button>
                </div>
              ))}
              <button className={SECONDARY} onClick={() => setList([...brief.deliverablesChecklist, ""])}><Plus size={16} /> Add deliverable</button>
            </section>
          </div>
        </div>
      )}
    </main>
  );
}
