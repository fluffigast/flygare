import { afterEach, describe, expect, it, vi } from "vitest";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const pib = require("../api/pib/index.js");

/**
 * Fillistan på aro.lfv.se länkar varje bulletin flera gånger, med mellanslag
 * i filnamnet och tidsstämpel sist. Fixturen följer den formen.
 */
const LISTING = [
  "ESAA FIR 99days",
  "ESAA FIR HKP 24hr",
  "ESAA FIR VFR 24hr",
]
  .map((name, i) => `<a href="https://aro.lfv.se/FileList/pibsweden//${name}_2026120618000${i}.pdf">${name}</a>`)
  .join("\n");

const PDF = Buffer.from("%PDF-1.4\nfixture");

type Res = { status: number; headers?: Record<string, string>; body: Record<string, string> };

const run = async (query: Record<string, string>) => {
  const context: { res?: Res } = {};
  await pib(context, { query });
  return context.res as Res;
};

const lfv = (pdfBody: Buffer) =>
  vi.fn(async (url: string) =>
    url.includes("ShowFileList")
      ? new Response(LISTING)
      : new Response(new Uint8Array(pdfBody), { headers: { "Content-Type": "application/pdf" } })
  );

afterEach(() => vi.unstubAllGlobals());

describe("api/pib", () => {
  it("väljer bulletinen som motsvarar type", async () => {
    const fetch = lfv(PDF);
    vi.stubGlobal("fetch", fetch);

    const vfr = await run({ type: "vfr24" });
    expect(vfr.status).toBe(200);
    expect(vfr.body.name).toMatch(/^ESAA FIR VFR 24hr_\d+\.pdf$/);
    expect(fetch.mock.calls[1][0]).toContain("ESAA%20FIR%20VFR%2024hr");

    const d99 = await run({});
    expect(d99.body.type).toBe("99days");
    expect(d99.body.name).toMatch(/^ESAA FIR 99days_\d+\.pdf$/);
  });

  it("skickar PDF:en oförändrad som base64", async () => {
    vi.stubGlobal("fetch", lfv(PDF));
    const res = await run({ type: "99days" });
    expect(Buffer.from(res.body.pdf, "base64").equals(PDF)).toBe(true);
    expect(res.headers?.["Cache-Control"]).toMatch(/max-age=\d+/);
  });

  it("avvisar okänd type utan att anropa LFV", async () => {
    const fetch = lfv(PDF);
    vi.stubGlobal("fetch", fetch);
    const res = await run({ type: "ifr24" });
    expect(res.status).toBe(400);
    expect(fetch).not.toHaveBeenCalled();
  });

  it("hämtar inte från andra värdar än aro.lfv.se", async () => {
    const fetch = vi.fn(async (url: string) =>
      url.includes("ShowFileList")
        ? new Response('<a href="https://example.com/ESAA FIR VFR 24hr_20261206180000.pdf">x</a>')
        : new Response(new Uint8Array(PDF))
    );
    vi.stubGlobal("fetch", fetch);
    const res = await run({ type: "vfr24" });
    expect(res.status).toBe(502);
    expect(fetch.mock.calls.some(([url]) => String(url).includes("example.com"))).toBe(false);
  });

  it("svarar 502 och cachar inte när LFV inte lämnar en PDF", async () => {
    // LFV svarar med en HTML-sida när filen flyttats; den får inte nå klienten som PDF.
    vi.stubGlobal("fetch", lfv(Buffer.from("<html>Object moved</html>")));
    const res = await run({ type: "vfr24" });
    expect(res.status).toBe(502);
    expect(res.body.error).toBeTruthy();
    expect(res.headers?.["Cache-Control"]).toBe("no-store");
  });
});
