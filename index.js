const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const db = require('./models');
const { errorHandler } = require('./middleware/errorHandler');

const app = express();

// Middleware
app.use(helmet());
app.use(cors({
  origin: (process.env.CORS_ORIGIN || 'http://localhost:3000,http://localhost:3001').split(','),
  credentials: true
}));
app.use(morgan('combined'));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'Singh Multi Specialist Hospital - API',
    timestamp: new Date().toISOString()
  });
});

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/users', require('./routes/users'));
app.use('/api/doctors', require('./routes/doctors'));
app.use('/api/patients', require('./routes/patients'));
app.use('/api/treatments', require('./routes/treatments'));
app.use('/api/reports', require('./routes/reports'));
app.use('/api/lab-tests', require('./routes/labTests'));
app.use('/api/inventory', require('./routes/inventory'));
app.use('/api/ambulances', require('./routes/ambulances'));
app.use('/api/emergencies', require('./routes/emergencies'));
app.use('/api/roles', require('./routes/roles'));
app.use('/api/public', require('./routes/publicAppointments'));
app.use('/api/chat', require('./routes/chat'));

// 404 handler
app.use((req, res) => {
  res.status(404).json({ 
    success: false,
    message: 'Route not found',
    path: req.path,
    method: req.method
  });
});

// Error handling middleware
app.use(errorHandler);

const PORT = process.env.PORT || 3000;

// Sync database and start server
db.sequelize.sync({ force: false }).then(() => {
  console.log('Database synced successfully');
  app.listen(PORT, () => {
    console.log(`🏥 Hospital Management System API running on port ${PORT}`);
    console.log(`🔗 API: http://localhost:${PORT}`);
    console.log(`📚 Health: http://localhost:${PORT}/health`);
  });
}).catch((error) => {
  console.error('Unable to sync database:', error);
  process.exit(1);
});
