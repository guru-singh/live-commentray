import express from "express";
import { runCommentaryAgent } from "../agent/runCommentaryAgent.js";

const router = express.Router();

router.post("/", async (req, res) => {
  try {
    const {
  eventName,
  location = "",
  draftNumber = 1,
  manualNotes = [],
  previousDrafts = []
} = req.body || {};

    if (!eventName || typeof eventName !== "string") {
      return res.status(400).json({
        error: "eventName is required",
      });
    }

    const result = await runCommentaryAgent({
      eventName,
      location,
      draftNumber,
      manualNotes: Array.isArray(manualNotes) ? manualNotes : [],
    });
    console.log("Generated commentary:", result);
    return res.json(result);
  } catch (error) {
    console.error("generate route error:", error);
    return res.status(500).json({
      error: "Failed to generate commentary",
      details: error.message,
    });
  }
});

export default router;
