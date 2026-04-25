const mongoose = require('mongoose');

const PaymentSchema = new mongoose.Schema(
  {
    influencer: { type: mongoose.Schema.Types.ObjectId, ref: 'Influencer', required: true },
    amount: { type: Number, required: true },
    status: { type: String, enum: ['pending', 'approved', 'paid'], default: 'pending' },
    periodStart: Date,
    periodEnd: Date,
    paidAt: Date,
    note: String,
  },
  { timestamps: true }
);

module.exports = mongoose.model('Payment', PaymentSchema);
