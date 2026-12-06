/**
 * PIB-proxy för XC-planeraren (public/xc-planerare).
 *
 * aro.lfv.se skickar inga CORS-headers, så webbläsaren kan inte hämta
 * bulletinerna själv. Funktionen letar upp senaste filen i LFV:s fillista
 * och lämnar PDF:en vidare som base64 i JSON. Tolkningen sker i klienten
 * med samma pdf.js-väg som när piloten laddar upp en PIB för hand.
 *
 *   ?type=vfr24   ESAA FIR VFR 24hr
 *   ?type=99days  ESAA FIR 99days (default)
 */

const PIB_LIST =
  "https://aro.lfv.se/Links/Link/ShowFileList?type=AIS&path=%5Cpibsweden%5C&torlinkName=NOTAM%20Sweden";
const TIMEOUT_MS = 8000;
const PDF_TIMEOUT_MS = 20000;

const TYPES = {
  vfr24: /href="([^"]*ESAA FIR VFR 24hr[^"]*\.pdf)"/i,
  "99days": /href="([^"]*ESAA FIR 99days[^"]*\.pdf)"/i,
};

async function fetchPibOnce(pattern) {
  const listing = await (
    await fetch(PIB_LIST, {
      headers: { "User-Agent": "Flygare/1.0" },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
  ).text();

  const match = listing.match(pattern);
  if (!match) throw new Error("bulletinen saknas i fillistan");
  // Fillistan styr vart vi hämtar; bara LFV:s egen värd godtas.
  const url = new URL(match[1].replace(/ /g, "%20"), "https://aro.lfv.se/").href;
  if (new URL(url).host !== "aro.lfv.se") throw new Error("bulletinen pekar utanför aro.lfv.se");

  const res = await fetch(url, {
    headers: { "User-Agent": "Flygare/1.0" },
    signal: AbortSignal.timeout(PDF_TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`PIB ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.subarray(0, 5).toString() !== "%PDF-") throw new Error("svaret är inte en PDF");
  return { url, name: decodeURIComponent(url.split("/").pop()), pdf: buf.toString("base64") };
}

module.exports = async function (context, req) {
  const type = (req.query && req.query.type) || "99days";
  const pattern = TYPES[type];
  if (!pattern) {
    context.res = { status: 400, body: { error: "okänd type" } };
    return;
  }

  let pib = null;
  try {
    pib = await fetchPibOnce(pattern);
  } catch {
    await new Promise((r) => setTimeout(r, 1000));
    try {
      pib = await fetchPibOnce(pattern);
    } catch (err) {
      context.res = {
        status: 502,
        headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
        body: { error: `PIB kunde inte hämtas från LFV: ${err.message}` },
      };
      return;
    }
  }

  context.res = {
    status: 200,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "public, max-age=1800, s-maxage=900",
    },
    body: { type, fetchedAt: new Date().toISOString(), ...pib },
  };
};
