// Mock weather service - in a real app, this would call OpenWeatherMap or similar
export const getWeather = async (location: string) => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 500));

  // Randomize slightly for demo purposes
  const conditions = ['Sunny', 'Cloudy', 'Rainy', 'Windy'];
  const condition = conditions[Math.floor(Math.random() * conditions.length)];
  
  return {
    condition,
    temperature: 20 + Math.floor(Math.random() * 15), // 20-35°C
    humidity: 40 + Math.floor(Math.random() * 40),    // 40-80%
    windSpeed: 5 + Math.floor(Math.random() * 20),     // 5-25 km/h
    feelsLike: 22 + Math.floor(Math.random() * 12),
    uvIndex: Math.floor(Math.random() * 11),
    visibility: 5 + Math.floor(Math.random() * 10),
    pressure: 1000 + Math.floor(Math.random() * 20),
    location
  };
};

export const getForecast = async (location: string) => {
  await new Promise(resolve => setTimeout(resolve, 800));
  
  const conditions = ['Sunny', 'Cloudy', 'Rainy', 'Windy'];
  const forecast = [];
  const today = new Date();

  for (let i = 0; i < 7; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() + i);
    
    forecast.push({
      date: date.toISOString().split('T')[0],
      day: date.toLocaleDateString('en-US', { weekday: 'short' }),
      condition: conditions[Math.floor(Math.random() * conditions.length)],
      maxTemp: 28 + Math.floor(Math.random() * 8),
      minTemp: 18 + Math.floor(Math.random() * 6),
      humidity: 40 + Math.floor(Math.random() * 40),
      rainChance: Math.floor(Math.random() * 100)
    });
  }

  return forecast;
};
