const WhatIfSession = require('../models/WhatIfSession')
const FinancialProfile = require('../models/FinancialProfile')
const User = require('../models/User')
const { askWhatIf } = require('../services/claudeService')

exports.getSession = async (req, res) => {
  try {
    const session = await WhatIfSession.findOne({ userId: req.user.id }).sort({ createdAt: -1 })
    res.json(session || { conversations: [] })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

exports.ask = async (req, res) => {
  try {
    const { question } = req.body
    const [profile, user] = await Promise.all([
      FinancialProfile.findOne({ userId: req.user.id }),
      User.findById(req.user.id)
    ])

    const aiResponse = await askWhatIf(question, profile || {}, user)

    const session = await WhatIfSession.findOneAndUpdate(
      { userId: req.user.id },
      { $push: { conversations: { question, aiResponse } } },
      { new: true, upsert: true }
    )
    res.json({ aiResponse, session })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

exports.clearSession = async (req, res) => {
  try {
    await WhatIfSession.findOneAndUpdate({ userId: req.user.id }, { $set: { conversations: [] } })
    res.json({ message: 'Session cleared' })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}
