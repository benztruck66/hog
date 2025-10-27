const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: [true, 'Имэйл заавал оруулах ёстой'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Зөв имэйл хаяг оруулна уу']
  },
  password: {
    type: String,
    required: [true, 'Нууц үг заавал оруулах ёстой'],
    minlength: [6, 'Нууц үг хамгийн багадаа 6 тэмдэгт байх ёстой']
  },
  firstName: {
    type: String,
    required: [true, 'Нэр заавал оруулах ёстой'],
    trim: true,
    maxlength: [50, 'Нэр 50 тэмдэгтээс бага байх ёстой']
  },
  lastName: {
    type: String,
    required: [true, 'Овог заавал оруулах ёстой'],
    trim: true,
    maxlength: [50, 'Овог 50 тэмдэгтээс бага байх ёстой']
  },
  phone: {
    type: String,
    trim: true,
    match: [/^[0-9+\-\s()]+$/, 'Зөв утасны дугаар оруулна уу']
  },
  dateOfBirth: {
    type: Date,
    validate: {
      validator: function(value) {
        return value < new Date();
      },
      message: 'Төрсөн огноо одоогийн огнооноос өмнө байх ёстой'
    }
  },
  gender: {
    type: String,
    enum: ['Эрэгтэй', 'Эмэгтэй', 'Бусад']
  },
  role: {
    type: String,
    enum: ['student', 'admin', 'university_admin'],
    default: 'student'
  },
  profile: {
    bio: {
      type: String,
      maxlength: [500, 'Товч танилцуулга 500 тэмдэгтээс бага байх ёстой']
    },
    avatar: String,
    interests: [String],
    location: {
      city: String,
      province: String
    }
  },
  education: {
    currentLevel: {
      type: String,
      enum: ['12-р анги', 'Төгсөгч', 'Бакалавр', 'Магистр', 'Доктор']
    },
    gpa: {
      type: Number,
      min: 0,
      max: 4
    },
    school: String,
    graduationYear: Number
  },
  applications: [{
    program: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Program'
    },
    university: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'University'
    },
    status: {
      type: String,
      enum: ['draft', 'submitted', 'under_review', 'accepted', 'rejected'],
      default: 'draft'
    },
    appliedAt: {
      type: Date,
      default: Date.now
    },
    documents: [{
      name: String,
      url: String,
      uploadedAt: Date
    }]
  }],
  favorites: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Program'
  }],
  isActive: {
    type: Boolean,
    default: true
  },
  isEmailVerified: {
    type: Boolean,
    default: false
  },
  emailVerificationToken: String,
  passwordResetToken: String,
  passwordResetExpires: Date,
  lastLogin: Date
}, {
  timestamps: true
});

// Indexes
userSchema.index({ email: 1 });
userSchema.index({ role: 1 });
userSchema.index({ isActive: 1 });

// Virtual for full name
userSchema.virtual('fullName').get(function() {
  return `${this.firstName} ${this.lastName}`;
});

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Method to get public profile
userSchema.methods.getPublicProfile = function() {
  const userObject = this.toObject();
  delete userObject.password;
  delete userObject.emailVerificationToken;
  delete userObject.passwordResetToken;
  delete userObject.passwordResetExpires;
  return userObject;
};

module.exports = mongoose.model('User', userSchema);
