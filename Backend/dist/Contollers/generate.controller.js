"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateFabric = void 0;
const fixFabrix_1 = require("../Utils/fixFabrix");
const generateFabric = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b;
    console.log("🚀 API Request received at:", new Date().toISOString());
    const { prompt } = req.body;
    if (!prompt) {
        return res.status(400).json({ error: "Prompt is required" });
    }
    console.log("🔹 Received prompt:", prompt);
    try {
        console.log("📡 Calling Google Gemini API...");
        const systemPrompt = "You are a Design Spec Generator for Fabric.js templates";
        const fullPrompt = `${systemPrompt}\n\n User request: ${prompt}\n\nOutput: A structured JSON with these rules:
1. Output ONLY JSON, no text.
2. Must include: canvas size, background, objects.
3. Objects may include: textbox, icon, shape, image, logo placeholder.
4. Use 'role' keys (title, subtitle, logo, icon) for clarity:`;
        // const genResult = await gemini.models.generateContent({
        //   model: "gemini-2.5-flash",
        //   contents: fullPrompt,
        // });
        // genResult hardcoded for testing
        const genResult = {
            "canvas": {
                "width": 1080,
                "height": 1080
            },
            "background": {
                "type": "linear-gradient",
                "colors": ["#E0F7FA", "#B2EBF2"]
            },
            "objects": [
                {
                    "type": "textbox",
                    "role": "title",
                    "text": "Boat Earbuds",
                    "fontSize": 64,
                    "fontFamily": "Arial",
                    "fill": "#0A2463",
                    "textAlign": "center",
                    "top": 80,
                    "left": 540,
                    "originX": "center"
                },
                {
                    "type": "textbox",
                    "role": "subtitle",
                    "text": "Experience True Wireless Sound",
                    "fontSize": 32,
                    "fontFamily": "Arial",
                    "fill": "#333333",
                    "textAlign": "center",
                    "top": 160,
                    "left": 540,
                    "originX": "center"
                },
                {
                    "type": "image",
                    "role": "product",
                    "src": "https://via.placeholder.com/500x500.png?text=Boat+Earbuds",
                    "top": 300,
                    "left": 540,
                    "originX": "center",
                    "originY": "top",
                    "width": 500,
                    "height": 500
                },
                {
                    "type": "icon",
                    "role": "logo",
                    "src": "https://via.placeholder.com/150x50.png?text=Boat+Logo",
                    "top": 900,
                    "left": 540,
                    "originX": "center",
                    "originY": "top",
                    "width": 150,
                    "height": 50
                }
            ]
        };
        // const response = await genResult.text;
        // making response hardcoded for testing 
        const response = JSON.stringify(genResult);
        console.log("📡 Gemini API " + response);
        let raw = typeof response === "string" ? response : "";
        // Robustly remove all markdown code fences and labels
        raw = stripMarkdownCodeFences(raw);
        let parsed = null;
        try {
            parsed = (_b = (_a = tryParse(raw)) !== null && _a !== void 0 ? _a : tryParse(unescapeDoubleEncoded(raw))) !== null && _b !== void 0 ? _b : {};
            console.log("✅ JSON parsing successful");
        }
        catch (parseError) {
            console.log("❌ JSON parse error:", parseError);
            return res.status(200).json({
                error: "Invalid Fabric JSON",
                details: `JSON parsing failed: ${parseError}`,
                data: { objects: [], version: "5.3.0" },
            });
        }
        let fixed = (0, fixFabrix_1.fixFabricJson)(parsed);
        console.log("🔧 Fixed JSON sample (first object):", fixed);
        // fixed = ensureFabricCompatibility(fixed);
        // console.log(
        //   "🔧 Fixed JSON sample (first object):",
        //   fixed.objects?.[0]
        //     ? JSON.stringify(fixed.objects[0])
        //     : "No objects"
        // );
        // const validationResult = validateFabric(fixed);
        // if (!validationResult.valid) {
        //   fixed._warnings = (validationResult.errors || []).map((e: any) =>
        //     `${e.instancePath || ""} ${e.message}`.trim()
        //   );
        //   return res.status(200).json({
        //     error: "Invalid Fabric JSON",
        //     details: validationResult.errors,
        //     data: fixed,
        //   });
        // }
        return res.status(200).json(fixed);
    }
    catch (err) {
        console.error("💥 Generation error:", err);
        return res.status(200).json({
            error: "Failed to generate template",
            details: err instanceof Error ? err.message : "Unknown error",
            data: getFallbackFabricJson(),
        });
    }
});
exports.generateFabric = generateFabric;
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
                linethrough: false,
            },
        ],
        _fallback: true,
    };
}
function tryParse(s) {
    if (!s)
        return null;
    try {
        return JSON.parse(s);
    }
    catch (error) {
        throw new Error(`JSON parse failed: ${error}`);
    }
}
function unescapeDoubleEncoded(s) {
    if (!s)
        return "";
    return s.replace(/\\"/g, '"').replace(/\\n/g, "\n").replace(/\\t/g, "\t");
}
function ensureFabricCompatibility(fabricJson) {
    // Ensure root structure
    const result = {
        version: fabricJson.version || "5.4.1",
        width: typeof fabricJson.width === "number" ? fabricJson.width : 800,
        height: typeof fabricJson.height === "number" ? fabricJson.height : 600,
        background: fabricJson.background || "#ffffff",
        objects: Array.isArray(fabricJson.objects) ? fabricJson.objects : [],
        backgroundImage: fabricJson.backgroundImage,
    };
    // The objects should already be properly fixed by fixFabricJson
    // Just ensure they exist and have critical properties, but don't override the fixes
    result.objects = result.objects.map((obj) => {
        // Only add missing critical properties, don't override existing ones
        if (typeof obj.left !== "number")
            obj.left = 0;
        if (typeof obj.top !== "number")
            obj.top = 0;
        if (typeof obj.angle !== "number")
            obj.angle = 0;
        if (typeof obj.scaleX !== "number")
            obj.scaleX = 1;
        if (typeof obj.scaleY !== "number")
            obj.scaleY = 1;
        if (typeof obj.opacity !== "number")
            obj.opacity = 1;
        // Don't override originX/originY - let fixFabricJson handle these
        // Don't spread all properties - this was preserving invalid ones
        return obj;
    });
    return result;
}
function stripMarkdownCodeFences(raw) {
    // Remove triple backticks and optional 'json' label, and trim whitespace
    let cleaned = raw
        .replace(/```json\s*([\s\S]*?)```/gi, "$1")
        .replace(/```([\s\S]*?)```/g, "$1")
        .replace(/^[`\s]+|[`\s]+$/g, "");
    return cleaned.trim();
}
