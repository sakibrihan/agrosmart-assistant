import { Request, Response } from 'express';
import { getWeather } from '../services/weatherService.js';

export const getAdvisory = async (req: Request, res: Response) => {
  try {
    const location = req.query.location as string || "Unknown";
    const weather = await getWeather(location);

    // Tips are now generated in the frontend using geminiService
    // We just return the weather data and some default tips as fallback
    const mockTips = [
      "Ensure proper drainage in fields to prevent waterlogging.",
      "Monitor for pests as humidity levels are high.",
      "Plan irrigation schedules according to the forecast."
    ];

    res.json({
      weather,
      tips: mockTips
    });
  } catch (error) {
    console.error("Error fetching advisory:", error);
    res.status(500).json({ error: "Failed to fetch advisory" });
  }
};

export const getForecastData = async (req: Request, res: Response) => {
  try {
    const location = req.query.location as string || "Unknown";
    const { getForecast } = await import('../services/weatherService.js');
    const forecast = await getForecast(location);
    res.json(forecast);
  } catch (error) {
    console.error("Error fetching forecast:", error);
    res.status(500).json({ error: "Failed to fetch forecast" });
  }
};
