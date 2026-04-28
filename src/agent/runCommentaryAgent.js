import { openai } from "../lib/openai.js";
import { toolDefinitions, executeToolCall } from "../tools/registry.js";
import { buildAgentInstructions } from "../prompts/commentary.js";

const ANGLES = [
  "crowd mood",
  "match tension",
  "momentum swing",
  "fan reactions",
  "tempo of play",
  "body language",
  "pressure moments",
  "atmosphere shift",
  "turning-point feel",
  "post-event reflection"
];

function pickAngle(draftNumber = 1) {
  return ANGLES[(draftNumber - 1) % ANGLES.length];
}

function extractJson(text) {
  if (!text) return null;

  try {
    return JSON.parse(text);
  } catch {}

  const match = text.match(/\{[\s\S]*\}/);
  if (!match) return null;

  try {
    return JSON.parse(match[0]);
  } catch {
    return null;
  }
}

export async function runCommentaryAgent({
  eventName,
  location = "",
  draftNumber = 1,
  manualNotes = [],
  previousDrafts = []
}) {
  const forcedAngle = pickAngle(draftNumber);

  let response = await openai.responses.create({
    model: "gpt-5.4",
    tools: toolDefinitions,
    input: buildAgentInstructions({
      eventName,
      location,
      draftNumber,
      manualNotes,
      previousDrafts,
      forcedAngle
    }),
    parallel_tool_calls: false
  });
  console.log('----------------------------------------');
  console.log(buildAgentInstructions({
      eventName,
      location,
      draftNumber,
      manualNotes,
      previousDrafts,
      forcedAngle
    }))
  console.log('----------------------------------------');

  while (true) {
    const functionCalls = (response.output || []).filter(
      (item) => item.type === "function_call"
    );

    if (functionCalls.length === 0) {
      const text = response.output_text?.trim();

      if (!text) {
        throw new Error("Model returned no final output.");
      }
      console.log('******************************************************')
      console.log(text)
      console.log('******************************************************')
      const parsed = extractJson(text);

      if (!parsed) {
        throw new Error(`Final model output was not valid JSON: ${text}`);
      }

      return {
        draft_post: parsed.draft_post || "",
        why_this_post: parsed.why_this_post || "",
        angle_used: parsed.angle_used || forcedAngle,
        sources_used: Array.isArray(parsed.sources_used) ? parsed.sources_used : [],
        image_prompt: parsed.image_prompt ?? null
      };
    }

    const toolOutputs = [];

    for (const call of functionCalls) {
      const args = JSON.parse(call.arguments || "{}");

     // console.log("Tool called:", call.name);
     // console.log("Tool args:", args);

      const result = await executeToolCall(call.name, args);

      //console.log("Tool result:", JSON.stringify(result, null, 2));

      toolOutputs.push({
        type: "function_call_output",
        call_id: call.call_id,
        output: JSON.stringify(result)
      });
    }

    response = await openai.responses.create({
      model: "gpt-5.4",
      tools: toolDefinitions,
      previous_response_id: response.id,
      input: toolOutputs,
      parallel_tool_calls: false
    });
  }
}