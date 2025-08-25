import { Router } from "express";
import { generateFabric } from "../Contollers/generate.controller";

const router = Router();

router.post("/generate", generateFabric);

export default router;