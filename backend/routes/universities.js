const express = require('express');
const { body, validationResult, query } = require('express-validator');
const University = require('../models/University');
const Program = require('../models/Program');
const { auth, adminAuth, universityAdminAuth } = require('../middleware/auth');

const router = express.Router();

// Get all universities with filtering and pagination
router.get('/', [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('search').optional().trim(),
  query('type').optional().isIn(['Улсын', 'Хувийн', 'Хамтарсан']),
  query('city').optional().trim(),
  query('sortBy').optional().isIn(['name', 'establishedYear', 'ranking.national'])
], async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Build filter object
    const filter = { isActive: true };

    if (req.query.search) {
      filter.$text = { $search: req.query.search };
    }

    if (req.query.type) {
      filter.type = req.query.type;
    }

    if (req.query.city) {
      filter['location.city'] = new RegExp(req.query.city, 'i');
    }

    // Build sort object
    let sort = {};
    if (req.query.sortBy) {
      sort[req.query.sortBy] = 1;
    } else {
      sort.name = 1;
    }

    const universities = await University.find(filter)
      .populate('programs', 'name code degree')
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .select('-createdBy -updatedAt');

    const total = await University.countDocuments(filter);

    res.json({
      universities,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: limit
      }
    });

  } catch (error) {
    console.error('Сургуулиудыг авах алдаа:', error);
    res.status(500).json({
      message: 'Серверийн алдаа'
    });
  }
});

// Get single university by ID
router.get('/:id', async (req, res) => {
  try {
    const university = await University.findById(req.params.id)
      .populate({
        path: 'programs',
        match: { isActive: true },
        select: 'name code degree duration language tuition'
      });

    if (!university || !university.isActive) {
      return res.status(404).json({
        message: 'Сургууль олдсонгүй'
      });
    }

    res.json({ university });
  } catch (error) {
    console.error('Сургууль авах алдаа:', error);
    res.status(500).json({
      message: 'Серверийн алдаа'
    });
  }
});

// Create new university (Admin only)
router.post('/', adminAuth, [
  body('name').trim().notEmpty().withMessage('Сургуулийн нэр заавал оруулах ёстой'),
  body('type').isIn(['Улсын', 'Хувийн', 'Хамтарсан']).withMessage('Зөв төрөл сонгоно уу'),
  body('location.city').trim().notEmpty().withMessage('Хот заавал оруулах ёстой'),
  body('contact.email').optional().isEmail().withMessage('Зөв имэйл оруулна уу')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Оруулсан мэдээлэл буруу байна',
        errors: errors.array()
      });
    }

    const universityData = {
      ...req.body,
      createdBy: req.userId
    };

    const university = new University(universityData);
    await university.save();

    res.status(201).json({
      message: 'Сургууль амжилттай үүсгэгдлээ',
      university
    });

  } catch (error) {
    console.error('Сургууль үүсгэх алдаа:', error);
    res.status(500).json({
      message: 'Серверийн алдаа'
    });
  }
});

// Update university (Admin or University Admin)
router.put('/:id', universityAdminAuth, [
  body('name').optional().trim().notEmpty(),
  body('type').optional().isIn(['Улсын', 'Хувийн', 'Хамтарсан']),
  body('contact.email').optional().isEmail()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Оруулсан мэдээлэл буруу байна',
        errors: errors.array()
      });
    }

    const university = await University.findById(req.params.id);
    if (!university) {
      return res.status(404).json({
        message: 'Сургууль олдсонгүй'
      });
    }

    // Check if user has permission to edit this university
    if (req.user.role === 'university_admin' && university.createdBy.toString() !== req.userId) {
      return res.status(403).json({
        message: 'Энэ сургуулийг засах эрх байхгүй'
      });
    }

    const allowedUpdates = [
      'name', 'nameEn', 'type', 'location', 'contact', 'description',
      'establishedYear', 'accreditation', 'ranking', 'facilities',
      'images', 'admissionRequirements', 'statistics'
    ];

    const updates = {};
    Object.keys(req.body).forEach(key => {
      if (allowedUpdates.includes(key)) {
        updates[key] = req.body[key];
      }
    });

    const updatedUniversity = await University.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    );

    res.json({
      message: 'Сургуулийн мэдээлэл амжилттай шинэчлэгдлээ',
      university: updatedUniversity
    });

  } catch (error) {
    console.error('Сургууль шинэчлэх алдаа:', error);
    res.status(500).json({
      message: 'Серверийн алдаа'
    });
  }
});

// Delete university (Admin only)
router.delete('/:id', adminAuth, async (req, res) => {
  try {
    const university = await University.findById(req.params.id);
    if (!university) {
      return res.status(404).json({
        message: 'Сургууль олдсонгүй'
      });
    }

    // Soft delete
    university.isActive = false;
    await university.save();

    res.json({
      message: 'Сургууль амжилттай устгагдлаа'
    });

  } catch (error) {
    console.error('Сургууль устгах алдаа:', error);
    res.status(500).json({
      message: 'Серверийн алдаа'
    });
  }
});

// Get university programs
router.get('/:id/programs', [
  query('degree').optional().isIn(['Бакалавр', 'Магистр', 'Доктор', 'Диплом']),
  query('faculty').optional().trim(),
  query('language').optional().isIn(['Монгол', 'Англи', 'Орос', 'Хятад', 'Холимог'])
], async (req, res) => {
  try {
    const university = await University.findById(req.params.id);
    if (!university || !university.isActive) {
      return res.status(404).json({
        message: 'Сургууль олдсонгүй'
      });
    }

    const filter = { university: req.params.id, isActive: true };

    if (req.query.degree) {
      filter.degree = req.query.degree;
    }

    if (req.query.faculty) {
      filter.faculty = new RegExp(req.query.faculty, 'i');
    }

    if (req.query.language) {
      filter.language = req.query.language;
    }

    const programs = await Program.find(filter)
      .select('name code degree duration language tuition admissionRequirements capacity')
      .sort({ name: 1 });

    res.json({ programs });

  } catch (error) {
    console.error('Сургуулийн мэргэжлүүдийг авах алдаа:', error);
    res.status(500).json({
      message: 'Серверийн алдаа'
    });
  }
});

module.exports = router;
