export const searchXTool = {
  type: "function",
  name: "search_x_posts",
  description:
    "Search the most recent public X posts related to a keyword, hashtag, matchup, topic, or event and return normalized results.",
  parameters: {
    type: "object",
    additionalProperties: false,
    properties: {
      eventName: { type: "string" },
      location: { type: "string" },
      limit: { type: "number" }
    },
    required: ["eventName"]
  }
};

function cleanText(value = "") {
  return String(value).trim();
}

function normalizeInput(value = "") {
  return cleanText(value).toLowerCase();
}

function buildQuery(eventName, location = "") {
  const original = cleanText(eventName);
  const raw = normalizeInput(eventName);
  const parts = [];

  if (!original) {
    throw new Error("eventName is required to build X query.");
  }

  // hashtag input: #mivsdc
  if (raw.startsWith("#")) {
    const tag = original.replace(/^#+/, "").trim();
    parts.push(`(#${tag} OR ${tag})`);
  }

  // versus input: MI vs DC, Arsenal vs Chelsea
  else if (/\bvs\b/i.test(original)) {
    const sides = original
      .split(/\bvs\b/i)
      .map((s) => s.trim())
      .filter(Boolean);

    if (sides.length >= 2) {
      const left = sides[0];
      const right = sides[1];
      parts.push(`("${left} vs ${right}" OR "${left}" OR "${right}")`);
    } else {
      parts.push(`("${original}" OR ${original})`);
    }
  }

  // general keyword: Mammootty, Oscars, Coachella
  else {
    parts.push(`("${original}" OR ${original})`);
  }

  if (location && location !== "unknown") {
    parts.push(`"${cleanText(location)}"`);
  }

  parts.push("-is:retweet");

  return parts.join(" ");
}

export async function searchXPosts({ eventName, location = "", limit = 10 }) {
  const bearerToken = process.env.X_BEARER_TOKEN;

  if (!bearerToken) {
    throw new Error("Missing X_BEARER_TOKEN in environment variables.");
  }

  const query = buildQuery(eventName, location);

  // broader window helps when the keyword is not ultra-active
  const startTime = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();

  const params = new URLSearchParams({
    query,
    max_results: String(Math.max(10, Math.min(limit || 10, 100))),
    start_time: startTime,
    "tweet.fields": "created_at,public_metrics,author_id",
    expansions: "author_id",
    "user.fields": "username,name"
  });

  const url = `https://api.x.com/2/tweets/search/recent?${params.toString()}`;

  console.log("X query:", query);

  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${bearerToken}`
    }
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`X API error ${response.status}: ${errorText}`);
  }

  const json = await response.json();

  console.log("X meta:", json.meta || {});
  console.log("X results:", (json.data || []).length);

  const users = new Map(
    (json.includes?.users || []).map((user) => [user.id, user])
  );

  const items = (json.data || []).map((tweet) => {
    const user = users.get(tweet.author_id);

    return {
      author: user?.username || user?.name || "unknown",
      text: tweet.text,
      url: user?.username
        ? `https://x.com/${user.username}/status/${tweet.id}`
        : `https://x.com/i/web/status/${tweet.id}`,
      timestamp: tweet.created_at,
      metrics: {
        likes: tweet.public_metrics?.like_count || 0,
        reposts: tweet.public_metrics?.retweet_count || 0,
        replies: tweet.public_metrics?.reply_count || 0
      }
    };
  });

  items.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

  return {
    platform: "x",
    items: items.slice(0, limit)
  };
}