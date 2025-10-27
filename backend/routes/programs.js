const express = require('express');
const { body, validationResult, query } = require('express-validator');
const Program = require('../models/Program');
const University = require('../models/University');
const { auth, adminAuth, universityAdminAuth } = require('../middleware/auth');

const router = express.Router();

// Get all programs with filtering and pagination
router.get('/', [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('search').optional().trim(),
  query('university').optional().isMongoId(),
  query('degree').optional().isIn(['Бакалавр', 'Магистр', 'Доктор', 'Диплом']),
  query('faculty').optional().trim(),
  query('language').optional().isIn(['Монгол', 'Англи', 'Орос', 'Хятад', 'Холимог']),
  query('sortBy').optional().isIn(['name', 'duration', 'tuition.domestic'])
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

    if (req.query.university) {
      filter.university = req.query.university;
    }

    if (req.query.degree) {
      filter.degree = req.query.degree;
    }

    if (req.query.faculty) {
      filter.faculty = new RegExp(req.query.faculty, 'i');
    }

    if (req.query.language) {
      filter.language = req.query.language;
    }

    // Build sort object
    let sort = {};
    if (req.query.sortBy) {
      sort[req.query.sortBy] = 1;
    } else {
      sort.name = 1;
    }

    const programs = await Program.find(filter)
      .populate('university', 'name type location.city')
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .select('-createdBy -updatedAt');

    const total = await Program.countDocuments(filter);

    res.json({
      programs,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: limit
      }
    });

  } catch (error) {
    console.error('Мэргэжлүүдийг авах алдаа:', error);
    res.status(500).json({
      message: 'Серверийн алдаа'
    });
  }
});

// Get single program by ID
router.get('/:id', async (req, res) => {
  try {
    const program = await Program.findById(req.params.id)
      .populate('university', 'name type location contact accreditation');

    if (!program || !program.isActive) {
      return res.status(404).json({
        message: 'Мэргэжил олдсонгүй'
      });
    }

    res.json({ program });
  } catch (error) {
    console.error('Мэргэжил авах алдаа:', error);
    res.status(500).json({
      message: 'Серверийн алдаа'
    });
  }
});

// Create new program (Admin or University Admin)
router.post('/', universityAdminAuth, [
  body('name').trim().notEmpty().withMessage('Мэргэжлийн нэр заавал оруулах ёстой'),
  body('code').trim().notEmpty().withMessage('Мэргэжлийн код заавал оруулах ёстой'),
  body('university').isMongoId().withMessage('Сургууль заавал сонгох ёстой'),
  body('faculty').trim().notEmpty().withMessage('Факультет заавал оруулах ёстой'),
  body('degree').isIn(['Бакалавр', 'Магистр', 'Доктор', 'Диплом']).withMessage('Зөв зэрэг сонгоно уу'),
  body('duration').isInt({ min: 1, max: 10 }).withMessage('Суралцах хугацаа 1-10 жил байх ёстой')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Оруулсан мэдээлэл буруу байна',
        errors: errors.array()
      });
    }

    // Check if university exists
    const university = await University.findById(req.body.university);
    if (!university || !university.isActive) {
      return res.status(400).json({
        message: 'Сонгосон сургууль олдсонгүй'
      });
    }

    // Check if user has permission to add programs to this university
    if (req.user.role === 'university_admin' && university.createdBy.toString() !== req.userId) {
      return res.status(403).json({
        message: 'Энэ сургуульд мэргэжил нэмэх эрх байхгүй'
      });
    }

    const programData = {
      ...req.body,
      createdBy: req.userId
    };

    const program = new Program(programData);
    await program.save();

    // Add program to university
    university.programs.push(program._id);
    await university.save();

    res.status(201).json({
      message: 'Мэргэжил амжилттай үүсгэгдлээ',
      program
    });

  } catch (error) {
    console.error('Мэргэжил үүсгэх алдаа:', error);
    res.status(500).json({
      message: 'Серверийн алдаа'
    });
  }
});

// Update program (Admin or University Admin)
router.put('/:id', universityAdminAuth, [
  body('name').optional().trim().notEmpty(),
  body('degree').optional().isIn(['Бакалавр', 'Магистр', 'Доктор', 'Диплом']),
  body('duration').optional().isInt({ min: 1, max: 10 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Оруулсан мэдээлэл буруу байна',
        errors: errors.array()
      });
    }

    const program = await Program.findById(req.params.id).populate('university');
    if (!program) {
      return res.status(404).json({
        message: 'Мэргэжил олдсонгүй'
      });
    }

    // Check if user has permission to edit this program
    if (req.user.role === 'university_admin' && program.university.createdBy.toString() !== req.userId) {
      return res.status(403).json({
        message: 'Энэ мэргэжлийг засах эрх байхгүй'
      });
    }

    const allowedUpdates = [
      'name', 'nameEn', 'faculty', 'degree', 'duration', 'language',
      'description', 'curriculum', 'admissionRequirements', 'tuition',
      'careerProspects', 'skills', 'prerequisites', 'capacity'
    ];

    const updates = {};
    Object.keys(req.body).forEach(key => {
      if (allowedUpdates.includes(key)) {
        updates[key] = req.body[key];
      }
    });

    const updatedProgram = await Program.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    );

    res.json({
      message: 'Мэргэжлийн мэдээлэл амжилттай шинэчлэгдлээ',
      program: updatedProgram
    });

  } catch (error) {
    console.error('Мэргэжил шинэчлэх алдаа:', error);
    res.status(500).json({
      message: 'Серверийн алдаа'
    });
  }
});

// Delete program (Admin or University Admin)
router.delete('/:id', universityAdminAuth, async (req, res) => {
  try {
    const program = await Program.findById(req.params.id).populate('university');
    if (!program) {
      return res.status(404).json({
        message: 'Мэргэжил олдсонгүй'
      });
    }

    // Check if user has permission to delete this program
    if (req.user.role === 'university_admin' && program.university.createdBy.toString() !== req.userId) {
      return res.status(403).json({
        message: 'Энэ мэргэжлийг устгах эрх байхгүй'
      });
    }

    // Soft delete
    program.isActive = false;
    await program.save();

    res.json({
      message: 'Мэргэжил амжилттай устгагдлаа'
    });

  } catch (error) {
    console.error('Мэргэжил устгах алдаа:', error);
    res.status(500).json({
      message: 'Серверийн алдаа'
    });
  }
});

// Add program to favorites (Authenticated users)
router.post('/:id/favorite', auth, async (req, res) => {
  try {
    const program = await Program.findById(req.params.id);
    if (!program || !program.isActive) {
      return res.status(404).json({
        message: 'Мэргэжил олдсонгүй'
      });
    }

    const user = await User.findById(req.userId);
    if (user.favorites.includes(program._id)) {
      return res.status(400).json({
        message: 'Энэ мэргэжил аль хэдийн дуртай жагсаалтад нэмэгдсэн байна'
      });
    }

    user.favorites.push(program._id);
    await user.save();

    res.json({
      message: 'Мэргэжил дуртай жагсаалтад нэмэгдлээ'
    });

  } catch (error) {
    console.error('Дуртай жагсаалтад нэмэх алдаа:', error);
    res.status(500).json({
      message: 'Серверийн алдаа'
    });
  }
});

// Remove program from favorites (Authenticated users)
router.delete('/:id/favorite', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    const favoriteIndex = user.favorites.indexOf(req.params.id);
    
    if (favoriteIndex === -1) {
      return res.status(400).json({
        message: 'Энэ мэргэжил дуртай жагсаалтад байхгүй'
      });
    }

    user.favorites.splice(favoriteIndex, 1);
    await user.save();

    res.json({
      message: 'Мэргэжил дуртай жагсаалтаас хасагдлаа'
    });

  } catch (error) {
    console.error('Дуртай жагсаалтаас хасах алдаа:', error);
    res.status(500).json({
      message: 'Серверийн алдаа'
    });
  }
});

module.exports = router;
