const ActionPlan = require('../models/ActionPlan')
const FinancialProfile = require('../models/FinancialProfile')
const User = require('../models/User')
const { generateActionPlan } = require('../services/claudeService')

exports.getPlan = async (req, res) => {
  try {
    const now = new Date()
    const month = parseInt(req.query.month) || now.getMonth() + 1
    const year = parseInt(req.query.year) || now.getFullYear()

    let plan = await ActionPlan.findOne({ userId: req.user.id, month, year })

    if (!plan) {
      const [profile, user] = await Promise.all([
        FinancialProfile.findOne({ userId: req.user.id }),
        User.findById(req.user.id)
      ])
      const aiResult = await generateActionPlan(profile || {}, user)
      plan = await ActionPlan.create({ userId: req.user.id, month, year, weeks: aiResult.weeks })
    }

    res.json(plan)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

exports.regeneratePlan = async (req, res) => {
  try {
    const now = new Date()
    const month = now.getMonth() + 1
    const year = now.getFullYear()

    const [profile, user] = await Promise.all([
      FinancialProfile.findOne({ userId: req.user.id }),
      User.findById(req.user.id)
    ])
    const aiResult = await generateActionPlan(profile || {}, user)

    const plan = await ActionPlan.findOneAndUpdate(
      { userId: req.user.id, month, year },
      { $set: { weeks: aiResult.weeks } },
      { new: true, upsert: true }
    )
    res.json(plan)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

exports.updateTaskStatus = async (req, res) => {
  try {
    const { weekNumber, taskId, status } = req.body
    const plan = await ActionPlan.findOne({ userId: req.user.id, _id: req.params.planId })
    if (!plan) return res.status(404).json({ message: 'Plan not found' })

    const week = plan.weeks.find(w => w.weekNumber === weekNumber)
    const task = week?.tasks.id(taskId)
    if (!task) return res.status(404).json({ message: 'Task not found' })

    task.status = status
    await plan.save()
    res.json(plan)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}
