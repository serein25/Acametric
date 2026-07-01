import express from 'express';
import cors from 'cors';
import { parseMoodleICS } from './parser';

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'AcaMetric server is running' });
});

// Parse ICS endpoint
app.post('/api/parse-ics', (req, res) => {
  try {
    const { icsData } = req.body;
    
    if (!icsData) {
      return res.status(400).json({ error: 'ICS data is required' });
    }

    const parsedTasks = parseMoodleICS(icsData);
    
    res.json({
      success: true,
      tasks: parsedTasks,
      count: parsedTasks.length
    });
  } catch (error) {
    console.error('Error parsing ICS:', error);
    res.status(500).json({ 
      error: 'Failed to parse ICS file',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

app.listen(PORT, () => {
  console.log(`AcaMetric server running on port ${PORT}`);
});
