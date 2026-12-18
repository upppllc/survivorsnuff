import assert from "node:assert/strict"
import test from "node:test"
import currentSeason from "./data/season-51.js"
import { applyAiredResults, getAiredFinale } from "./server/season-aired-results.js"
import { publicSeasonData } from "./season-public-data.js"

const reviewedResults = [
  { name: "Aaliyah Puglia", result_order: 21, departure_reason: "voted_out", is_on_jury: false },
  { name: "Ana Sani", result_order: 20, departure_reason: "voted_out", is_on_jury: false },
  { name: "Rob Antonson", result_order: 19, departure_reason: "quit", is_on_jury: false },
  { name: "Patt Cannaday", result_order: 18, departure_reason: "voted_out", is_on_jury: false },
  { name: "Jenna Doore", result_order: 17, departure_reason: "voted_out", is_on_jury: false },
  { name: "Alexis Levine", result_order: 16, departure_reason: "voted_out", is_on_jury: false },
  { name: "Linnea Capobianco", result_order: 15, departure_reason: "voted_out", is_on_jury: false },
  { name: "Ori Jean-Charles", result_order: 14, departure_reason: "voted_out", is_on_jury: false },
  { name: "Brady Booker", result_order: 13, departure_reason: "voted_out", is_on_jury: false },
  { name: "Kristin Flickinger", result_order: 11, departure_reason: "pair_vote_out", is_on_jury: true },
  { name: "Danny “Kilby” Kilby", result_order: 11, departure_reason: "pair_vote_out", is_on_jury: true },
  { name: "Lewis Kelly", result_order: 10, departure_reason: "coin_flip", is_on_jury: true },
  { name: "Maggie Nestor", result_order: 9, departure_reason: "voted_out", is_on_jury: true },
  { name: "Carter Krull", result_order: 8, departure_reason: "voted_out", is_on_jury: true },
  { name: "Cristian Chavez", result_order: 7, departure_reason: "voted_out", is_on_jury: true },
  { name: "An “Thien An” Nguyen", result_order: 6, departure_reason: "voted_out", is_on_jury: true },
  { name: "Mike Pinsky", result_order: 5, departure_reason: "voted_out", is_on_jury: true },
  { name: "Angelica “Jelly” Loblack", result_order: 4, departure_reason: "fire_making", is_on_jury: true },
  { name: "Devin Way", result_order: 2, departure_reason: null, is_on_jury: false },
  { name: "Eric Macksoud", result_order: 2, departure_reason: null, is_on_jury: false },
  { name: "Sharonda Cox", result_order: 1, departure_reason: null, is_on_jury: false },
]

test("reviewed placements survive a backend outage without changing preseason data", () => {
  const original = structuredClone(currentSeason)
  const castaways = applyAiredResults(51, currentSeason.castaways)
  for (const expected of reviewedResults) {
    const person = castaways.find((person) => person.name === expected.name)
    assert.equal(person.result_order, expected.result_order)
    assert.equal(person.departure_reason, expected.departure_reason)
    assert.equal(person.is_on_jury, expected.is_on_jury)
  }
  assert.equal(castaways.filter((person) => person.result_order != null).length, 21)
  assert.equal(castaways.filter((person) => person.departure_reason != null).length, 18)
  assert.deepEqual(castaways.map((person) => person.name), original.castaways.map((person) => person.name))
  assert.deepEqual(currentSeason, original)
  assert.ok(currentSeason.castaways.every((person) => person.result_order == null && person.departure_reason == null))
})

test("the final vote includes exactly the nine jurors and preserves the tie for second", () => {
  const { winner, finalists, jury_votes } = getAiredFinale("51")
  assert.equal(winner, "Sharonda Cox")
  assert.deepEqual(finalists, ["Sharonda Cox", "Devin Way", "Eric Macksoud"])
  const jurors = reviewedResults.filter((person) => person.is_on_jury).map((person) => person.name)
  assert.equal(jury_votes.length, 9)
  assert.deepEqual(jury_votes, jurors.map((voter) => ({ voter, target: winner })))
  assert.deepEqual(getAiredFinale(50), {})
  assert.deepEqual(getAiredFinale(52), {})
})

test("reviewed placements override immutable remote records while preserving every unrelated value", () => {
  const castaways = Object.freeze([
    Object.freeze({ id: "remote-other", name: "Synthetic Player", season_number: 51, result_order: 10, departure_reason: "medical_evacuation", extra: "retained" }),
    ...reviewedResults.map((person, index) => Object.freeze({
      id: `remote-${index}`, name: person.name, season_number: 51,
      result_order: 1, departure_reason: "medical_evacuation", is_on_jury: true, image_storage_id: `photo-${index}`,
    })),
  ])
  const result = applyAiredResults("51", castaways)
  assert.notEqual(result, castaways)
  assert.equal(result[0], castaways[0])
  assert.deepEqual(result, [castaways[0], ...reviewedResults.map((expected, index) => ({ ...castaways[index + 1], ...expected }))])
  assert.ok(castaways.slice(1).every((person) => person.result_order === 1 && person.departure_reason === "medical_evacuation"))
})

test("reviewed results never cross seasons, guess identities, or apply to ambiguous names", () => {
  const castaways = reviewedResults.flatMap(({ name }, index) => [
    { id: `other-season-${index}`, name, season_number: 50, result_order: null },
    { id: `similar-${index}`, name: `${name} Jr.`, season_number: 51, result_order: null },
    { id: `missing-season-${index}`, name, result_order: null },
  ])
  assert.deepEqual(applyAiredResults(51, castaways), castaways)
  assert.deepEqual(applyAiredResults(50, castaways), castaways)
  assert.deepEqual(applyAiredResults(52, currentSeason.castaways), currentSeason.castaways)
  const duplicate = reviewedResults.flatMap(({ name }, index) => [1, 2].map((copy) => ({
    id: `${index}-${copy}`, name, season_number: 51, result_order: null,
  })))
  assert.deepEqual(applyAiredResults(51, duplicate), duplicate)
  assert.deepEqual(applyAiredResults(51), [])
})

test("default serialized season data is identical before and after adding aired results", () => {
  const withResults = {
    ...currentSeason,
    season: { ...currentSeason.season, ...getAiredFinale(51) },
    castaways: applyAiredResults(51, currentSeason.castaways),
  }
  const publicData = publicSeasonData(withResults)
  assert.deepEqual(publicData, publicSeasonData(currentSeason))
  const serialized = JSON.stringify(publicData)
  assert.ok(!serialized.includes("result_order"))
  assert.ok(!serialized.includes("departure_reason"))
  assert.ok(!serialized.includes("voted_out"))
  assert.ok(!serialized.includes("pair_vote_out"))
  assert.ok(!serialized.includes("coin_flip"))
  assert.ok(!serialized.includes("fire_making"))
  assert.ok(!serialized.includes('"quit"'))
  assert.ok(!serialized.includes("tvline.com"))
  assert.equal(publicData.castaways.length, 21)
  assert.ok(publicData.castaways.every((person) => !("is_on_jury" in person)))
})
