"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateFabric = void 0;
// controllers/fabricValidator.ts
const ajv_1 = __importDefault(require("ajv"));
const ajv_formats_1 = __importDefault(require("ajv-formats"));
const FabricSchemaValidtore_1 = require("../Utils/FabricSchemaValidtore");
const ajv = new ajv_1.default({
    allErrors: true,
    useDefaults: "empty",
    strict: false,
    coerceTypes: true,
});
(0, ajv_formats_1.default)(ajv);
const validate = ajv.compile(FabricSchemaValidtore_1.fabricSchema);
const validateFabric = (json) => {
    const valid = validate(json);
    if (!valid) {
        return { valid: false, errors: validate.errors };
    }
    return { valid: true, data: json };
};
exports.validateFabric = validateFabric;
