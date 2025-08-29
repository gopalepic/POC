"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.gemini = void 0;
// src/config/geminiClient.ts
const genai_1 = require("@google/genai");
exports.gemini = new genai_1.GoogleGenAI({ apiKey: process.env.GOOGLE_API_KEY });
