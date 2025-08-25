import dotenv from "dotenv";
dotenv.config(); // Load .env FIRST before any other imports

import express, { Router, Request, Response } from "express";
import cors from "cors";
import GrokGeneration from "./routes/generation.route";
const app = express();

const PORT = process.env.PORT ;

// Add CORS middleware BEFORE other middleware
app.use(cors({
  origin: ['http://localhost:5173', ], // Allow frontend
  credentials: true
}));

app.use(express.json());

app.use('/api/', GrokGeneration);


app.get('/', (_req, res) => {
  res.send('SERVER IS RUNNING');
});


app.listen(PORT, () => {
  console.log(`🚀 Server is running on port ${PORT}`);

});
