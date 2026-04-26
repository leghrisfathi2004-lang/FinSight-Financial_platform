const User = require('../models/User')
const FinancialProfile = require('../models/FinancialProfile')
const DailyEntry = require('../models/DailyEntry')
const ActionPlan = require('../models/ActionPlan')
const Invoice = require('../models/Invoice')
const WhatIfSession = require('../models/WhatIfSession')

exports.updateProfile = async (req, res) => {
  try {
    const { businessName, notifications } = req.body
    const updates = {}
    if (businessName) updates.businessName = businessName
    if (notifications) updates.notifications = notifications

    const user = await User.findByIdAndUpdate(req.user.id, { $set: updates }, { new: true }).select('-password')
    res.json(user)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

exports.deleteAccount = async (req, res) => {
  try {
    const userId = req.user.id
    await Promise.all([
      User.findByIdAndDelete(userId),
      FinancialProfile.deleteOne({ userId }),
      DailyEntry.deleteMany({ userId }),
      ActionPlan.deleteMany({ userId }),
      Invoice.deleteMany({ userId }),
      WhatIfSession.deleteMany({ userId })
    ])
    res.json({ message: 'Account deleted' })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}
