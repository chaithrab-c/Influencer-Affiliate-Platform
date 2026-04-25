const mongoose = require('mongoose');

const ClickSchema = new mongoose.Schema(
  {
    influencer: { type: mongoose.Schema.Types.ObjectId, ref: 'Influencer', required: true },
    ip: String,
    userAgent: String,
    date: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Click', ClickSchema);
