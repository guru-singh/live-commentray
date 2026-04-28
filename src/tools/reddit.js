export const searchRedditTool = {
  type: "function",
  name: "search_reddit_posts",
  description: "Search Reddit discussions related to an event and return normalized results.",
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

export async function searchRedditPosts({ eventName, location = "", limit = 6 }) {
  const now = new Date().toISOString();
  const place = location ? ` in ${location}` : "";

  return {
    platform: "reddit",
    items: [
      {
        author: "redditor_live_22",
        text: `Thread says ${eventName}${place} is crowded early and people are talking about queue movement.`,
        url: "https://reddit.com/example/1",
        timestamp: now,
        metrics: { upvotes: 58, comments: 14 }
      },
      {
        author: "eventlurker",
        text: `Early discussion around ${eventName} is mostly about entry, crowd mood, and how busy the venue already feels.`,
        url: "https://reddit.com/example/2",
        timestamp: now,
        metrics: { upvotes: 21, comments: 6 }
      }
    ].slice(0, limit)
  };
}
