"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.fabricSchema = void 0;
// fabricSchema.ts
exports.fabricSchema = {
    $id: "https://example.com/fabric.schema.json",
    type: "object",
    required: ["objects"],
    properties: {
        objects: {
            type: "array",
            items: { $ref: "#/$defs/object" }
        }
    },
    $defs: {
        base: {
            type: "object",
            properties: {
                type: { type: "string" },
                left: { type: "number", default: 0 },
                top: { type: "number", default: 0 },
                scaleX: { type: "number", default: 1 },
                scaleY: { type: "number", default: 1 },
                angle: { type: "number", default: 0 },
                fill: { type: ["string", "object"], nullable: true },
                stroke: { type: "string", nullable: true }
            },
            required: ["type"]
        },
        object: {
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
            properties: {
                type: { const: "rect" },
                width: { type: "number" },
                height: { type: "number" }
            },
            required: ["width", "height"]
        },
        circle: {
            properties: {
                type: { const: "circle" },
                radius: { type: "number" }
            },
            required: ["radius"]
        },
        line: {
            properties: {
                type: { const: "line" },
                x1: { type: "number" },
                y1: { type: "number" },
                x2: { type: "number" },
                y2: { type: "number" }
            },
            required: ["x1", "y1", "x2", "y2"]
        },
        triangle: {
            properties: {
                type: { const: "triangle" },
                width: { type: "number" },
                height: { type: "number" }
            }
        },
        polygon: {
            properties: {
                type: { const: "polygon" },
                points: {
                    type: "array",
                    items: {
                        type: "object",
                        properties: { x: { type: "number" }, y: { type: "number" } },
                        required: ["x", "y"]
                    }
                }
            },
            required: ["points"]
        },
        polyline: {
            properties: {
                type: { const: "polyline" },
                points: {
                    type: "array",
                    items: {
                        type: "object",
                        properties: { x: { type: "number" }, y: { type: "number" } },
                        required: ["x", "y"]
                    }
                }
            },
            required: ["points"]
        },
        path: {
            properties: {
                type: { const: "path" },
                path: { type: "string" }
            },
            required: ["path"]
        },
        textbox: {
            properties: {
                type: { const: "textbox" },
                text: { type: "string" },
                fontSize: { type: "number", default: 20 }
            },
            required: ["text"]
        },
        image: {
            properties: {
                type: { const: "image" },
                src: { type: "string", format: "uri" }
            },
            required: ["src"]
        },
        group: {
            properties: {
                type: { const: "group" },
                objects: {
                    type: "array",
                    items: { $ref: "#/$defs/object" }
                }
            },
            required: ["objects"]
        }
    }
};
