const FinancialProfile = require('../models/FinancialProfile')
const DailyEntry = require('../models/DailyEntry')
const User = require('../models/User')
const { analyzeFinancialData } = require('../services/claudeService')
const { parsePDF, parseExcel } = require('../services/fileParser')
const { calculateHealthScore } = require('../services/healthScore')

exports.getProfile = async (req, res) => {
  try {
    const profile = await FinancialProfile.findOne({ userId: req.user.id })
    res.json(profile)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

exports.uploadFile = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' })

    const isPDF = req.file.mimetype === 'application/pdf'
    const transactions = isPDF
      ? await parsePDF(req.file.buffer)
      : parseExcel(req.file.buffer)

    const user = await User.findById(req.user.id)
    const aiResult = await analyzeFinancialData(transactions, user)

    const profile = await FinancialProfile.findOneAndUpdate(
      { userId: req.user.id },
      { $set: { monthlyData: aiResult.monthlyData, healthScore: aiResult.healthScore, warningCards: aiResult.warningCards, lastUpdated: new Date() } },
      { new: true, upsert: true }
    )
    res.json(profile)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

exports.manualEntry = async (req, res) => {
  try {
    const { monthlyData } = req.body
    const user = await User.findById(req.user.id)

    const transactions = monthlyData.flatMap(m =>
      (m.incomeEntries || []).map(e => ({ ...e, type: 'income', date: new Date(m.year, m.month - 1, 1) }))
        .concat((m.expenseEntries || []).map(e => ({ ...e, type: 'expense', date: new Date(m.year, m.month - 1, 1) })))
    )

    const aiResult = await analyzeFinancialData(transactions, user)

    const profile = await FinancialProfile.findOneAndUpdate(
      { userId: req.user.id },
      { $set: { monthlyData: aiResult.monthlyData, healthScore: aiResult.healthScore, warningCards: aiResult.warningCards, lastUpdated: new Date() } },
      { new: true, upsert: true }
    )
    res.json(profile)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

exports.startFresh = async (req, res) => {
  try {
    const profile = await FinancialProfile.findOneAndUpdate(
      { userId: req.user.id },
      { $set: { monthlyData: [], healthScore: 0, warningCards: [], lastUpdated: new Date() } },
      { new: true, upsert: true }
    )
    res.json(profile)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

exports.resetData = async (req, res) => {
  try {
    await FinancialProfile.findOneAndUpdate(
      { userId: req.user.id },
      { $set: { monthlyData: [], healthScore: 0, warningCards: [] } }
    )
    await DailyEntry.deleteMany({ userId: req.user.id })
    res.json({ message: 'Data reset successfully' })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}
