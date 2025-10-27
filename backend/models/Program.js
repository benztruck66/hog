const mongoose = require('mongoose');

const programSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Мэргэжлийн нэр заавал оруулах ёстой'],
    trim: true,
    maxlength: [200, 'Мэргэжлийн нэр 200 тэмдэгтээс бага байх ёстой']
  },
  nameEn: {
    type: String,
    trim: true,
    maxlength: [200, 'English name should be less than 200 characters']
  },
  code: {
    type: String,
    required: [true, 'Мэргэжлийн код заавал оруулах ёстой'],
    trim: true,
    uppercase: true,
    unique: true
  },
  university: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'University',
    required: [true, 'Сургууль заавал сонгох ёстой']
  },
  faculty: {
    type: String,
    required: [true, 'Факультет заавал оруулах ёстой'],
    trim: true
  },
  degree: {
    type: String,
    enum: ['Бакалавр', 'Магистр', 'Доктор', 'Диплом'],
    required: [true, 'Зэрэг заавал сонгох ёстой']
  },
  duration: {
    type: Number,
    required: [true, 'Суралцах хугацаа заавал оруулах ёстой'],
    min: [1, 'Суралцах хугацаа 1 жилээс их байх ёстой'],
    max: [10, 'Суралцах хугацаа 10 жилээс бага байх ёстой']
  },
  language: {
    type: String,
    enum: ['Монгол', 'Англи', 'Орос', 'Хятад', 'Холимог'],
    default: 'Монгол'
  },
  description: {
    type: String,
    maxlength: [2000, 'Тайлбар 2000 тэмдэгтээс бага байх ёстой']
  },
  curriculum: [{
    year: Number,
    subjects: [String]
  }],
  admissionRequirements: {
    minGPA: {
      type: Number,
      min: 0,
      max: 4
    },
    subjects: [{
      name: String,
      weight: Number
    }],
    examRequired: {
      type: Boolean,
      default: true
    },
    interviewRequired: {
      type: Boolean,
      default: false
    }
  },
  tuition: {
    domestic: {
      type: Number,
      min: 0
    },
    international: {
      type: Number,
      min: 0
    },
    currency: {
      type: String,
      default: 'MNT'
    }
  },
  careerProspects: [String],
  skills: [String],
  prerequisites: [String],
  capacity: {
    type: Number,
    min: 1
  },
  isActive: {
    type: Boolean,
    default: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true
});

// Indexes
programSchema.index({ name: 'text', nameEn: 'text', description: 'text' });
programSchema.index({ university: 1 });
programSchema.index({ faculty: 1 });
programSchema.index({ degree: 1 });
programSchema.index({ isActive: 1 });

// Virtual for full program name
programSchema.virtual('fullName').get(function() {
  return `${this.name} (${this.code})`;
});

// Method to check if program accepts applications
programSchema.methods.isAcceptingApplications = function() {
  const now = new Date();
  return this.isActive && 
         (!this.admissionRequirements.deadline || this.admissionRequirements.deadline > now);
};

module.exports = mongoose.model('Program', programSchema);
