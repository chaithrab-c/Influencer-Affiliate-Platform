const mongoose = require('mongoose');

const SaleSchema = new mongoose.Schema(
  {
    influencer: { type: mongoose.Schema.Types.ObjectId, ref: 'Influencer', required: true },
    amount: { type: Number, required: true },
    commission: { type: Number, required: true },
    product: { type: String, default: 'Product' },
    date: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Sale', SaleSchema);
