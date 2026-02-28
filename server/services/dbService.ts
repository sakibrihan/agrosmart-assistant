import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.join(__dirname, '../../database.db');

const db = new Database(dbPath);

// Initialize Database
export const initDb = () => {
  db.exec(`
    CREATE TABLE IF NOT EXISTS crop_data (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      soil_type TEXT NOT NULL,
      season TEXT NOT NULL,
      location TEXT,
      land_size_min INTEGER,
      land_size_max INTEGER,
      crop_name TEXT NOT NULL,
      yield_range TEXT NOT NULL,
      profit_range TEXT NOT NULL,
      reason TEXT NOT NULL,
      difficulty TEXT NOT NULL
    )
  `);

  // Check if data exists, if not, seed it
  const count = db.prepare('SELECT count(*) as count FROM crop_data').get() as { count: number };
  if (count.count === 0) {
    console.log("Seeding database with initial training data...");
    seedData();
  }
};

const seedData = () => {
  const insert = db.prepare(`
    INSERT INTO crop_data (soil_type, season, location, land_size_min, land_size_max, crop_name, yield_range, profit_range, reason, difficulty)
    VALUES (@soilType, @season, @location, @landMin, @landMax, @cropName, @yield, @profit, @reason, @difficulty)
  `);

  const trainingData = [
    // Kharif - Clay
    { soilType: 'Clay', season: 'Kharif', location: 'Punjab', landMin: 1, landMax: 100, cropName: 'Rice (Paddy)', yield: '25-30 quintals/acre', profit: '₹25,000 - ₹35,000', reason: 'Clay soil holds water well, perfect for paddy.', difficulty: 'Medium' },
    { soilType: 'Clay', season: 'Kharif', location: 'General', landMin: 1, landMax: 100, cropName: 'Sugarcane', yield: '300-400 quintals/acre', profit: '₹60,000 - ₹80,000', reason: 'High water retention of clay supports sugarcane growth.', difficulty: 'Hard' },
    
    // Kharif - Sandy
    { soilType: 'Sandy', season: 'Kharif', location: 'Rajasthan', landMin: 1, landMax: 100, cropName: 'Bajra (Pearl Millet)', yield: '12-15 quintals/acre', profit: '₹10,000 - ₹15,000', reason: 'Sandy soil drains well and Bajra is drought resistant.', difficulty: 'Easy' },
    { soilType: 'Sandy', season: 'Kharif', location: 'General', landMin: 1, landMax: 100, cropName: 'Groundnut', yield: '10-12 quintals/acre', profit: '₹20,000 - ₹30,000', reason: 'Loose sandy soil allows pegs to penetrate easily.', difficulty: 'Medium' },

    // Kharif - Loamy
    { soilType: 'Loamy', season: 'Kharif', location: 'General', landMin: 1, landMax: 100, cropName: 'Cotton', yield: '8-12 quintals/acre', profit: '₹30,000 - ₹45,000', reason: 'Loamy soil provides good drainage and aeration for cotton.', difficulty: 'Hard' },
    { soilType: 'Loamy', season: 'Kharif', location: 'General', landMin: 1, landMax: 100, cropName: 'Maize', yield: '20-25 quintals/acre', profit: '₹15,000 - ₹22,000', reason: 'Maize thrives in well-drained loamy soils.', difficulty: 'Easy' },

    // Kharif - Black
    { soilType: 'Black', season: 'Kharif', location: 'Maharashtra', landMin: 1, landMax: 100, cropName: 'Cotton', yield: '10-14 quintals/acre', profit: '₹35,000 - ₹50,000', reason: 'Black soil (Regur) is famous for high cotton yields.', difficulty: 'Medium' },
    { soilType: 'Black', season: 'Kharif', location: 'General', landMin: 1, landMax: 100, cropName: 'Soybean', yield: '8-10 quintals/acre', profit: '₹18,000 - ₹25,000', reason: 'Retains moisture well which helps soybean pods fill.', difficulty: 'Easy' },

    // Rabi - Clay
    { soilType: 'Clay', season: 'Rabi', location: 'General', landMin: 1, landMax: 100, cropName: 'Wheat', yield: '18-22 quintals/acre', profit: '₹15,000 - ₹20,000', reason: 'Clay loam is ideal for wheat root anchorage.', difficulty: 'Easy' },
    
    // Rabi - Sandy
    { soilType: 'Sandy', season: 'Rabi', location: 'General', landMin: 1, landMax: 100, cropName: 'Mustard', yield: '6-8 quintals/acre', profit: '₹20,000 - ₹25,000', reason: 'Mustard requires less water and grows well in light soils.', difficulty: 'Medium' },
    
    // Rabi - Loamy
    { soilType: 'Loamy', season: 'Rabi', location: 'General', landMin: 1, landMax: 100, cropName: 'Chickpea', yield: '8-10 quintals/acre', profit: '₹18,000 - ₹22,000', reason: 'Loamy soil prevents waterlogging which damages chickpeas.', difficulty: 'Easy' },
    { soilType: 'Loamy', season: 'Rabi', location: 'General', landMin: 1, landMax: 100, cropName: 'Potato', yield: '80-100 quintals/acre', profit: '₹40,000 - ₹60,000', reason: 'Loose loamy soil allows tubers to expand freely.', difficulty: 'Medium' },

    // Zaid - General
    { soilType: 'Sandy', season: 'Zaid', location: 'General', landMin: 1, landMax: 100, cropName: 'Watermelon', yield: '150-200 quintals/acre', profit: '₹50,000 - ₹70,000', reason: 'Sandy riverbeds are classic for watermelon cultivation.', difficulty: 'Medium' },
    { soilType: 'Loamy', season: 'Zaid', location: 'General', landMin: 1, landMax: 100, cropName: 'Cucumber', yield: '80-100 quintals/acre', profit: '₹30,000 - ₹40,000', reason: 'Fast growing summer crop suitable for loamy soils.', difficulty: 'Easy' }
  ];

  const insertMany = db.transaction((data) => {
    for (const item of data) insert.run(item);
  });

  insertMany(trainingData);
  console.log("Database seeded successfully.");
};

// "Machine Learning" Prediction Logic (Rule-based / Nearest Neighbor)
export const predictCrops = (soilType: string, season: string, location: string, landSize: number) => {
  // 1. Exact Match (Supervised Learning: Classification based on features)
  let stmt = db.prepare(`
    SELECT crop_name as name, yield_range as yield, profit_range as profit, reason, difficulty
    FROM crop_data 
    WHERE soil_type = ? COLLATE NOCASE 
    AND season = ? COLLATE NOCASE
  `);
  
  let results = stmt.all(soilType, season);

  // 2. If no exact match (e.g., specific location logic could be added here), fallback to partial match
  if (results.length === 0) {
    // Fallback: Match just season
    stmt = db.prepare(`
      SELECT crop_name as name, yield_range as yield, profit_range as profit, reason, difficulty
      FROM crop_data 
      WHERE season = ? COLLATE NOCASE
      LIMIT 3
    `);
    results = stmt.all(season);
  }

  // 3. If still no results, return generic fallback
  if (results.length === 0) {
    return [
      { name: "Millets", yield: "10-12 quintals/acre", profit: "₹10,000 - ₹15,000", reason: "Hardy crop suitable for various conditions.", difficulty: "Easy" }
    ];
  }

  return results;
};
