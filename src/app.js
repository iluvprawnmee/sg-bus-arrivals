const path = require('path');
const express = require('express');
const busArrivalRoutes = require('./routes/busArrival.routes');
const errorHandler = require('./middleware/errorHandler');

const app = express();

app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));
app.get('/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api/bus-arrival', busArrivalRoutes);

app.use(errorHandler);

module.exports = app;
