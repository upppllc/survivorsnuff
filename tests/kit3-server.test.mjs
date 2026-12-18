import assert from "node:assert/strict"
import { readFile } from "node:fs/promises"
import vm from "node:vm"
import test from "node:test"
import currentSeason from "../src/lib/data/season-51.js"
import { applyAiredResults, getAiredEpisodes, getAiredFinale } from "../src/lib/server/season-aired-results.js"
import { publicSeasonData, publicSeasonDate } from "../src/lib/season-public-data.js"
const root = new URL("../", import.meta.url)
const fail = (status, message) => { throw Object.assign(new Error(message), { status }) }
const strip = (source) => source.replace(/^import .*$/gm, "").replace(/export /g, "")

test("all dynamic private table IDs are declared, with absent values preserved", async () => {
  const source = strip(await readFile(new URL("src/env.js", root), "utf8"))
  const context = vm.createContext({ defineEnvVars: (variables) => variables })
  const variables = vm.runInContext(source + "\nvariables", context)
  for (const name of ["CONTIBASE_ACCESS_TOKEN", "CONTIBASE_SEASONS_TABLE_ID", "CONTIBASE_EPISODES_TABLE_ID", "CONTIBASE_CASTAWAYS_TABLE_ID"]) {
    assert.equal(variables[name].schema(undefined), undefined)
    assert.equal(variables[name].schema("fixture-value"), "fixture-value")
    assert.equal(variables[name].public, undefined)
  }
})

test("private table lookup uses each explicit ID and no-network fallback for absent credentials", async () => {
  const source = strip(await readFile(new URL("src/lib/server/seasons.js", root), "utf8"))
  const fixture = { CONTIBASE_ACCESS_TOKEN: "synthetic", CONTIBASE_SEASONS_TABLE_ID: "seasons-fixture", CONTIBASE_EPISODES_TABLE_ID: "episodes-fixture", CONTIBASE_CASTAWAYS_TABLE_ID: "castaways-fixture", AbortSignal, URLSearchParams, error: fail }
  const context = vm.createContext(fixture)
  const readTable = vm.runInContext(source + "\nreadTable", context)
  const requests = []
  const fetch = async (url, options) => { requests.push({ url, options }); return Response.json({ rows: [{ id: "safe" }] }) }
  for (const table of ["seasons", "episodes", "castaways"]) {
    const rows = await readTable(fetch, table, { field: "season_number", value: 51 })
    assert.equal(rows[0].id, "safe")
    const request = requests.at(-1)
    assert.ok(new URL(request.url).pathname.endsWith(`/${table}-fixture`))
    assert.equal(request.options.headers.authorization, "Bearer synthetic")
    assert.equal(JSON.parse(new URL(request.url).searchParams.get("filters")).value, 51)
  }
  assert.equal(await readTable(fetch, "not-a-table"), null)
  context.CONTIBASE_ACCESS_TOKEN = undefined
  assert.equal(await readTable(fetch, "seasons"), null)
  assert.equal(requests.length, 3)
})

test("explicit spoiler POST retains private caching and default episode load remains safe", async () => {
  const server = strip(await readFile(new URL("src/routes/seasons/[season_number]/[episode_number]/+server.js", root), "utf8"))
  const received = []
  const POST = vm.runInNewContext(server + "\nPOST", { Response, loadEpisode: async (...args) => { received.push(args); return { outcome: "synthetic secret" } } })
  const response = await POST({ fetch: () => {}, params: { season_number: "51", episode_number: "2" } })
  assert.equal(response.headers.get("cache-control"), "private, no-store")
  assert.equal(response.headers.get("x-robots-tag"), "noindex, nofollow")
  assert.equal(received[0][2], true)
  assert.equal((await response.json()).outcome, "synthetic secret")
  const episodeSource = strip(await readFile(new URL("src/routes/seasons/[season_number]/[episode_number]/episode-data.js", root), "utf8"))
  let requests = 0
  const loadEpisode = vm.runInNewContext(episodeSource + "\nloadEpisode", {
    CONTIBASE_ACCESS_TOKEN: "synthetic", error: fail,
    getSeason: async () => ({
      season: { season_number: 51, winner: "synthetic secret" },
      castaways: [{ name: "synthetic secret", result_order: 19, departure_reason: "quit" }],
      episodes: [{
        season_number: 51, episode_number: 2, title: "synthetic secret", post_id: "synthetic secret", air_time: "2026-09-30",
        eliminated_players: ["synthetic secret"], departure_reason: "quit",
        departures: [{ name: "synthetic secret", departure_reason: "quit" }],
      }],
    }),
    publicSeasonDate: (date) => date,
  })
  const data = await loadEpisode(() => { requests++; throw new Error("unexpected fetch") }, { season_number: "51", episode_number: "2" })
  assert.equal(requests, 0)
  assert.ok(!JSON.stringify(data).includes("synthetic secret"))
  assert.ok(!JSON.stringify(data).includes('"quit"'))
  assert.deepEqual(JSON.parse(JSON.stringify(data)), {
    season: { season_number: 51 },
    episode: { season_number: 51, episode_number: 2, air_time: "2026-09-30" },
  })
})

test("reviewed episode outcomes survive backend outages and require spoiler opt-in on direct navigation", async () => {
  const [seasonSource, episodeSource] = await Promise.all([
    readFile(new URL("src/lib/server/seasons.js", root), "utf8"),
    readFile(new URL("src/routes/seasons/[season_number]/[episode_number]/episode-data.js", root), "utf8"),
  ])
  const getSeason = vm.runInNewContext(strip(seasonSource) + "\ngetSeason", {
    currentSeason, applyAiredResults, getAiredEpisodes, getAiredFinale, AbortSignal, URLSearchParams, error: fail,
    CONTIBASE_ACCESS_TOKEN: "synthetic", CONTIBASE_SEASONS_TABLE_ID: "test-seasons",
    CONTIBASE_EPISODES_TABLE_ID: "test-episodes", CONTIBASE_CASTAWAYS_TABLE_ID: "test-castaways",
  })
  const loadEpisode = vm.runInNewContext(strip(episodeSource) + "\nloadEpisode", {
    getSeason, publicSeasonDate, error: fail,
  })
  const unavailable = async () => Response.error()
  const fullSeason = await getSeason(unavailable, 51)
  const publicSeason = publicSeasonData(fullSeason)
  assert.deepEqual(Array.from(publicSeason.episodes, (episode) => episode.episode_number), Array.from({ length: 13 }, (_, i) => i + 1))
  assert.deepEqual(publicSeason.season, publicSeasonData(currentSeason).season)
  assert.equal(fullSeason.season.winner, "Sharonda Cox")
  assert.equal(fullSeason.season.jury_votes.length, 9)
  assert.deepEqual(fullSeason.season.last_air_time, fullSeason.episodes.at(-1).air_time)

  const departuresByEpisode = [
    [1, ["Aaliyah Puglia"]],
    [2, ["Ana Sani"]],
    [3, ["Rob Antonson", "Patt Cannaday"]],
    [4, ["Jenna Doore"]],
    [5, ["Alexis Levine", "Linnea Capobianco"]],
    [6, ["Ori Jean-Charles"]],
    [7, ["Brady Booker"]],
    [8, ["Kristin Flickinger", "Danny “Kilby” Kilby"]],
    [9, ["Lewis Kelly"]],
    [10, ["Maggie Nestor", "Carter Krull"]],
    [11, ["Cristian Chavez"]],
    [12, ["An “Thien An” Nguyen"]],
    [13, ["Mike Pinsky", "Angelica “Jelly” Loblack"]],
  ]
  for (const [episode_number, departures] of departuresByEpisode) {
    const params = { season_number: 51, episode_number }
    const { episode } = await loadEpisode(unavailable, params)
    assert.deepEqual(JSON.parse(JSON.stringify(episode)), publicSeason.episodes.find((row) => row.episode_number === episode_number))
    assert.deepEqual(Object.keys(episode).sort(), ["air_time", "episode_number", "season_number"])
    const revealed = (await loadEpisode(unavailable, params, true)).episode
    assert.deepEqual(revealed.eliminated_players, departures)
    assert.deepEqual(revealed.joined_jury, episode_number < 8 ? [] : departures)
  }

  const remote = async (url) => {
    const path = new URL(url).pathname
    if (path.endsWith("/test-seasons")) return Response.json({ rows: [
      { season_number: 51, winner: "stale winner", finalists: [], jury_votes: [] },
    ] })
    return Response.json({ rows: path.endsWith("/test-episodes") ? [
      { episode_number: 9, id: "synthetic-9", synopsis: "stale outcome", votes: [{ target: "synthetic vote" }], vote_tally: [{ votes: 1 }] },
    ] : [] })
  }
  const merged = await getSeason(remote, 51)
  assert.deepEqual(merged.season, fullSeason.season)
  const { episode } = await loadEpisode(remote, { season_number: 51, episode_number: 9 }, true)
  assert.equal(episode.id, "synthetic-9")
  assert.match(episode.synopsis, /called fire.*water.*\$2 million.*\$1 million/)
  assert.deepEqual(episode.votes, [])
  assert.deepEqual(episode.vote_tally, [])
})
