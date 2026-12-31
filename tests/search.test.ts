import assert from "node:assert/strict";
import { test } from "node:test";
import { ageAt, formatDate, isValidPartialDate } from "../lib/dates.ts";
import { parseQuery, rank, searchPeople, suggestPeople, toSearchParams } from "../lib/search.ts";
import type { Person } from "../lib/types.ts";

const person = (id: string, name: string, x: Partial<Person> = {}): Person => ({
  id, slug: id, name, aliases: [], born: "1900", birthplace: "", role: "", professions: [], countries: [], summary: "", biography: [], timeline: [],
  positions: [], works: [], honours: [], sources: [], portrait: null, focal: "", updated: "2026-01-01", ...x,
});
const people = [
  person("4", "Someone Else", { summary: "Worked with Asha" }),
  person("3", "Ashalata Rao", { countries: ["IN"], professions: ["actor"] }),
  person("2", "Rita Sen", { aliases: ["Asha"], countries: ["IN"], professions: ["actor", "writer"], died: "1980" }),
  person("1", "Asha", { countries: ["GB"], professions: ["writer"] }),
];
const ids = (raw: Record<string, string>) => searchPeople(people, parseQuery(raw)).items.map((p) => p.id);

test("ranks exact name, exact alias, prefix, then text", () => assert.deepEqual(ids({ q: "asha" }), ["1", "2", "3", "4"]));
test("OR within a filter, AND across filters", () => {
  assert.deepEqual(ids({ profession: "actor,writer", country: "IN" }).sort(), ["2", "3"]);
  assert.deepEqual(ids({ profession: "writer", country: "IN", status: "living" }), []);
});
test("a shared URL returns the same query", () => {
  const q = parseQuery({ q: "asha", country: "IN,GB", profession: "actor", sort: "name", page: "2" });
  assert.deepEqual(parseQuery(Object.fromEntries(new URLSearchParams(toSearchParams(q)))), q);
});
test("ignores accents and case but keeps other scripts intact", () => {
  assert.equal(rank(person("x", "Wangarĩ Maathai"), "WANGARI"), 2);
  assert.equal(rank(person("x", "A", { localName: { text: "रवीन्द्र", lang: "hi" } }), "रवीन्द्र"), 1);
});
test("suggestions need two characters and stop at eight", () => {
  assert.equal(suggestPeople(people, "a").length, 0);
  assert.equal(suggestPeople(Array.from({ length: 12 }, (_, i) => person(`p${i}`, `Asha ${i}`)), "as").length, 8);
});
test("dates keep their precision", () => {
  assert.equal(formatDate("1914-02"), "February 1914");
  assert.equal(isValidPartialDate("1990-02-30"), false);
  assert.equal(ageAt("1914", "2000-01-01"), null);
  assert.equal(ageAt("1867-11-07", "1934-07-04"), 66);
});
test("a misspelled name still finds the person, and only when nothing else matches", () => {
  const list = [person("k", "Virat Kohli"), person("m", "Nelson Mandela", { aliases: ["Madiba"] })];
  for (const q of ["virat koli", "Virat Kohly", "kohli virat", "koli"]) assert.equal(searchPeople(list, parseQuery({ q })).best?.person.id, "k", q);
  assert.equal(searchPeople(list, parseQuery({ q: "virat koli" })).best?.corrected, true);
  assert.equal(searchPeople(list, parseQuery({ q: "virat kohli" })).best?.corrected, false);
  assert.equal(searchPeople(list, parseQuery({ q: "zzzz" })).total, 0);
});
