'use strict';

require('dotenv').config();

const express = require('express');
const sentry = require('./sentry');
const productsRouter = require('./routes/products');
const ordersRouter = require('./routes/orders');
const { appErrorHandler } = require('./middleware/errorHandler');

const app = express();
sentry.init(app);

app.use(express.json());

app.get('/health', (_req, res) => res.json({ status: 'ok' }));
app.use('/api/products', productsRouter);
app.use('/api/orders', ordersRouter);

// Sentry error handler must come before the app error handler.
app.use(sentry.errorHandler());
app.use(appErrorHandler);

const PORT = process.env.PORT ?? 3000;
app.listen(PORT, () => console.log(`Albaraka Supplies API listening on port ${PORT}`));

module.exports = app;
