const mongoose = require('mongoose');

const portfolioSchema = new mongoose.Schema({
  title: String,
  description: String,
  technologies: [String],
  imageUrl: String,
});

const reviewSchema = new mongoose.Schema({
  reviewerName: String,
  rating: Number,
  comment: String,
  date: Date,
});

const statsSchema = new mongoose.Schema({
  completedJobs: Number,
  totalEarnings: Number,
  repeatClientsPercent: Number,
  memberSinceYear: Number,
});

const FreelancerSchema = new mongoose.Schema(
  {
    // Original fields
    fullname: { type: String, required: true },
    skills: { type: [String], required: true },
    portfolio: { type: String },

    // Added portfolio array nested schema for detailed entries
    detailedPortfolio: [portfolioSchema],

    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    isVerified: { type: Boolean, default: false },
    verificationCode: { type: String },
    verificationCodeExpires: { type: Date },
    role: { type: String, default: 'freelancer' },
    city: String,
    state: String,
    country: String,

    // New added fields
    certifications: [String],
    reviews: [reviewSchema],
    stats: statsSchema,
    rating: Number,
    ratingCount: Number,
    profileInitials: String,
  },
  { timestamps: true }
);

const Freelancer = mongoose.model('Freelancer', FreelancerSchema);

module.exports = Freelancer;
