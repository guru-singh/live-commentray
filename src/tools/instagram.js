export const searchInstagramTool = {
  type: "function",
  name: "search_instagram_posts",
  description: "Search Instagram-related event signals and return normalized results.",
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

export async function searchInstagramPosts({ eventName, location = "", limit = 4 }) {
  const now = new Date().toISOString();

  return {
    platform: "instagram",
    items: [
      {
        author: "insta_style_feed",
        text: `Story chatter around ${eventName}${location ? ` in ${location}` : ""} is leaning fashion-heavy with a lot of getting-ready content.`,
        url: "https://instagram.com/example/1",
        timestamp: now,
        metrics: { likes: 12 }
      }
    ].slice(0, limit)
  };
}
