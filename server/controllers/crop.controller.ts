import { Request, Response } from 'express';
import { predictCrops } from '../services/dbService.js';

export const getRecommendations = async (req: Request, res: Response) => {
  try {
    const { soilType, season, location, landSize } = req.body;

    // Offline mode or fallback to local database prediction
    console.log(`Using local database prediction`);
    const predictions = predictCrops(soilType, season, location, Number(landSize));
    return res.json(predictions);

  } catch (error) {
    console.error("Error generating crop recommendations:", error);
    res.status(500).json({ error: "Failed to generate recommendations" });
  }
};
