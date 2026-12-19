const fs = require('fs');
const path = require('path');
const prisma = require('../utils/prismaClient');
const { uploadsDir } = require('../config/multer');

function removeStoredFile(storedPath) {
  if (!storedPath) return;
  const filename = path.basename(storedPath);
  const resolved = path.resolve(uploadsDir, filename);
  if (!resolved.startsWith(uploadsDir + path.sep)) return;
  if (fs.existsSync(resolved)) {
    fs.unlinkSync(resolved);
  }
}

function toPublicPath(file) {
  if (!file) return null;
  return `uploads/${file.filename}`;
}

function parsePositiveInt(value) {
  const num = Number(value);
  if (!Number.isInteger(num) || num <= 0) return null;
  return num;
}

async function getCategories(req, res, next) {
  try {
    const categories = await prisma.category.findMany({
      orderBy: { id: 'asc' },
      include: {
        _count: {
          select: { items: true }
        }
      }
    });
    return res.status(200).json(categories);
  } catch (err) {
    return next(err);
  }
}

async function getItems(req, res, next) {
  try {
    const items = await prisma.item.findMany({
      orderBy: { id: 'desc' },
      include: {
        category: {
          select: { id: true, name: true }
        },
        user: {
          select: { id: true, email: true }
        }
      }
    });
    return res.status(200).json(items);
  } catch (err) {
    return next(err);
  }
}

async function getItemById(req, res, next) {
  try {
    const id = parsePositiveInt(req.params.id);
    if (!id) {
      return res.status(400).json({ message: 'ID item tidak valid.' });
    }

    const item = await prisma.item.findUnique({
      where: { id },
      include: {
        category: {
          select: { id: true, name: true }
        },
        user: {
          select: { id: true, email: true }
        }
      }
    });

    if (!item) {
      return res.status(404).json({ message: 'Item tidak ditemukan.' });
    }

    return res.status(200).json(item);
  } catch (err) {
    return next(err);
  }
}

async function createItem(req, res, next) {
  try {
    const { title, genre, rating, categoryId } = req.body || {};

    if (!title || !genre || rating === undefined || categoryId === undefined) {
      removeStoredFile(req.file ? req.file.filename : null);
      return res.status(400).json({
        message: 'Field title, genre, rating, dan categoryId wajib diisi.'
      });
    }

    const parsedRating = Number(rating);
    if (!Number.isFinite(parsedRating) || parsedRating < 0 || parsedRating > 10) {
      removeStoredFile(req.file ? req.file.filename : null);
      return res.status(400).json({ message: 'Rating harus berupa angka antara 0 dan 10.' });
    }

    const parsedCategoryId = parsePositiveInt(categoryId);
    if (!parsedCategoryId) {
      removeStoredFile(req.file ? req.file.filename : null);
      return res.status(400).json({ message: 'categoryId harus berupa angka bulat positif.' });
    }

    const category = await prisma.category.findUnique({
      where: { id: parsedCategoryId }
    });
    if (!category) {
      removeStoredFile(req.file ? req.file.filename : null);
      return res.status(400).json({ message: 'Kategori tidak ditemukan.' });
    }

    const item = await prisma.item.create({
      data: {
        title: String(title).trim(),
        genre: String(genre).trim(),
        rating: parsedRating,
        image: toPublicPath(req.file),
        categoryId: parsedCategoryId,
        userId: req.user.userId
      },
      include: {
        category: {
          select: { id: true, name: true }
        },
        user: {
          select: { id: true, email: true }
        }
      }
    });

    return res.status(201).json(item);
  } catch (err) {
    removeStoredFile(req.file ? req.file.filename : null);
    return next(err);
  }
}

async function updateItem(req, res, next) {
  try {
    const id = parsePositiveInt(req.params.id);
    if (!id) {
      removeStoredFile(req.file ? req.file.filename : null);
      return res.status(400).json({ message: 'ID item tidak valid.' });
    }

    const existing = await prisma.item.findUnique({
      where: { id }
    });

    if (!existing) {
      removeStoredFile(req.file ? req.file.filename : null);
      return res.status(404).json({ message: 'Item tidak ditemukan.' });
    }

    if (existing.userId !== req.user.userId) {
      removeStoredFile(req.file ? req.file.filename : null);
      return res.status(403).json({
        message: 'Forbidden: Anda tidak memiliki akses untuk mengubah item ini.'
      });
    }

    const { title, genre, rating, categoryId } = req.body || {};

    let nextRating = existing.rating;
    if (rating !== undefined && rating !== '') {
      const parsedRating = Number(rating);
      if (!Number.isFinite(parsedRating) || parsedRating < 0 || parsedRating > 10) {
        removeStoredFile(req.file ? req.file.filename : null);
        return res.status(400).json({ message: 'Rating harus berupa angka antara 0 dan 10.' });
      }
      nextRating = parsedRating;
    }

    let nextCategoryId = existing.categoryId;
    if (categoryId !== undefined && categoryId !== '') {
      const parsedCategoryId = parsePositiveInt(categoryId);
      if (!parsedCategoryId) {
        removeStoredFile(req.file ? req.file.filename : null);
        return res.status(400).json({ message: 'categoryId harus berupa angka bulat positif.' });
      }
      const category = await prisma.category.findUnique({
        where: { id: parsedCategoryId }
      });
      if (!category) {
        removeStoredFile(req.file ? req.file.filename : null);
        return res.status(400).json({ message: 'Kategori tidak ditemukan.' });
      }
      nextCategoryId = parsedCategoryId;
    }

    const nextImage = req.file ? toPublicPath(req.file) : existing.image;

    const updated = await prisma.item.update({
      where: { id },
      data: {
        title: title !== undefined && String(title).trim() !== '' ? String(title).trim() : existing.title,
        genre: genre !== undefined && String(genre).trim() !== '' ? String(genre).trim() : existing.genre,
        rating: nextRating,
        categoryId: nextCategoryId,
        image: nextImage
      },
      include: {
        category: {
          select: { id: true, name: true }
        },
        user: {
          select: { id: true, email: true }
        }
      }
    });

    if (req.file && existing.image) {
      removeStoredFile(existing.image);
    }

    return res.status(200).json(updated);
  } catch (err) {
    removeStoredFile(req.file ? req.file.filename : null);
    return next(err);
  }
}

async function deleteItem(req, res, next) {
  try {
    const id = parsePositiveInt(req.params.id);
    if (!id) {
      return res.status(400).json({ message: 'ID item tidak valid.' });
    }

    const existing = await prisma.item.findUnique({
      where: { id }
    });

    if (!existing) {
      return res.status(404).json({ message: 'Item tidak ditemukan.' });
    }

    if (existing.userId !== req.user.userId) {
      return res.status(403).json({
        message: 'Forbidden: Anda tidak memiliki akses untuk menghapus item ini.'
      });
    }

    await prisma.item.delete({
      where: { id }
    });

    if (existing.image) {
      removeStoredFile(existing.image);
    }

    return res.status(200).json({ message: 'Item berhasil dihapus.' });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getCategories,
  getItems,
  getItemById,
  createItem,
  updateItem,
  deleteItem
};
