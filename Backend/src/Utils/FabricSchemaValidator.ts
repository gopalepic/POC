// src/utils/FabricSchemaValidator.ts
import Ajv from "ajv";
import addFormats from "ajv-formats";
import { fabricSchema } from "./fabricSchema";

// Ajv instance configured to be forgiving and to add defaults
const ajv = new Ajv({
  allErrors: true,
  useDefaults: "empty", // add defaults even when missing
  strict: false,        // avoid "default ignored" strict errors
  coerceTypes: true     // "100" -> 100 where schema expects number
});
addFormats(ajv);

const validate = ajv.compile(fabricSchema);

/** Validates and mutates the input by adding defaults (Ajv useDefaults) */
export const validateFabric = (json: any) => {
  const valid = validate(json);
  if (!valid) {
    return { valid: false, errors: validate.errors || [] };
  }
  return { valid: true, data: json };
};
