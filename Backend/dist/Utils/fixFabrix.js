"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.fixFabricJson = fixFabricJson;
function fixFabricJson(input) {
    const json = typeof input === "string" ? safeParse(input) : (input || {});
    if (json.type && !json.objects) {
        console.log("🔄 Converting single object to Fabric JSON structure");
        const out = {
            version: "5.4.1",
            width: 800,
            height: 600,
            background: "white",
            objects: [json]
        };
        const objs = Array.isArray(out.objects) ? out.objects : [];
        out.objects = objs.filter(Boolean).map(fixObj);
        return out;
    }
    const out = Object.assign({}, json);
    out.version = "5.4.1";
    out.width = num(out.width, 800);
    out.height = num(out.height, 600);
    if (typeof out.background === "string" && /^url\(/i.test(out.background)) {
        const m = out.background.match(/url\(([^)]+)\)/i);
        if (m) {
            out.backgroundImage = createBackgroundImage(stripQuotes(m[1]));
        }
        out.background = "white";
    }
    if (out.background == null)
        out.background = "white";
    delete out.backgroundSize;
    const objs = Array.isArray(out.objects) ? out.objects : [];
    out.objects = objs.filter(Boolean).map(fixObj);
    return out;
}
function createBackgroundImage(src) {
    return {
        type: "image",
        version: "5.4.1",
        originX: "left",
        originY: "top",
        left: 0,
        top: 0,
        width: 800,
        height: 800,
        fill: "rgb(0,0,0)",
        stroke: null,
        strokeWidth: 0,
        strokeDashArray: null,
        strokeLineCap: "butt",
        strokeDashOffset: 0,
        strokeLineJoin: "miter",
        strokeUniform: true,
        strokeMiterLimit: 4,
        scaleX: 1,
        scaleY: 1,
        angle: 0,
        flipX: false,
        flipY: false,
        opacity: 1,
        shadow: null,
        visible: true,
        backgroundColor: "",
        fillRule: "nonzero",
        paintFirst: "fill",
        globalCompositeOperation: "source-over",
        skewX: 0,
        skewY: 0,
        erasable: true,
        cropX: 0,
        cropY: 0,
        objectType: "BG",
        mode: "canvas",
        selectable: false,
        lockMovementX: true,
        lockMovementY: true,
        lockRotation: true,
        lockScalingX: false,
        lockScalingY: false,
        src: src,
        crossOrigin: null,
        filters: []
    };
}
function fixObj(o) {
    var _a;
    const rawObj = Object.assign({}, (o || {}));
    for (const k of Object.keys(rawObj)) {
        if (/^\s/.test(k)) {
            const v = rawObj[k];
            delete rawObj[k];
            rawObj[k.trim()] = v;
        }
    }
    const obj = {};
    obj.type = String(rawObj.type || "rect").toLowerCase();
    obj.version = "5.4.1";
    obj.originX = "center";
    obj.originY = "center";
    obj.left = num(rawObj.left, 0);
    obj.top = num(rawObj.top, 0);
    if (obj.type === "rect" || obj.type === "textbox" || obj.type === "image") {
        obj.width = num(rawObj.width, 50);
        obj.height = num(rawObj.height, 50);
    }
    obj.fill = rawObj.fill || "black";
    obj.stroke = rawObj.stroke || null;
    obj.strokeWidth = num(rawObj.strokeWidth, 0);
    obj.strokeDashArray = rawObj.strokeDashArray || null;
    obj.strokeLineCap = rawObj.strokeLineCap || "butt";
    obj.strokeDashOffset = num(rawObj.strokeDashOffset, 0);
    obj.strokeLineJoin = rawObj.strokeLineJoin || "miter";
    obj.strokeUniform = Boolean(rawObj.strokeUniform !== false);
    obj.strokeMiterLimit = num(rawObj.strokeMiterLimit, 4);
    obj.scaleX = num(rawObj.scaleX, 1);
    obj.scaleY = num(rawObj.scaleY, 1);
    obj.angle = num(rawObj.angle, 0);
    obj.flipX = Boolean(rawObj.flipX || false);
    obj.flipY = Boolean(rawObj.flipY || false);
    obj.opacity = num(rawObj.opacity, 1);
    obj.shadow = rawObj.shadow || null;
    obj.visible = rawObj.visible !== false;
    obj.skewX = num(rawObj.skewX, 0);
    obj.skewY = num(rawObj.skewY, 0);
    obj.selectable = rawObj.selectable !== false;
    obj.evented = rawObj.evented !== false;
    if (obj.stroke && typeof obj.stroke === "object")
        obj.stroke = rgbObjToStr(obj.stroke);
    if (obj.fill && typeof obj.fill === "object" && !obj.fill.type)
        obj.fill = rgbObjToStr(obj.fill);
    if (typeof obj.fill === "string" && (obj.fill.includes("gradient(") || obj.fill.includes("Gradient("))) {
        obj.fill = extractColorFromGradient(obj.fill);
    }
    if (typeof obj.fill === "string" && obj.fill.startsWith("url(")) {
        obj.fill = "#cccccc";
    }
    if (obj.fill && typeof obj.fill === "object" && obj.fill.type)
        obj.fill = normalizeGradient(obj.fill);
    if (typeof obj.shadow === "string" && !/rgba?\(/i.test(obj.shadow))
        obj.shadow = null;
    if (obj.type === "rect" || obj.type === "circle") {
        delete obj.text;
        delete obj.textStyle;
        delete obj.fontSize;
        delete obj.fontFamily;
        delete obj.textAlign;
        delete obj.lineHeight;
        delete obj.fontWeight;
        delete obj.fontStyle;
        delete obj.underline;
        delete obj.overline;
        delete obj.linethrough;
    }
    if (obj.type === "text")
        obj.type = "textbox";
    switch (obj.type) {
        case "rect":
        case "triangle":
            obj.width = num(obj.width, 100);
            obj.height = num(obj.height, 100);
            obj.fill = obj.fill || "#cccccc";
            obj.rx = num(obj.rx, 0); // border radius for rect
            obj.ry = num(obj.ry, 0);
            break;
        case "circle":
            obj.radius = num(obj.radius, 40);
            obj.fill = obj.fill || "#cccccc";
            obj.startAngle = num(obj.startAngle, 0);
            obj.endAngle = num(obj.endAngle, 360);
            break;
        case "line":
            obj.x1 = num(obj.x1, 0);
            obj.y1 = num(obj.y1, 0);
            obj.x2 = num(obj.x2, 100);
            obj.y2 = num(obj.y2, 0);
            obj.stroke = obj.stroke || "#000000";
            obj.strokeWidth = num(obj.strokeWidth, 1);
            break;
        case "polygon":
        case "polyline":
            obj.points = Array.isArray(obj.points)
                ? obj.points.map((p) => ({ x: num(p === null || p === void 0 ? void 0 : p.x, 0), y: num(p === null || p === void 0 ? void 0 : p.y, 0) }))
                : [{ x: 0, y: 0 }, { x: 50, y: 50 }, { x: 100, y: 0 }];
            obj.fill = obj.fill || "#cccccc";
            break;
        case "path":
            if (Array.isArray(obj.path))
                obj.path = obj.path.join(" ");
            if (typeof obj.path !== "string")
                obj.path = "M 0 0 L 100 0 L 100 100 Z";
            obj.fill = obj.fill || "#cccccc";
            break;
        case "textbox":
        case "text":
            obj.type = "textbox";
            obj.text = typeof obj.text === "string" ? obj.text : "Sample Text";
            obj.fontSize = num(obj.fontSize, 32);
            obj.fontFamily = obj.fontFamily || "'Helvetica Neue', 'Helvetica', 'Arial', sans-serif";
            obj.textAlign = obj.textAlign || "left";
            obj.lineHeight = num(obj.lineHeight, 1.2);
            obj.fill = obj.fill || "#000000";
            obj.fontWeight = obj.fontWeight || "normal";
            obj.fontStyle = obj.fontStyle || "normal";
            obj.underline = Boolean(obj.underline || false);
            obj.overline = Boolean(obj.overline || false);
            obj.linethrough = Boolean(obj.linethrough || false);
            obj.width = num(obj.width, 200);
            obj.height = num(obj.height, obj.fontSize * 1.5);
            break;
        case "image":
            obj.src = (typeof obj.src === "string" && /^https?:\/\//i.test(obj.src))
                ? obj.src
                : "https://via.placeholder.com/300x200";
            obj.crossOrigin = (_a = obj.crossOrigin) !== null && _a !== void 0 ? _a : "anonymous";
            obj.width = num(obj.width, 300);
            obj.height = num(obj.height, 200);
            obj.cropX = num(obj.cropX, 0);
            obj.cropY = num(obj.cropY, 0);
            obj.filters = obj.filters || [];
            break;
        case "group":
            obj.objects = Array.isArray(obj.objects) ? obj.objects.map(fixObj) : [];
            obj.width = num(obj.width, 100);
            obj.height = num(obj.height, 100);
            break;
        default:
            obj.type = "rect";
            obj.width = num(obj.width, 100);
            obj.height = num(obj.height, 100);
            obj.fill = obj.fill || "#cccccc";
            obj.rx = 0;
            obj.ry = 0;
    }
    if (typeof obj.angle !== "number")
        obj.angle = 0;
    if (typeof obj.left !== "number")
        obj.left = 0;
    if (typeof obj.top !== "number")
        obj.top = 0;
    if (typeof obj.scaleX !== "number")
        obj.scaleX = 1;
    if (typeof obj.scaleY !== "number")
        obj.scaleY = 1;
    if (typeof obj.opacity !== "number")
        obj.opacity = 1;
    cleanupInvalidProperties(obj);
    return obj;
}
function cleanupInvalidProperties(obj) {
    const invalidProps = [
        'textStyle', 'textBaseline', 'id', 'class', 'className', 'style', 'objectCaching', 'scale',
        'clipTo', 'borderColor', 'borderWidth', 'cornerColor', 'cornerSize', 'padding', 'lockUniScaling',
        'hasControls', 'hasBorders', 'hasRotatingPoint', 'perPixelTargetFind', 'active', 'selectionBackgroundColor',
        'gradientFill', 'roundedCorders', 'ogWidth', 'ogHeight', 'objectType', 'backgroundColor', 'fillRule',
        'paintFirst', 'globalCompositeOperation', 'erasable', 'lockMovementX', 'lockMovementY', 'lockRotation',
        'lockScalingX', 'lockScalingY'
    ];
    invalidProps.forEach(prop => {
        if (obj.hasOwnProperty(prop)) {
            delete obj[prop];
        }
    });
    if (obj.stroke === "none")
        obj.stroke = null;
    if (obj.fill === "none")
        obj.fill = null;
    if (obj.strokeWidth && obj.strokeWidth > 100)
        obj.strokeWidth = 5;
}
function safeParse(s) { try {
    return JSON.parse(s);
}
catch (_a) {
    return {};
} }
function num(v, d) {
    return typeof v === "number" ? v : (typeof v === "string" && !isNaN(+v) ? +v : d);
}
function rgbObjToStr(c) {
    const r = num(c.r, 0), g = num(c.g, 0), b = num(c.b, 0);
    const a = (c.a != null) ? +c.a : null;
    return a == null ? `rgb(${r},${g},${b})` : `rgba(${r},${g},${b},${a})`;
}
function normalizeGradient(g) {
    const type = (g.type === "linear" || g.type === "radial") ? g.type : "linear";
    const colorStops = Array.isArray(g.colorStops)
        ? g.colorStops.map((s) => ({
            offset: num(s.offset, 0),
            color: (typeof s.color === "object") ? rgbObjToStr(s.color) : (s.color || "#000")
        }))
        : [{ offset: 0, color: "#000" }, { offset: 1, color: "#fff" }];
    const coords = { x1: num(g.x1, 0), y1: num(g.y1, 0), x2: num(g.x2, 1), y2: num(g.y2, 0) };
    return Object.assign(Object.assign({ type }, coords), { colorStops });
}
function stripQuotes(s) { return s.replace(/^['"]|['"]$/g, ""); }
function extractColorFromGradient(gradientStr) {
    const colorMatch = gradientStr.match(/#[0-9a-fA-F]{6}|#[0-9a-fA-F]{3}|rgb\([^)]+\)|rgba\([^)]+\)/);
    return colorMatch ? colorMatch[0] : "#cccccc";
}
