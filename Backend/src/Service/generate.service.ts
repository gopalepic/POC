// src/services/generate.service.ts
import { groq } from "../config/groqClient";
import { fixFabricJson } from "../Utils/fixFabrix";
import { validateFabric } from "../Utils/FabricSchemaValidator";

/**
 * Calls Groq, parses JSON, fixes it, validates it.
 * Never throws for invalid JSON structure—returns a safe fallback instead.
 */
export const generateFabricTemplate = async (prompt: string) => {
  const response = await groq.chat.completions.create({
    model: "qwen/qwen3-32b", // or llama3-70b
    max_completion_tokens: 3000,
    response_format: { type: "json_object" },
    messages: [
      {
        role: "system",
        content:
          "You are a JSON generator. Always output ONLY valid Fabric.js JSON with no explanations, no markdown, no <think> tags. JSON must be complete and parseable."
      },
      { role: "user", content: prompt }
    ]
  });

  const jsonString = response.choices?.[0]?.message?.content?.trim();

  // If nothing came back, return safe blank template
  if (!jsonString) {
    const blank = { version: "5.2.4", background: "white", objects: [] };
    return { data: blank, warnings: ["No content returned from AI"] };
  }

  // Try parsing
  let parsed: any;
  try {
    parsed = JSON.parse(jsonString);
  } catch {
    const blank = { version: "5.2.4", background: "white", objects: [] };
    return { data: blank, warnings: ["AI returned invalid JSON. Using empty template."] };
  }

  // Fix + validate (Ajv will also inject defaults from schema)
  const fixed = fixFabricJson(parsed);
  const result = validateFabric(fixed);

  // We NEVER block the user: return data even if invalid, but include warnings
  if (!result.valid) {
    return {
      data: fixed,
      warnings: ["Template had issues and was auto-fixed.", JSON.stringify(result.errors || [])]
    };
  }

  return { data: result.data, warnings: [] };
};
