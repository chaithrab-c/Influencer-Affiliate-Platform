const router = require('express').Router();
const Sale = require('../models/Sale');
const Influencer = require('../models/Influencer');
const { protect, allow } = require('../middleware/auth');

// Record a sale (admin or system webhook)
router.post('/', protect, allow('admin'), async (req, res, next) => {
  try {
    const { referralCode, amount, product } = req.body;
    const inf = await Influencer.findOne({ referralCode: referralCode?.toUpperCase() });
    if (!inf) return res.status(404).json({ error: 'Invalid referral code' });
    const commission = +(amount * (inf.commissionRate / 100)).toFixed(2);
    const sale = await Sale.create({
      influencer: inf._id,
      amount,
      commission,
      product: product || 'Product',
    });
    res.json(sale);
  } catch (e) {
    next(e);
  }
});

router.get('/', protect, async (req, res, next) => {
  try {
    let filter = {};
    if (req.user.role === 'influencer') {
      const inf = await Influencer.findOne({ user: req.user._id });
      if (!inf) return res.json([]);
      filter.influencer = inf._id;
    }
    const sales = await Sale.find(filter)
      .populate({ path: 'influencer', populate: { path: 'user', select: 'name email' } })
      .sort({ date: -1 })
      .lean();
    res.json(sales);
  } catch (e) {
    next(e);
  }
});

module.exports = router;
