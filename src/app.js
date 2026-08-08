const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const swaggerUi = require('swagger-ui-express');
const path = require('path');

const config = require('./config');
const routes = require('./routes');
const swaggerSpec = require('./docs/swagger');
const { requestLogger } = require('./middlewares/requestLogger');
const { globalErrorHandler } = require('./middlewares/errorHandler');
const { NotFoundError } = require('./utils/errors');
const { successResponse } = require('./utils/responseFormatter');

const app = express();

// Security & Body parsing
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

if (config.env === 'development') {
  app.use(morgan('dev'));
}

// Request timing & UUID middleware
app.use(requestLogger);

// Serve Static Frontend Dashboard
app.use(express.static(path.join(__dirname, '../public/dashboard')));

const serveDashboard = (req, res) => {
  const indexPath = path.join(__dirname, '../public/dashboard/index.html');
  res.sendFile(indexPath, (err) => {
    if (err && !res.headersSent) {
      return successResponse(
        res,
        {
          appName: config.appName,
          status: 'UP',
          endpoints: {
            health: '/health',
            docs: '/api-docs',
            api: '/api/v1',
          },
        },
        'Platform API Gateway Service is running'
      );
    }
  });
};

app.get('/', serveDashboard);
app.get('/dashboard', serveDashboard);

// Swagger API Documentation
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// System Health Check Endpoint
app.get('/health', (req, res) => {
  return successResponse(res, {
    status: 'UP',
    uptime_seconds: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
    environment: config.env,
  }, 'Platform API Gateway Service Healthy');
});

// Mount Main API Routes (/api/v1)
app.use('/api/v1', routes);

// 404 Handler
app.use((req, res, next) => {
  next(new NotFoundError(`Route ${req.method} ${req.originalUrl} not found`));
});

// Central Global Error Handler
app.use(globalErrorHandler);

module.exports = app;
