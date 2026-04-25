const router = require('express').Router();
const Payment = require('../models/Payment');
const Sale = require('../models/Sale');
const Influencer = require('../models/Influencer');
const { protect, allow } = require('../middleware/auth');

router.get('/', protect, async (req, res, next) => {
  try {
    let filter = {};
    if (req.user.role === 'influencer') {
      const inf = await Influencer.findOne({ user: req.user._id });
      if (!inf) return res.json([]);
      filter.influencer = inf._id;
    }
    const list = await Payment.find(filter)
      .populate({ path: 'influencer', populate: { path: 'user', select: 'name email' } })
      .sort({ createdAt: -1 })
      .lean();
    res.json(list);
  } catch (e) {
    next(e);
  }
});

// Generate a payment from unpaid commissions
router.post('/generate/:influencerId', protect, allow('admin', 'finance'), async (req, res, next) => {
  try {
    const sales = await Sale.find({ influencer: req.params.influencerId });
    const total = sales.reduce((s, x) => s + x.commission, 0);
    const paid = await Payment.find({
      influencer: req.params.influencerId,
      status: { $in: ['approved', 'paid'] },
    });
    const alreadyPaid = paid.reduce((s, x) => s + x.amount, 0);
    const due = +(total - alreadyPaid).toFixed(2);
    if (due <= 0) return res.status(400).json({ error: 'No commission due' });
    const p = await Payment.create({
      influencer: req.params.influencerId,
      amount: due,
      status: 'pending',
    });
    res.json(p);
  } catch (e) {
    next(e);
  }
});

router.patch('/:id', protect, allow('admin', 'finance'), async (req, res, next) => {
  try {
    const update = { ...req.body };
    if (update.status === 'paid') update.paidAt = new Date();
    const p = await Payment.findByIdAndUpdate(req.params.id, update, { new: true });
    res.json(p);
  } catch (e) {
    next(e);
  }
});

module.exports = router;
