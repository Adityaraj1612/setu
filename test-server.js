// Simple test to check if server starts
import express from 'express';
const app = express();

app.use(express.json());

// Test weather endpoint
app.get('/api/weather', (req, res) => {
  console.log('Weather API called');
  res.json({
    location: 'Morinda, Punjab, IN',
    temperature: 25,
    condition: 'Partly Cloudy',
    description: 'partly cloudy',
    humidity: 68,
    windSpeed: 8,
    pressure: 1012,
    visibility: 12,
    coords: { lat: 30.7897, lng: 76.4026 }
  });
});

// Test disaster forecast endpoint
app.get('/api/live-disaster-forecast', (req, res) => {
  console.log('Disaster forecast API called');
  res.json({
    forecasts: [
      {
        id: 'forecast-1',
        location: 'Bay of Bengal',
        state: 'Odisha',
        type: 'Cyclone',
        severity: 'high',
        description: 'Category 3 cyclone expected',
        date: new Date().toISOString().split('T')[0],
        affected: 250000,
        lat: 20.9517,
        lng: 85.0985,
        weather: { temperature: 28, condition: 'Rain', humidity: 88, windSpeed: 65 }
      }
    ],
    stats: {
      activeDisasters: 4,
      responseTeams: 27,
      peopleAffected: 595000,
      aiPredictionAccuracy: 98
    }
  });
});

const port = 5000;
app.listen(port, () => {
  console.log(`✅ Test server running on port ${port}`);
  console.log(`🌐 Weather API: http://localhost:${port}/api/weather`);
  console.log(`🚨 Disaster API: http://localhost:${port}/api/live-disaster-forecast`);
});