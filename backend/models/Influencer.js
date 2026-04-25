const mongoose = require('mongoose');

const InfluencerSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    referralCode: { type: String, required: true, unique: true, uppercase: true },
    commissionRate: { type: Number, default: 10 }, // percent
    clicks: { type: Number, default: 0 },
    destinationUrl: { type: String, default: 'https://example.com/product' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Influencer', InfluencerSchema);
