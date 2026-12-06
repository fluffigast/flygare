import { describe, expect, it } from "vitest";
import { tokenizeText } from "../src/views/page/linkify";
import { pages } from "../src/data/pages";

const linksOf = (text: string, type: string) =>
  tokenizeText(text).filter((t) => t.type === type).map((t) => ("href" in t ? t.href : ""));

describe("tokenizeText", () => {
  it("återskapar originaltexten oförändrad", () => {
    for (const page of pages) {
      for (const line of page.body.split("\n")) {
        expect(tokenizeText(line).map((t) => t.value).join("")).toBe(line);
      }
    }
  });

  it("länkar korta nödnummer som tel: utan mellanslag", () => {
    expect(linksOf("ringa 112 (SOS Alarm)", "tel")).toEqual(["tel:112"]);
    expect(linksOf("1177 Vårdguiden", "tel")).toEqual(["tel:1177"]);
    expect(linksOf("Polisen 114 14.", "tel")).toEqual(["tel:11414"]);
  });

  it("länkar inte årtal, frekvenser, decimaltal eller domäner som telefonnummer", () => {
    for (const text of [
      "antogs 2017-12-12",
      "146.7625 MHz",
      "1120 m",
      "11 200 kr",
      "1,112 km",
      "sedan 1975",
      "upp till FL 95",
    ]) {
      expect(linksOf(text, "tel")).toEqual([]);
    }
  });

  it("länkar www-domäner som https och inte som telefon", () => {
    const tokens = tokenizeText("råd om vård. www.1177.se");
    expect(tokens.filter((t) => t.type === "tel")).toEqual([]);
    expect(linksOf("råd om vård. www.1177.se", "url")).toEqual(["https://www.1177.se"]);
  });

  it("normaliserar längre nummer till tel: utan mellanslag och bindestreck", () => {
    expect(linksOf("Frösötornet: +46 63 19 30 70", "tel")).toEqual(["tel:+4663193070"]);
    expect(linksOf("ring tornet 08-511 886 17 för", "tel")).toEqual(["tel:0851188617"]);
  });

  it("länkar e-post och interna hänvisningar", () => {
    expect(linksOf("kontakta klubben via info@flygare.nu.", "email")).toEqual(["mailto:info@flygare.nu"]);
    expect(linksOf("besök Dokumentarkiv under Övrigt", "internal")).toEqual(["/ovrigt/dokument"]);
  });

  it("varje telefonlänk på säkerhetssidan saknar mellanslag och 112 finns med", () => {
    const sakerhet = pages.find((p) => p.slug === "sakerhet");
    expect(sakerhet).toBeDefined();
    const tels = sakerhet!.body.split("\n").flatMap((line) => linksOf(line, "tel"));
    expect(tels).toContain("tel:112");
    for (const href of tels) expect(href).toMatch(/^tel:\+?\d+$/);
  });
});
