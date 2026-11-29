process.env.JWT_SECRET = 'test_secret_for_jest_only_do_not_use_in_production';
process.env.NODE_ENV = 'test';
process.env.CLIENT_ORIGIN = 'http://localhost:5173';

const mongoose = require('mongoose');
mongoose.set('strictQuery', true);