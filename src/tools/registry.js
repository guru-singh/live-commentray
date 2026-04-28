import { searchXTool, searchXPosts } from "./x.js";
import {
  findCricketMatchTool,
  findCricketMatchToolHandler
} from "./cricket.js";

export const toolDefinitions = [
  findCricketMatchTool,
  searchXTool
];

export async function executeToolCall(name, args) {
  switch (name) {
    // case "find_cricket_match":
    //   return await findCricketMatchToolHandler(args);
    case "search_x_posts":
      return await searchXPosts(args);
    // case "search_reddit_posts":
    //   return await searchRedditPosts(args);
    // case "search_instagram_posts":
    //   return await searchInstagramPosts(args);
    // case "search_facebook_posts":
    //   return await searchFacebookPosts(args);
    default:
      throw new Error(`Unknown tool: ${name}`);
  }
}
