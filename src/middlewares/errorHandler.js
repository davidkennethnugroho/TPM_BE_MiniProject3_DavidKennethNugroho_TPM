const multer = require('multer');

function errorHandler(err, req, res, next) {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ message: 'Ukuran file maksimal 2 MB.' });
    }
    return res.status(400).json({ message: err.message });
  }

  if (err && err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Format JSON pada request body tidak valid.' });
  }

  if (err && err.code === 'P2002') {
    return res.status(409).json({ message: 'Data sudah terdaftar.' });
  }

  if (err && err.code === 'P2003') {
    return res.status(400).json({ message: 'Referensi data terkait tidak ditemukan.' });
  }

  if (err && err.code === 'P2025') {
    return res.status(404).json({ message: 'Data tidak ditemukan.' });
  }

  const statusCode = err.statusCode || 500;
  return res.status(statusCode).json({
    message: statusCode === 500 ? 'Internal Server Error' : err.message
  });
}

module.exports = errorHandler;
