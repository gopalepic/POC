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
const groqClient_1 = require("../config/groqClient");
const FabricSchemaValidator_1 = require("../Utils/FabricSchemaValidator");
const fixFabrix_1 = require("../Utils/fixFabrix");
const generateFabric = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b, _c, _d, _e, _f;
    console.log("🚀 API Request received at:", new Date().toISOString());
    const { prompt } = req.body;
    if (!prompt) {
        console.log("❌ No prompt provided");
        return res.status(400).json({ error: "Prompt is required" });
    }
    console.log("🔹 Received prompt:", prompt);
    let raw = null;
    try {
        console.log("📡 Calling Groq API...");
        const response = yield groqClient_1.groq.chat.completions.create({
            model: "qwen/qwen3-32b",
            max_completion_tokens: 3000,
            response_format: { type: "json_object" },
            messages: [
                {
                    role: "system",
                    content: "You are a JSON generator. Always output ONLY valid Fabric.js JSON with no explanations."
                },
                { role: "user", content: prompt }
            ]
        });
        raw = ((_c = (_b = (_a = response.choices[0]) === null || _a === void 0 ? void 0 : _a.message) === null || _b === void 0 ? void 0 : _b.content) === null || _c === void 0 ? void 0 : _c.trim()) || null;
        console.log("� Raw Groq response (first 200 chars):", raw ? raw.substring(0, 200) + "..." : "null");
        // Try to parse the JSON
        let parsed = null;
        try {
            parsed = (_e = (_d = tryParse(raw)) !== null && _d !== void 0 ? _d : tryParse(unescapeDoubleEncoded(raw))) !== null && _e !== void 0 ? _e : {};
            console.log("✅ JSON parsing successful");
        }
        catch (parseError) {
            console.log("❌ JSON parse error:", parseError);
            // Return error response but still try to provide something
            return res.status(200).json({
                error: "Invalid Fabric JSON",
                details: `JSON parsing failed: ${parseError}`,
                data: { objects: [], version: "5.3.0" }
            });
        }
        // Fix and validate the Fabric JSON
        let fixed = (0, fixFabrix_1.fixFabricJson)(parsed);
        // Additional safety validation for critical properties
        fixed = ensureFabricCompatibility(fixed);
        console.log("🔧 Fixed JSON sample (first object):", ((_f = fixed.objects) === null || _f === void 0 ? void 0 : _f[0]) ? JSON.stringify(fixed.objects[0]).substring(0, 200) + "..." : "No objects");
        const result = (0, FabricSchemaValidator_1.validateFabric)(fixed);
        if (!result.valid) {
            console.log("⚠️ Validation failed, but returning data with warnings");
            fixed._warnings = (result.errors || []).map((e) => `${e.instancePath || ""} ${e.message}`.trim());
            // Always return 200 with the fixed JSON even if validation fails
            return res.status(200).json({
                error: "Invalid Fabric JSON",
                details: result.errors,
                data: fixed
            });
        }
        console.log("✅ Validation successful, returning valid Fabric JSON");
        return res.status(200).json(fixed);
    }
    catch (err) {
        console.error("💥 Generation error:", err);
        // Always return a response, never let it hang
        return res.status(200).json({
            error: "Failed to generate template",
            details: err instanceof Error ? err.message : "Unknown error",
            data: getFallbackFabricJson()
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
                linethrough: false
            }
        ],
        _fallback: true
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
        objects: Array.isArray(fabricJson.objects) ? fabricJson.objects : []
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
