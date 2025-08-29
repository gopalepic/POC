"use strict";
// src/utils/fabricSchema.ts
Object.defineProperty(exports, "__esModule", { value: true });
exports.fabricSchema = void 0;
// A permissive schema that still describes key Fabric object types.
// We include defaults so Ajv (useDefaults) can auto-fill missing fields.
// We also set additionalProperties: true to avoid blocking on extra keys.
exports.fabricSchema = {
    $id: "https://example.com/fabric.schema.json",
    type: "object",
    additionalProperties: true,
    required: ["objects"],
    properties: {
        version: { type: "string", default: "5.2.4" },
        background: { type: ["string", "object"], nullable: true, default: "white" },
        width: { type: "number", nullable: true },
        height: { type: "number", nullable: true },
        objects: {
            type: "array",
            default: [],
            items: { $ref: "#/$defs/object" }
        }
    },
    $defs: {
        base: {
            type: "object",
            additionalProperties: true,
            properties: {
                type: { type: "string" },
                left: { type: "number", default: 0 },
                top: { type: "number", default: 0 },
                scaleX: { type: "number", default: 1 },
                scaleY: { type: "number", default: 1 },
                angle: { type: "number", default: 0 },
                originX: { type: "string", default: "left" },
                originY: { type: "string", default: "top" },
                opacity: { type: "number", default: 1 },
                fill: { type: ["string", "object"], nullable: true },
                stroke: { type: ["string", "null"], nullable: true },
                strokeWidth: { type: "number", default: 0 },
            },
            required: ["type"]
        },
        object: {
            // Allow any supported object type:
            anyOf: [
                { allOf: [{ $ref: "#/$defs/base" }, { $ref: "#/$defs/rect" }] },
                { allOf: [{ $ref: "#/$defs/base" }, { $ref: "#/$defs/circle" }] },
                { allOf: [{ $ref: "#/$defs/base" }, { $ref: "#/$defs/line" }] },
                { allOf: [{ $ref: "#/$defs/base" }, { $ref: "#/$defs/triangle" }] },
                { allOf: [{ $ref: "#/$defs/base" }, { $ref: "#/$defs/polygon" }] },
                { allOf: [{ $ref: "#/$defs/base" }, { $ref: "#/$defs/polyline" }] },
                { allOf: [{ $ref: "#/$defs/base" }, { $ref: "#/$defs/path" }] },
                { allOf: [{ $ref: "#/$defs/base" }, { $ref: "#/$defs/textbox" }] },
                { allOf: [{ $ref: "#/$defs/base" }, { $ref: "#/$defs/image" }] },
                { allOf: [{ $ref: "#/$defs/base" }, { $ref: "#/$defs/group" }] }
            ]
        },
        rect: {
            additionalProperties: true,
            properties: {
                type: { const: "rect" },
                width: { type: "number", default: 100 },
                height: { type: "number", default: 100 },
                rx: { type: "number", nullable: true },
                ry: { type: "number", nullable: true },
                text: { type: "string", nullable: true } // allow text on rect
            },
            required: [] // ⬅ make rect flexible
        },
        circle: {
            additionalProperties: true,
            properties: {
                type: { const: "circle" },
                radius: { type: "number", default: 50 }
            },
            required: ["radius"]
        },
        line: {
            additionalProperties: true,
            properties: {
                type: { const: "line" },
                x1: { type: "number", default: 0 },
                y1: { type: "number", default: 0 },
                x2: { type: "number", default: 100 },
                y2: { type: "number", default: 100 }
            },
            required: ["x1", "y1", "x2", "y2"]
        },
        triangle: {
            additionalProperties: true,
            properties: {
                type: { const: "triangle" },
                width: { type: "number", default: 100 },
                height: { type: "number", default: 100 }
            },
            required: ["width", "height"]
        },
        polygon: {
            additionalProperties: true,
            properties: {
                type: { const: "polygon" },
                points: {
                    type: "array",
                    default: [{ x: 0, y: 0 }, { x: 50, y: 50 }, { x: 100, y: 0 }],
                    items: {
                        type: "object",
                        additionalProperties: true,
                        properties: { x: { type: "number" }, y: { type: "number" } },
                        required: ["x", "y"]
                    }
                }
            },
            required: ["points"]
        },
        polyline: {
            additionalProperties: true,
            properties: {
                type: { const: "polyline" },
                points: {
                    type: "array",
                    default: [{ x: 0, y: 0 }, { x: 50, y: 50 }],
                    items: {
                        type: "object",
                        additionalProperties: true,
                        properties: { x: { type: "number" }, y: { type: "number" } },
                        required: ["x", "y"]
                    }
                }
            },
            required: ["points"]
        },
        path: {
            additionalProperties: true,
            properties: {
                type: { const: "path" },
                path: { type: ["string", "array"], default: "M 0 0 L 100 100" }
            },
            required: ["path"]
        },
        textbox: {
            additionalProperties: true,
            properties: {
                type: { const: "textbox" },
                text: { type: "string", default: "Placeholder" },
                fontSize: { type: "number", default: 20 },
                fontFamily: { type: "string", default: "Arial" },
                textAlign: { type: "string", default: "left" },
                lineHeight: { type: "number", default: 1.16 }
            },
            required: ["text"]
        },
        image: {
            additionalProperties: true,
            properties: {
                type: { const: "image" },
                src: { type: "string", default: "https://via.placeholder.com/300" },
                crossOrigin: { type: ["string", "null"], nullable: true }
            },
            required: ["src"]
        },
        group: {
            additionalProperties: true,
            properties: {
                type: { const: "group" },
                objects: {
                    type: "array",
                    default: [],
                    items: { $ref: "#/$defs/object" }
                }
            },
            required: ["objects"]
        }
    }
};
