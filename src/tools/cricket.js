import { findCricketMatch } from "../providers/cricketProvider.js";

export const findCricketMatchTool = {
  type: "function",
  name: "find_cricket_match",
  description:
    "Resolve a cricket event into real match state, score summary, and phase using a live cricket API.",
  parameters: {
    type: "object",
    additionalProperties: false,
    properties: {
      eventName: { type: "string" }
    },
    required: ["eventName"]
  }
};

export async function findCricketMatchToolHandler({ eventName }) {
  return findCricketMatch({ eventName });
}