// Aired outcomes belong in this server-only module, never the public preseason
// data or prediction-code registry. Default routes still use publicSeasonData.
// S51 E1 aired September 23, 2026. Aaliyah was the first elimination from 21:
// https://www.tvline.com/2267004/survivor-51-premiere-recap-coin-flip-return-aaliyah-voted-out/
// https://www.cbs.com/shows/survivor/
// Departure order and Rob's quit updated from the owner's October 7, 2026 report.
// Jenna's E4 vote-out (October 14, 2026) confirmed October 16 from the owner's
// report and her exit interview: https://parade.com/tv/jenna-doore-survivor-51-eliminated-interview
// Alexis, then Linnea, were voted out per the owner's October 21, 2026 report.
// Ori was voted out per the owner's October 29, 2026 report.
// Brady's E7 vote-out (November 4, 2026) confirmed by the owner's November 5
// report and https://www.tvline.com/2307100/survivor-51-recap-episode-7-brady-voted-out-merge/
// result_order is finishing place: first out of 21 is #21, ninth out is #13.
const airedResults = {
  51: [
    { name: "Aaliyah Puglia", result_order: 21, departure_reason: "voted_out" },
    { name: "Ana Sani", result_order: 20, departure_reason: "voted_out" },
    { name: "Rob Antonson", result_order: 19, departure_reason: "quit" },
    { name: "Patt Cannaday", result_order: 18, departure_reason: "voted_out" },
    { name: "Jenna Doore", result_order: 17, departure_reason: "voted_out" },
    { name: "Alexis Levine", result_order: 16, departure_reason: "voted_out" },
    { name: "Linnea Capobianco", result_order: 15, departure_reason: "voted_out" },
    { name: "Ori Jean-Charles", result_order: 14, departure_reason: "voted_out" },
    { name: "Brady Booker", result_order: 13, departure_reason: "voted_out" },
  ],
}

const airedEpisodes = {
  51: [
    // https://www.paramountplus.com/sneak-peak/survivor-season-51-episode-8-recap/
    // https://www.truedorktimes.com/s51/damnbueno/e8.htm
    {
      episode_number: 8,
      title: "Load the Ark, Two by Two",
      air_time: { year: 2026, month: 11, day_of_month: 11, hour: 20, minute: 0, timezone: "America/New_York", granularity: "minute" },
      synopsis: "During the Double Duos twist, Devin Way cast the only vote that counted, sending Kristin Flickinger and Danny “Kilby” Kilby out together. Jeff Probst snuffed Kristin’s torch first, then Kilby’s.",
      // The pair occupies places 11 and 12. Record a shared finish in torch-snuff order.
      departures: [
        { name: "Kristin Flickinger", result_order: 11, departure_reason: "pair_vote_out", is_on_jury: true },
        { name: "Danny “Kilby” Kilby", result_order: 11, departure_reason: "pair_vote_out", is_on_jury: true },
      ],
    },
    // https://syndication.cbs.com/shows/video/ALVE01M2GCDEWMEXARTHPXN8BZCX0Y/
    // https://ew.com/jeff-probst-explains-million-dollar-survivor-coin-flip-12262567
    {
      episode_number: 9,
      title: "Wilder Than a Cat in a Bathtub",
      air_time: { year: 2026, month: 11, day_of_month: 18, hour: 20, minute: 0, timezone: "America/New_York", granularity: "minute" },
      synopsis: "Lewis Kelly called fire in the Million-Dollar Coin Flip at Tribal Council. The coin landed on water, eliminating him immediately before a vote took place. A correct call would have kept him safe that night, earned him an immunity idol, and doubled the winner’s prize to $2 million. The prize stayed at $1 million.",
      departures: [
        { name: "Lewis Kelly", result_order: 10, departure_reason: "coin_flip", is_on_jury: true },
      ],
      votes: [],
      vote_tally: [],
    },
    // https://www.paramountplus.com/shows/video/ALVE01M2GCDXPNEY2RP6SGVXTACBS6/
    {
      episode_number: 10,
      title: "Sorting Hogs",
      air_time: { year: 2026, month: 11, day_of_month: 25, hour: 20, minute: 0, timezone: "America/New_York", granularity: "minute" },
      synopsis: "Maggie Nestor was voted out at the first Tribal Council. Carter Krull was voted out at the second. Both joined the jury.",
      departures: [
        { name: "Maggie Nestor", result_order: 9, departure_reason: "voted_out", is_on_jury: true },
        { name: "Carter Krull", result_order: 8, departure_reason: "voted_out", is_on_jury: true },
      ],
    },
  ],
}

/** List reviewed episode details for the full season payload. */
export function getAiredEpisodes(seasonNumber) {
  const number = Number(seasonNumber)
  return (airedEpisodes[number] ?? []).map(({ departures, ...episode }) => ({
    ...episode,
    season_number: number,
    eliminated_players: departures.map((person) => person.name),
    joined_jury: departures.filter((person) => person.is_on_jury).map((person) => person.name),
  }))
}

/** Apply only reviewed aired facts, including when the backend is unavailable. */
export function applyAiredResults(seasonNumber, castaways = []) {
  const number = Number(seasonNumber)
  const results = [
    ...(airedResults[number] ?? []),
    ...(airedEpisodes[number] ?? []).flatMap((episode) => episode.departures),
  ]
  const outcomes = new Map()
  for (const { name, ...outcome } of results) {
    // Skip ambiguous identities instead of applying a placement to two people.
    const matches = castaways.filter((person) => person.name === name && Number(person.season_number) === number)
    if (matches.length === 1) outcomes.set(matches[0], outcome)
  }
  return castaways.map((person) => outcomes.has(person)
    ? { ...person, ...outcomes.get(person) }
    : person)
}
