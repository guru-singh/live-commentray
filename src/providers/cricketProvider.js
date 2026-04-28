import { findWithCricAPI } from "./cricapi.js";

export async function findCricketMatch({ eventName }) {
  const provider = process.env.CRICKET_PROVIDER || "cricapi";

  switch (provider) {
    case "cricapi":
      return findWithCricAPI({ eventName });
    default:
      throw new Error(`Unsupported cricket provider: ${provider}`);
  }
}