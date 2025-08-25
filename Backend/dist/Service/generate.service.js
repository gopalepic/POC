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
exports.generateFabricTemplate = void 0;
// src/services/generate.service.ts
const groqClient_1 = require("../config/groqClient");
const fixFabrix_1 = require("../Utils/fixFabrix");
const FabricSchemaValidator_1 = require("../Utils/FabricSchemaValidator");
/**
 * Calls Groq, parses JSON, fixes it, validates it.
 * Never throws for invalid JSON structure—returns a safe fallback instead.
 */
const generateFabricTemplate = (prompt) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b, _c, _d;
    const response = yield groqClient_1.groq.chat.completions.create({
        model: "qwen/qwen3-32b", // or llama3-70b
        max_completion_tokens: 3000,
        response_format: { type: "json_object" },
        messages: [
            {
                role: "system",
                content: "You are a JSON generator. Always output ONLY valid Fabric.js JSON with no explanations, no markdown, no <think> tags. JSON must be complete and parseable."
            },
            { role: "user", content: prompt }
        ]
    });
    const jsonString = (_d = (_c = (_b = (_a = response.choices) === null || _a === void 0 ? void 0 : _a[0]) === null || _b === void 0 ? void 0 : _b.message) === null || _c === void 0 ? void 0 : _c.content) === null || _d === void 0 ? void 0 : _d.trim();
    // If nothing came back, return safe blank template
    if (!jsonString) {
        const blank = { version: "5.2.4", background: "white", objects: [] };
        return { data: blank, warnings: ["No content returned from AI"] };
    }
    // Try parsing
    let parsed;
    try {
        parsed = JSON.parse(jsonString);
    }
    catch (_e) {
        const blank = { version: "5.2.4", background: "white", objects: [] };
        return { data: blank, warnings: ["AI returned invalid JSON. Using empty template."] };
    }
    // Fix + validate (Ajv will also inject defaults from schema)
    const fixed = (0, fixFabrix_1.fixFabricJson)(parsed);
    const result = (0, FabricSchemaValidator_1.validateFabric)(fixed);
    // We NEVER block the user: return data even if invalid, but include warnings
    if (!result.valid) {
        return {
            data: fixed,
            warnings: ["Template had issues and was auto-fixed.", JSON.stringify(result.errors || [])]
        };
    }
    return { data: result.data, warnings: [] };
});
exports.generateFabricTemplate = generateFabricTemplate;
