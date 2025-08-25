// controllers/generate.controller.ts
import { Request, Response } from "express";
import {groq} from "../config/groqClient"; 
import { validateFabric } from "../Utils/FabricSchemaValidator";
import { fixFabricJson } from "../Utils/fixFabrix";

export const generateFabric = async (req: Request, res: Response) => {
  console.log("🚀 API Request received at:", new Date().toISOString());
  
  const { prompt } = req.body;

  if (!prompt) {
    console.log("❌ No prompt provided");
    return res.status(400).json({ error: "Prompt is required" });
  }

  console.log("🔹 Received prompt:", prompt);

  let raw: string | null = null;

  try {
    console.log("📡 Calling Groq API...");
    
    const response = await groq.chat.completions.create({
      model: "qwen/qwen3-32b",
      max_completion_tokens: 3000,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content:
            "You are a JSON generator. Always output ONLY valid Fabric.js JSON with no explanations."
        },
        { role: "user", content: prompt }
      ]
    });

    raw = response.choices[0]?.message?.content?.trim() || null;
   
    console.log("� Raw Groq response (first 200 chars):", raw ? raw.substring(0, 200) + "..." : "null");

    // Try to parse the JSON
    let parsed: any = null;
    
    try {
      parsed = tryParse(raw) ?? tryParse(unescapeDoubleEncoded(raw)) ?? {};
      console.log("✅ JSON parsing successful");
    } catch (parseError) {
      console.log("❌ JSON parse error:", parseError);
      // Return error response but still try to provide something
      return res.status(200).json({ 
        error: "Invalid Fabric JSON", 
        details: `JSON parsing failed: ${parseError}`,
        data: { objects: [], version: "5.3.0" }
      });
    }

    // Fix and validate the Fabric JSON
    let fixed = fixFabricJson(parsed);
    
    // Additional safety validation for critical properties
    fixed = ensureFabricCompatibility(fixed);
    
    console.log("🔧 Fixed JSON sample (first object):", fixed.objects?.[0] ? JSON.stringify(fixed.objects[0]).substring(0, 200) + "..." : "No objects");
    
    const result = validateFabric(fixed);

    if (!result.valid) {
      console.log("⚠️ Validation failed, but returning data with warnings");
      fixed._warnings = (result.errors || []).map((e: any) =>
        `${e.instancePath || ""} ${e.message}`.trim()
      );
      
      // Always return 200 with the fixed JSON even if validation fails
      return res.status(200).json({
        error: "Invalid Fabric JSON",
        details: result.errors,
        data: fixed
      });
    }

    console.log("✅ Validation successful, returning valid Fabric JSON");
    return res.status(200).json(fixed);

  } catch (err) {
    console.error("💥 Generation error:", err);
    
    // Always return a response, never let it hang
    return res.status(200).json({ 
      error: "Failed to generate template", 
      details: err instanceof Error ? err.message : "Unknown error",
      data: getFallbackFabricJson()
    });
  }
};

function getFallbackFabricJson() {
  return {
    version: "5.3.0",
    width: 800,
    height: 600,
    background: "#ffffff",
    objects: [
      {
        type: "textbox",
        left: 300,
        top: 250,
        width: 200,
        height: 100,
        text: "Generation Failed",
        fontSize: 20,
        fontFamily: "Arial",
        fill: "#ff4444",
        textAlign: "center",
        angle: 0,
        scaleX: 1,
        scaleY: 1,
        originX: "left",
        originY: "top",
        opacity: 1,
        visible: true,
        selectable: true,
        evented: true,
        flipX: false,
        flipY: false,
        skewX: 0,
        skewY: 0,
        lineHeight: 1.16,
        fontWeight: "normal",
        fontStyle: "normal",
        underline: false,
        overline: false,
        linethrough: false
      }
    ],
    _fallback: true
  };
}

function tryParse(s?: string | null) {
  if (!s) return null;
  try { 
    return JSON.parse(s); 
  } catch (error) {
    throw new Error(`JSON parse failed: ${error}`);
  }
}

function unescapeDoubleEncoded(s?: string | null) {
  if (!s) return "";
  return s.replace(/\\"/g, '"').replace(/\\n/g, "\n").replace(/\\t/g, "\t");
}

function ensureFabricCompatibility(fabricJson: any) {
  // Ensure root structure
  const result = {
    version: fabricJson.version || "5.4.1",
    width: typeof fabricJson.width === "number" ? fabricJson.width : 800,
    height: typeof fabricJson.height === "number" ? fabricJson.height : 600,
    background: fabricJson.background || "#ffffff",
    objects: Array.isArray(fabricJson.objects) ? fabricJson.objects : []
  };

  // The objects should already be properly fixed by fixFabricJson
  // Just ensure they exist and have critical properties, but don't override the fixes
  result.objects = result.objects.map((obj: any) => {
    // Only add missing critical properties, don't override existing ones
    if (typeof obj.left !== "number") obj.left = 0;
    if (typeof obj.top !== "number") obj.top = 0;
    if (typeof obj.angle !== "number") obj.angle = 0;
    if (typeof obj.scaleX !== "number") obj.scaleX = 1;
    if (typeof obj.scaleY !== "number") obj.scaleY = 1;
    if (typeof obj.opacity !== "number") obj.opacity = 1;
    
    // Don't override originX/originY - let fixFabricJson handle these
    // Don't spread all properties - this was preserving invalid ones
    
    return obj;
  });

  return result;
}