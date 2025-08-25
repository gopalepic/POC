"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.processFabricJson = void 0;
// controllers/fabricController.ts
const fixFabric_1 = require("../utils/fixFabric");
const fabricValidator_1 = require("./fabricValidator");
const processFabricJson = (json) => {
    // Step 1: Fix the JSON
    const fixedJson = (0, fixFabric_1.fixFabricJson)(json);
    // Step 2: Validate the fixed JSON
    const validation = (0, fabricValidator_1.validateFabric)(fixedJson);
    if (!validation.valid) {
        return {
            valid: false,
            errors: validation.errors,
            data: fixedJson, // return fixed JSON even if invalid
        };
    }
    return {
        valid: true,
        data: fixedJson,
    };
};
exports.processFabricJson = processFabricJson;
