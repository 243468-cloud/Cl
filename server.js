require('dotenv').config();
const express = require('express');
const cors = require('cors');
const setupSwagger = require('./docs/swagger');
const chatRoutes = require('./routes/chatRoutes');

const app = express();
const port = process.env.PORT || 3001;

// Middleware
app.use(cors({ origin: 'http://localhost:3000' }));
app.use(express.json());

// Documentación Swagger
setupSwagger(app);

// Rutas
app.use('/api', chatRoutes);

app.listen(port, () => {
  console.log(`Servidor Backend corriendo en http://localhost:${port}`);
  console.log(`Documentación disponible en http://localhost:${port}/api-docs`);
});
