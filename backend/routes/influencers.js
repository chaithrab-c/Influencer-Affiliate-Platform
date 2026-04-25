const router = require('express').Router();
const { customAlphabet } = require('nanoid');
const Influencer = require('../models/Influencer');
const User = require('../models/User');
const { protect, allow } = require('../middleware/auth');

const codeGen = customAlphabet('ABCDEFGHJKLMNPQRSTUVWXYZ23456789', 8);

router.get('/', protect, allow('admin', 'finance'), async (_req, res, next) => {
  try {
    const list = await Influencer.find().populate('user', 'name email role').lean();
    res.json(list);
  } catch (e) {
    next(e);
  }
});

router.get('/me', protect, allow('influencer'), async (req, res, next) => {
  try {
    const inf = await Influencer.findOne({ user: req.user._id }).populate('user', 'name email');
    res.json(inf);
  } catch (e) {
    next(e);
  }
});

router.post('/', protect, allow('admin'), async (req, res, next) => {
  try {
    const { userId, commissionRate = 10, destinationUrl } = req.body;
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ error: 'User not found' });
    const inf = await Influencer.create({
      user: user._id,
      referralCode: `INF${codeGen()}`,
      commissionRate,
      destinationUrl,
    });
    res.json(inf);
  } catch (e) {
    next(e);
  }
});

router.patch('/:id', protect, allow('admin'), async (req, res, next) => {
  try {
    const inf = await Influencer.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(inf);
  } catch (e) {
    next(e);
  }
});

module.exports = router;
