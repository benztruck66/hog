const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const auth = require('../middleware/auth');

const router = express.Router();

// Register new user
router.post('/register', [
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 6 }),
  body('firstName').trim().notEmpty(),
  body('lastName').trim().notEmpty()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Оруулсан мэдээлэл буруу байна',
        errors: errors.array()
      });
    }

    const { email, password, firstName, lastName, phone, dateOfBirth, gender } = req.body;
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({
        message: 'Энэ имэйл хаягтай хэрэглэгч аль хэдийн бүртгэгдсэн байна'
      });
    }

    const user = new User({ email, password, firstName, lastName, phone, dateOfBirth, gender });
    await user.save();

    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });

    res.status(201).json({
      message: 'Хэрэглэгч амжилттай бүртгэгдлээ',
      token,
      user: user.getPublicProfile()
    });
  } catch (error) {
    console.error('Бүртгэлийн алдаа:', error);
    res.status(500).json({ message: 'Серверийн алдаа' });
  }
});

// Login user
router.post('/login', [
  body('email').isEmail().normalizeEmail(),
  body('password').notEmpty()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Оруулсан мэдээлэл буруу байна',
        errors: errors.array()
      });
    }

    const { email, password } = req.body;
    const user = await User.findOne({ email }).select('+password');
    if (!user) return res.status(401).json({ message: 'Имэйл эсвэл нууц үг буруу байна' });
    if (!user.isActive) return res.status(401).json({ message: 'Таны бүртгэл идэвхгүй байна' });

    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) return res.status(401).json({ message: 'Имэйл эсвэл нууц үг буруу байна' });

    user.lastLogin = new Date();
    await user.save();

    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.json({ message: 'Амжилттай нэвтэрлээ', token, user: user.getPublicProfile() });
  } catch (error) {
    console.error('Нэвтрэх алдаа:', error);
    res.status(500).json({ message: 'Серверийн алдаа' });
  }
});

// Get current user
router.get('/me', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId).populate('applications.program applications.university');
    if (!user) return res.status(404).json({ message: 'Хэрэглэгч олдсонгүй' });
    res.json({ user: user.getPublicProfile() });
  } catch (error) {
    console.error('Профайл авах алдаа:', error);
    res.status(500).json({ message: 'Серверийн алдаа' });
  }
});

// Update profile
router.put('/profile', auth, [
  body('firstName').optional().trim().notEmpty(),
  body('lastName').optional().trim().notEmpty(),
  body('phone').optional().matches(/^[0-9+\-\s()]+$/),
  body('bio').optional().isLength({ max: 500 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Оруулсан мэдээлэл буруу байна',
        errors: errors.array()
      });
    }

    const allowedUpdates = ['firstName', 'lastName', 'phone', 'dateOfBirth', 'gender', 'profile', 'education'];
    const updates = {};
    Object.keys(req.body).forEach(key => {
      if (allowedUpdates.includes(key)) updates[key] = req.body[key];
    });

    const user = await User.findByIdAndUpdate(req.userId, updates, { new: true, runValidators: true });
    if (!user) return res.status(404).json({ message: 'Хэрэглэгч олдсонгүй' });

    res.json({ message: 'Профайл амжилттай шинэчлэгдлээ', user: user.getPublicProfile() });
  } catch (error) {
    console.error('Профайл шинэчлэх алдаа:', error);
    res.status(500).json({ message: 'Серверийн алдаа' });
  }
});

// Change password
router.put('/change-password', auth, [
  body('currentPassword').notEmpty(),
  body('newPassword').isLength({ min: 6 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Оруулсан мэдээлэл буруу байна',
        errors: errors.array()
      });
    }

    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.userId).select('+password');
    if (!user) return res.status(404).json({ message: 'Хэрэглэгч олдсонгүй' });

    const isCurrentPasswordValid = await user.comparePassword(currentPassword);
    if (!isCurrentPasswordValid) return res.status(400).json({ message: 'Одоогийн нууц үг буруу байна' });

    user.password = newPassword;
    await user.save();

    res.json({ message: 'Нууц үг амжилттай өөрчлөгдлөө' });
  } catch (error) {
    console.error('Нууц үг өөрчлөх алдаа:', error);
    res.status(500).json({ message: 'Серверийн алдаа' });
  }
});

module.exports = router;
