const jwt = require('jsonwebtoken')
const User = require('../models/User')
const FinancialProfile = require('../models/FinancialProfile')

const signToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' })

exports.register = async (req, res) => {
  try {
    const { name, email, password, country, birthday, businessName, businessSector, businessAddress, yearsInOperation } = req.body

    const exists = await User.findOne({ email })
    if (exists) return res.status(400).json({ message: 'Email already registered' })

    const user = await User.create({ name, email, password, country, birthday, businessName, businessSector, businessAddress, yearsInOperation, onboardingComplete: true })
    await FinancialProfile.create({ userId: user._id })

    res.status(201).json({ token: signToken(user._id), user: sanitize(user) })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body
    const user = await User.findOne({ email })
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' })
    }
    res.json({ token: signToken(user._id), user: sanitize(user) })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password')
    res.json(user)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

const sanitize = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  country: user.country,
  birthday: user.birthday,
  businessName: user.businessName,
  businessSector: user.businessSector,
  businessAddress: user.businessAddress,
  yearsInOperation: user.yearsInOperation,
  notifications: user.notifications,
  onboardingComplete: user.onboardingComplete
})
