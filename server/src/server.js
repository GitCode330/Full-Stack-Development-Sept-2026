require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/db');

const PORT = process.env.PORT || 5000;

(async () => {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`   Health:  http://localhost:${PORT}/api/health`);
    console.log(`   Register: POST http://localhost:${PORT}/api/auth/register`);
    console.log(`   Login:    POST http://localhost:${PORT}/api/auth/login`);
  });
})();