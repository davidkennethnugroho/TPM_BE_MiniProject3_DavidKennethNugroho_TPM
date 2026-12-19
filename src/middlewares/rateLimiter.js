const rateLimit = require('express-rate-limit');

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    message: 'Terlalu banyak percobaan autentikasi. Silakan coba lagi setelah 15 menit.'
  }
});

module.exports = { authLimiter };
