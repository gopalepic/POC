"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateFabric = void 0;
// src/utils/FabricSchemaValidator.ts
const ajv_1 = __importDefault(require("ajv"));
const ajv_formats_1 = __importDefault(require("ajv-formats"));
const fabricSchema_1 = require("./fabricSchema");
// Ajv instance configured to be forgiving and to add defaults
const ajv = new ajv_1.default({
    allErrors: true,
    useDefaults: "empty", // add defaults even when missing
    strict: false, // avoid "default ignored" strict errors
    coerceTypes: true // "100" -> 100 where schema expects number
});
(0, ajv_formats_1.default)(ajv);
const validate = ajv.compile(fabricSchema_1.fabricSchema);
/** Validates and mutates the input by adding defaults (Ajv useDefaults) */
const validateFabric = (json) => {
    const valid = validate(json);
    if (!valid) {
        return { valid: false, errors: validate.errors || [] };
    }
    return { valid: true, data: json };
};
exports.validateFabric = validateFabric;
