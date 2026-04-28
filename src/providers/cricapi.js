function normalizeText(value = "") {
  return String(value).toLowerCase().trim();
}

function scoreToText(score = []) {
  if (!Array.isArray(score)) return "";
  return score
    .map((s) => `${s.inning}: ${s.r}/${s.w} (${s.o})`)
    .join(" | ");
}

function normalizeStatus(status = "") {
  const s = normalizeText(status);

  if (
    s.includes("won") ||
    s.includes("match over") ||
    s.includes("result") ||
    s.includes("beat ")
  ) {
    return { status: "finished", phase: "post_match" };
  }

  if (s.includes("innings break")) {
    return { status: "innings_break", phase: "innings_break" };
  }

  if (
    s.includes("need") ||
    s.includes("require") ||
    s.includes("trail") ||
    s.includes("live") ||
    s.includes("inning") ||
    s.includes("ov")
  ) {
    return { status: "live", phase: "live_match" };
  }

  if (s.includes("rain") || s.includes("delay")) {
    return { status: "delay", phase: "delay" };
  }

  return { status: "scheduled", phase: "pre_match" };
}

function expandAliases(text = "") {
  const t = normalizeText(text);

  return [
    t,
    t.replace(/\bcsk\b/g, "chennai super kings"),
    t.replace(/\bpbks\b/g, "punjab kings"),
    t.replace(/\bmi\b/g, "mumbai indians"),
    t.replace(/\brcb\b/g, "royal challengers bengaluru"),
    t.replace(/\bkkr\b/g, "kolkata knight riders"),
    t.replace(/\bsrh\b/g, "sunrisers hyderabad"),
    t.replace(/\bdc\b/g, "delhi capitals"),
    t.replace(/\bgt\b/g, "gujarat titans"),
    t.replace(/\brr\b/g, "rajasthan royals"),
    t.replace(/\blsg\b/g, "lucknow super giants")
  ].join(" ");
}

function buildSearchBlob(match) {
  return [
    match?.name,
    match?.status,
    match?.series,
    match?.venue,
    ...(match?.teams || []),
    ...(match?.teamInfo || []).map((t) => t?.name).filter(Boolean)
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}

function scoreMatch(eventName, match) {
  const q = expandAliases(eventName);
  const blob = buildSearchBlob(match);

  let score = 0;

  for (const token of q.split(/\s+/).filter(Boolean)) {
    if (token.length < 2) continue;
    if (blob.includes(token)) score += 1;
  }

  // stronger team boosts
  if (q.includes("csk") || q.includes("chennai super kings")) {
    if (blob.includes("csk") || blob.includes("chennai super kings")) score += 5;
  }

  if (q.includes("pbks") || q.includes("punjab kings")) {
    if (blob.includes("pbks") || blob.includes("punjab kings")) score += 5;
  }

  if (q.includes("ipl") && blob.includes("ipl")) score += 3;

  // reward exact team presence
  const teams = [
    "chennai super kings",
    "punjab kings",
    "mumbai indians",
    "royal challengers bengaluru",
    "kolkata knight riders",
    "sunrisers hyderabad",
    "delhi capitals",
    "gujarat titans",
    "rajasthan royals",
    "lucknow super giants"
  ];

  for (const team of teams) {
    if (q.includes(team) && blob.includes(team)) score += 3;
  }

  return score;
}

export async function findWithCricAPI({ eventName }) {
  const apiKey = process.env.CRICAPI_KEY;

  if (!apiKey) {
    throw new Error("Missing CRICAPI_KEY in environment variables.");
  }

  const url = `https://api.cricapi.com/v1/currentMatches?apikey=${apiKey}&offset=0`;

  console.log("CricAPI URL:", url.replace(apiKey, "***"));

  const res = await fetch(url);

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`CricAPI error ${res.status}: ${text}`);
  }

  const json = await res.json();

  if (json.status !== "success") {
    throw new Error(`CricAPI request failed: ${JSON.stringify(json)}`);
  }

  const matches = Array.isArray(json?.data) ? json.data : [];

  console.log("CricAPI currentMatches count:", matches.length);

  if (!matches.length) {
    return {
      not_found: true,
      reason: "No current matches returned by provider."
    };
  }

  const ranked = matches
    .map((m) => ({
      match: m,
      score: scoreMatch(eventName, m),
      name: m?.name || "unknown"
    }))
    .sort((a, b) => b.score - a.score);

  console.log(
    "Top CricAPI candidates:",
    ranked.slice(0, 5).map((r) => ({
      name: r.name,
      score: r.score
    }))
  );

  const best = ranked[0]?.match;
  const bestScore = ranked[0]?.score || 0;

  if (!best || bestScore === 0) {
    return {
      not_found: true,
      reason: "No likely cricket match found for event.",
      topCandidates: ranked.slice(0, 5).map((r) => ({
        name: r.name,
        score: r.score
      }))
    };
  }

  const state = normalizeStatus(best.status || "");
  const home = best?.teamInfo?.[0]?.name || best?.teams?.[0] || "unknown";
  const away = best?.teamInfo?.[1]?.name || best?.teams?.[1] || "unknown";

  return {
    matchId: best.id || null,
    sport: "cricket",
    competition: best.series || "unknown",
    teams: {
      home,
      away
    },
    startTime: best.dateTimeGMT || null,
    venue: best.venue || "unknown",
    status: state.status,
    phase: state.phase,
    scoreSummary: scoreToText(best.score),
    shortContext: best.status || "",
    rawStatus: best.status || ""
  };
}