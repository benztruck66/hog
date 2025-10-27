const mongoose = require('mongoose');

const universitySchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Сургуулийн нэр заавал оруулах ёстой'],
    trim: true,
    maxlength: [200, 'Сургуулийн нэр 200 тэмдэгтээс бага байх ёстой']
  },
  nameEn: {
    type: String,
    trim: true,
    maxlength: [200, 'English name should be less than 200 characters']
  },
  type: {
    type: String,
    enum: ['Улсын', 'Хувийн', 'Хамтарсан'],
    required: [true, 'Сургуулийн төрөл заавал оруулах ёстой']
  },
  location: {
    city: {
      type: String,
      required: [true, 'Хот заавал оруулах ёстой'],
      trim: true
    },
    district: {
      type: String,
      trim: true
    },
    address: {
      type: String,
      trim: true
    }
  },
  contact: {
    phone: {
      type: String,
      trim: true
    },
    email: {
      type: String,
      trim: true,
      lowercase: true
    },
    website: {
      type: String,
      trim: true
    }
  },
  description: {
    type: String,
    maxlength: [2000, 'Тайлбар 2000 тэмдэгтээс бага байх ёстой']
  },
  establishedYear: {
    type: Number,
    min: [1900, 'Үүсгэн байгуулагдсан жил 1900-аас их байх ёстой'],
    max: [new Date().getFullYear(), 'Үүсгэн байгуулагдсан жил одоогийн жилээс их байж болохгүй']
  },
  accreditation: {
    type: String,
    enum: ['Байгаа', 'Байхгүй', 'Хүлээгдэж буй']
  },
  ranking: {
    national: Number,
    international: Number
  },
  facilities: [{
    type: String,
    trim: true
  }],
  images: [{
    url: String,
    caption: String
  }],
  programs: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Program'
  }],
  admissionRequirements: {
    generalRequirements: [String],
    documents: [String],
    deadlines: {
      application: Date,
      exam: Date,
      result: Date
    }
  },
  statistics: {
    totalStudents: Number,
    internationalStudents: Number,
    facultyCount: Number,
    graduationRate: Number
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

// Indexes for better performance
universitySchema.index({ name: 'text', nameEn: 'text', description: 'text' });
universitySchema.index({ 'location.city': 1 });
universitySchema.index({ type: 1 });
universitySchema.index({ isActive: 1 });

// Virtual for full address
universitySchema.virtual('fullAddress').get(function() {
  return `${this.location.district ? this.location.district + ', ' : ''}${this.location.city}`;
});

// Method to get active programs count
universitySchema.methods.getActiveProgramsCount = function() {
  return this.programs.filter(program => program.isActive).length;
};

module.exports = mongoose.model('University', universitySchema);
