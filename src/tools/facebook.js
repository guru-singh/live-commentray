export const searchFacebookTool = {
  type: "function",
  name: "search_facebook_posts",
  description: "Search Facebook-related public event signals and return normalized results.",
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

export async function searchFacebookPosts({ eventName, location = "", limit = 4 }) {
  const now = new Date().toISOString();

  return {
    platform: "facebook",
    items: [
      {
        author: "event_group_admin",
        text: `Public chatter around ${eventName}${location ? ` in ${location}` : ""} mentions the venue getting busy early and people arriving before peak time.`,
        url: "https://facebook.com/example/1",
        timestamp: now,
        metrics: { likes: 8, comments: 2 }
      }
    ].slice(0, limit)
  };
}
