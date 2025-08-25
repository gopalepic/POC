"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const generate_controller_1 = require("../Contollers/generate.controller");
const router = (0, express_1.Router)();
router.post("/generate", generate_controller_1.generateFabric);
exports.default = router;
