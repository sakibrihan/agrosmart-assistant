import { Router } from 'express';
import { getAdvisory, getForecastData } from '../controllers/advisory.controller.js';

const router = Router();

router.get('/', getAdvisory);
router.get('/forecast', getForecastData);

export default router;
