// Aired outcomes belong in this server-only module, never the public preseason
// data or prediction-code registry. Default routes still use publicSeasonData.
// Episode titles and dates: https://www.cbs.com/shows/survivor/episodes/51/
// Recaps: https://www.paramountplus.com/sneak-peak/survivor-season-51-everything-to-know/
function season51AirTime(month, day_of_month) {
  return { year: 2026, month, day_of_month, hour: 20, minute: 0, timezone: "America/New_York", granularity: "minute" }
}

// result_order is finishing place. The first out of 21 is #21.
const airedEpisodes = {
  51: [
    // https://www.tvline.com/2267004/survivor-51-premiere-recap-coin-flip-return-aaliyah-voted-out/
    {
      episode_number: 1,
      title: "Permanent Uncertainty",
      air_time: season51AirTime(9, 23),
      synopsis: "Twenty-one new castaways arrived in Fiji to compete for $1 million. Aaliyah Puglia was the first voted out.",
      departures: [
        { name: "Aaliyah Puglia", result_order: 21, departure_reason: "voted_out", is_on_jury: false },
      ],
    },
    // https://www.paramountplus.com/sneak-peak/survivor-season-51-episode-2-recap/
    {
      episode_number: 2,
      title: "Weaponized Honesty",
      air_time: season51AirTime(9, 30),
      synopsis: "Ana Sani was voted out at the second Tribal Council.",
      departures: [
        { name: "Ana Sani", result_order: 20, departure_reason: "voted_out", is_on_jury: false },
      ],
    },
    // https://www.paramountplus.com/sneak-peak/survivor-season-51-episode-3-recap/
    {
      episode_number: 3,
      title: "What I’m Smellin’ Is Stinky",
      air_time: season51AirTime(10, 7),
      synopsis: "Rob Antonson quit the game. Later that episode, Patt Cannaday was voted out at Tribal Council.",
      departures: [
        { name: "Rob Antonson", result_order: 19, departure_reason: "quit", is_on_jury: false },
        { name: "Patt Cannaday", result_order: 18, departure_reason: "voted_out", is_on_jury: false },
      ],
    },
    // https://parade.com/tv/jenna-doore-survivor-51-eliminated-interview
    {
      episode_number: 4,
      title: "That’s the Magic of Survivor",
      air_time: season51AirTime(10, 14),
      synopsis: "Jenna Doore was voted out at Tribal Council.",
      departures: [
        { name: "Jenna Doore", result_order: 17, departure_reason: "voted_out", is_on_jury: false },
      ],
    },
    // https://www.paramountplus.com/sneak-peak/survivor-season-51-episode-5-recap/
    {
      episode_number: 5,
      title: "Not Here to Get a Pedicure",
      air_time: season51AirTime(10, 21),
      synopsis: "Alexis Levine was voted out first. At the second Tribal Council, two tied votes led the tribe to agree unanimously to send Linnea Capobianco home.",
      departures: [
        { name: "Alexis Levine", result_order: 16, departure_reason: "voted_out", is_on_jury: false },
        { name: "Linnea Capobianco", result_order: 15, departure_reason: "voted_out", is_on_jury: false },
      ],
    },
    // https://www.paramountplus.com/sneak-peak/survivor-season-51-episode-6-recap/
    {
      episode_number: 6,
      title: "I Love Crying",
      air_time: season51AirTime(10, 28),
      synopsis: "Ori Jean-Charles was voted out at Tribal Council.",
      departures: [
        { name: "Ori Jean-Charles", result_order: 14, departure_reason: "voted_out", is_on_jury: false },
      ],
    },
    // https://www.tvline.com/2307100/survivor-51-recap-episode-7-brady-voted-out-merge/
    {
      episode_number: 7,
      title: "The Girl at the Prom",
      air_time: season51AirTime(11, 4),
      synopsis: "Brady Booker was voted out at Tribal Council.",
      // Episode 8 confirmed Brady withdrew from the jury.
      departures: [
        { name: "Brady Booker", result_order: 13, departure_reason: "voted_out", is_on_jury: false },
      ],
    },
    // https://www.paramountplus.com/sneak-peak/survivor-season-51-episode-8-recap/
    // https://www.truedorktimes.com/s51/damnbueno/e8.htm
    {
      episode_number: 8,
      title: "Load the Ark, Two by Two",
      air_time: season51AirTime(11, 11),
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
      air_time: season51AirTime(11, 18),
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
      air_time: season51AirTime(11, 25),
      synopsis: "Maggie Nestor was voted out at the first Tribal Council. Carter Krull was voted out at the second. Both joined the jury.",
      departures: [
        { name: "Maggie Nestor", result_order: 9, departure_reason: "voted_out", is_on_jury: true },
        { name: "Carter Krull", result_order: 8, departure_reason: "voted_out", is_on_jury: true },
      ],
    },
    // https://www.paramountplus.com/sneak-peak/survivor-season-51-episode-11-recap/
    {
      episode_number: 11,
      title: "My Fangs Feel a Little Sharp Today",
      air_time: season51AirTime(12, 2),
      synopsis: "Cristian Chavez was voted out with an immunity idol in his pocket. He received four votes and Thien An received two.",
      departures: [
        { name: "Cristian Chavez", result_order: 7, departure_reason: "voted_out", is_on_jury: true },
      ],
    },
    // https://www.paramountplus.com/sneak-peak/survivor-season-51-episode-12-recap/
    {
      episode_number: 12,
      title: "My Time Is Up",
      air_time: season51AirTime(12, 9),
      synopsis: "The tribe voted out An “Thien An” Nguyen. She received four votes and Eric Macksoud received two.",
      departures: [
        { name: "An “Thien An” Nguyen", result_order: 6, departure_reason: "voted_out", is_on_jury: true },
      ],
    },
    // https://www.tvinsider.com/1343941/survivor-51-winner-finale-recap-jeff-probst-reaction/
    // https://truedorktimes.com/s51/boxscores/index.htm
    {
      episode_number: 13,
      title: "Heavy Is the Head That Wears the Crown",
      air_time: season51AirTime(12, 16),
      synopsis: "Mike Pinsky was voted out 4–1. Devin Way defeated Angelica “Jelly” Loblack in the fire-making challenge. Sharonda Cox won all nine jury votes, leaving Devin Way and Eric Macksoud tied for second.",
      departures: [
        { name: "Mike Pinsky", result_order: 5, departure_reason: "voted_out", is_on_jury: true },
        { name: "Angelica “Jelly” Loblack", result_order: 4, departure_reason: "fire_making", is_on_jury: true },
      ],
    },
  ],
}

// Finalists receive placements without being listed as eliminated or joining the jury.
const airedFinalists = {
  51: [
    {
      name: "Sharonda Cox", result_order: 1,
      voters: airedEpisodes[51].flatMap((episode) => episode.departures)
        .filter((person) => person.is_on_jury).map((person) => person.name),
    },
    { name: "Devin Way", result_order: 2, voters: [] },
    { name: "Eric Macksoud", result_order: 2, voters: [] },
  ],
}

export function getAiredFinale(seasonNumber) {
  const number = Number(seasonNumber)
  const finalists = airedFinalists[number]
  if (!finalists) return {}
  return {
    last_air_time: airedEpisodes[number].at(-1).air_time,
    winner: finalists.find((person) => person.result_order === 1).name,
    finalists: finalists.map((person) => person.name),
    jury_votes: finalists.flatMap(({ name, voters }) => voters.map((voter) => ({ voter, target: name }))),
  }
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
    ...(airedFinalists[number] ?? []).map(({ name, result_order }) => ({
      name, result_order, departure_reason: null, is_on_jury: false,
    })),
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
