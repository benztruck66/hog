const express = require('express');
const { body, validationResult, query } = require('express-validator');
const User = require('../models/User');
const Program = require('../models/Program');
const University = require('../models/University');
const { auth, adminAuth } = require('../middleware/auth');

const router = express.Router();

// Get user applications (Authenticated users)
router.get('/applications', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId)
      .populate({
        path: 'applications.program',
        select: 'name code degree duration university',
        populate: {
          path: 'university',
          select: 'name type location.city'
        }
      })
      .populate('applications.university', 'name type location.city');

    if (!user) {
      return res.status(404).json({
        message: 'Хэрэглэгч олдсонгүй'
      });
    }

    res.json({
      applications: user.applications
    });

  } catch (error) {
    console.error('Өргөдөл авах алдаа:', error);
    res.status(500).json({
      message: 'Серверийн алдаа'
    });
  }
});

// Submit application (Authenticated users)
router.post('/applications', auth, [
  body('programId').isMongoId().withMessage('Мэргэжил заавал сонгох ёстой'),
  body('documents').isArray().withMessage('Баримт бичиг массив байх ёстой')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Оруулсан мэдээлэл буруу байна',
        errors: errors.array()
      });
    }

    const { programId, documents } = req.body;

    // Check if program exists
    const program = await Program.findById(programId).populate('university');
    if (!program || !program.isActive) {
      return res.status(404).json({
        message: 'Мэргэжил олдсонгүй'
      });
    }

    // Check if program is accepting applications
    if (!program.isAcceptingApplications()) {
      return res.status(400).json({
        message: 'Энэ мэргэжилд өргөдөл хүлээн авах хугацаа дууссан байна'
      });
    }

    const user = await User.findById(req.userId);

    // Check if user already applied to this program
    const existingApplication = user.applications.find(
      app => app.program.toString() === programId
    );

    if (existingApplication) {
      return res.status(400).json({
        message: 'Та энэ мэргэжилд аль хэдийн өргөдөл гаргасан байна'
      });
    }

    // Create new application
    const application = {
      program: programId,
      university: program.university._id,
      status: 'submitted',
      appliedAt: new Date(),
      documents: documents.map(doc => ({
        name: doc.name,
        url: doc.url,
        uploadedAt: new Date()
      }))
    };

    user.applications.push(application);
    await user.save();

    res.status(201).json({
      message: 'Өргөдөл амжилттай илгээгдлээ',
      application
    });

  } catch (error) {
    console.error('Өргөдөл илгээх алдаа:', error);
    res.status(500).json({
      message: 'Серверийн алдаа'
    });
  }
});

// Update application status (Admin only)
router.put('/applications/:applicationId', adminAuth, [
  body('status').isIn(['draft', 'submitted', 'under_review', 'accepted', 'rejected'])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Оруулсан мэдээлэл буруу байна',
        errors: errors.array()
      });
    }

    const { status } = req.body;
    const { applicationId } = req.params;

    // Find user with the application
    const user = await User.findOne({
      'applications._id': applicationId
    });

    if (!user) {
      return res.status(404).json({
        message: 'Өргөдөл олдсонгүй'
      });
    }

    const application = user.applications.id(applicationId);
    if (!application) {
      return res.status(404).json({
        message: 'Өргөдөл олдсонгүй'
      });
    }

    application.status = status;
    await user.save();

    res.json({
      message: 'Өргөдлийн статус амжилттай шинэчлэгдлээ',
      application
    });

  } catch (error) {
    console.error('Өргөдлийн статус шинэчлэх алдаа:', error);
    res.status(500).json({
      message: 'Серверийн алдаа'
    });
  }
});

// Get user favorites (Authenticated users)
router.get('/favorites', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId)
      .populate({
        path: 'favorites',
        select: 'name code degree duration language tuition university',
        populate: {
          path: 'university',
          select: 'name type location.city'
        }
      });

    if (!user) {
      return res.status(404).json({
        message: 'Хэрэглэгч олдсонгүй'
      });
    }

    res.json({
      favorites: user.favorites
    });

  } catch (error) {
    console.error('Дуртай жагсаалт авах алдаа:', error);
    res.status(500).json({
      message: 'Серверийн алдаа'
    });
  }
});

// Get all users (Admin only)
router.get('/', adminAuth, [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('role').optional().isIn(['student', 'admin', 'university_admin']),
  query('search').optional().trim()
], async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Build filter object
    const filter = { isActive: true };

    if (req.query.role) {
      filter.role = req.query.role;
    }

    if (req.query.search) {
      filter.$or = [
        { firstName: new RegExp(req.query.search, 'i') },
        { lastName: new RegExp(req.query.search, 'i') },
        { email: new RegExp(req.query.search, 'i') }
      ];
    }

    const users = await User.find(filter)
      .select('-password -emailVerificationToken -passwordResetToken -passwordResetExpires')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await User.countDocuments(filter);

    res.json({
      users,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: limit
      }
    });

  } catch (error) {
    console.error('Хэрэглэгчдийн жагсаалт авах алдаа:', error);
    res.status(500).json({
      message: 'Серверийн алдаа'
    });
  }
});

// Get single user by ID (Admin only)
router.get('/:id', adminAuth, async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .populate('applications.program applications.university')
      .populate('favorites')
      .select('-password -emailVerificationToken -passwordResetToken -passwordResetExpires');

    if (!user || !user.isActive) {
      return res.status(404).json({
        message: 'Хэрэглэгч олдсонгүй'
      });
    }

    res.json({ user });

  } catch (error) {
    console.error('Хэрэглэгч авах алдаа:', error);
    res.status(500).json({
      message: 'Серверийн алдаа'
    });
  }
});

// Update user role (Admin only)
router.put('/:id/role', adminAuth, [
  body('role').isIn(['student', 'admin', 'university_admin'])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Оруулсан мэдээлэл буруу байна',
        errors: errors.array()
      });
    }

    const { role } = req.body;

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({
        message: 'Хэрэглэгч олдсонгүй'
      });
    }

    res.json({
      message: 'Хэрэглэгчийн эрх амжилттай шинэчлэгдлээ',
      user
    });

  } catch (error) {
    console.error('Хэрэглэгчийн эрх шинэчлэх алдаа:', error);
    res.status(500).json({
      message: 'Серверийн алдаа'
    });
  }
});

// Deactivate user (Admin only)
router.delete('/:id', adminAuth, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({
        message: 'Хэрэглэгч олдсонгүй'
      });
    }

    // Soft delete
    user.isActive = false;
    await user.save();

    res.json({
      message: 'Хэрэглэгч амжилттай идэвхгүй болгосон'
    });

  } catch (error) {
    console.error('Хэрэглэгч идэвхгүй болгох алдаа:', error);
    res.status(500).json({
      message: 'Серверийн алдаа'
    });
  }
});

module.exports = router;