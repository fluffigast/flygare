export type TextToken =
  | { type: "text"; value: string }
  | { type: "tel"; value: string; href: string }
  | { type: "url"; value: string; href: string }
  | { type: "email"; value: string; href: string }
  | { type: "internal"; value: string; href: string };

// Hänvisningar i löptext (pages.ts / CMS-sidor) till sidor som finns som rutter.
const INTERNAL_REFERENCES: Record<string, string> = {
  "Dokumentarkiv": "/ovrigt/dokument",
  "Startplatser": "/flyga-i-are/startplatser",
  "Klubbuss & räddningsbåt": "/flyga-i-are/klubbuss",
  "Cross country flygning": "/flyga-i-are/xc",
  "Tävlingar-översikten": "/tavlingar",
};

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Korta svenska nummer (112, 1177, 114 14, 113 13) räknas bara som telefonnummer när de
// står fritt: inte del av ett längre tal, en domän (www.1177.se), ett decimaltal eller en enhet.
const SHORT_NUMBER = String.raw`(?<![\w.,/-])(?:112|1177|114 ?14|113 ?13)(?![\w/-]|[.,]\w)`;
const INTL_NUMBER = String.raw`\+\d{2}(?: ?\d){7,11}`;
const LOCAL_NUMBER = String.raw`(?<![\d-])0\d{1,3}-\d{2,3}(?: \d{2,3}){1,3}(?!\d)`;
const URL = String.raw`(?:https?:\/\/|www\.)[^\s)]*[^\s).,]`;
const EMAIL = String.raw`[\w.+-]+@[\w-]+(?:\.[\w-]+)*\.[a-z]{2,}`;
const INTERNAL = Object.keys(INTERNAL_REFERENCES).map(escapeRe).join("|");

const TOKEN_RE = new RegExp(
  `(${URL})|(${EMAIL})|(${INTL_NUMBER}|${LOCAL_NUMBER}|${SHORT_NUMBER})|(?<![\\wåäöÅÄÖ])(${INTERNAL})(?![\\wåäöÅÄÖ])`,
  "g",
);

export const tokenizeText = (text: string): TextToken[] => {
  const tokens: TextToken[] = [];
  let last = 0;
  for (const match of text.matchAll(TOKEN_RE)) {
    const index = match.index ?? 0;
    if (index > last) tokens.push({ type: "text", value: text.slice(last, index) });
    const [value, url, email, phone, internal] = match;
    if (url) tokens.push({ type: "url", value, href: url.startsWith("www.") ? `https://${url}` : url });
    else if (email) tokens.push({ type: "email", value, href: `mailto:${email}` });
    else if (phone) tokens.push({ type: "tel", value, href: `tel:${phone.replace(/[\s-]/g, "")}` });
    else if (internal) tokens.push({ type: "internal", value, href: INTERNAL_REFERENCES[internal] });
    last = index + value.length;
  }
  if (last < text.length) tokens.push({ type: "text", value: text.slice(last) });
  return tokens;
};
