const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true },
  country: { type: String, required: true },
  birthday: { type: Date, required: true },
  businessName: { type: String, required: true },
  businessSector: {
    type: String,
    required: true,
    enum: [
      'Restaurant / Café',
      'Retail Shop',
      'Freelancer / Consultant',
      'Salon & Beauty',
      'Food & Beverage (Bakery, Food Truck)',
      'Clothing & Fashion Store',
      'Electronics & Tech Shop',
      'Grocery Store',
      'Consulting Agency',
      'Other Small Business'
    ]
  },
  businessAddress: {
    country: { type: String, required: true },
    city: { type: String, required: true },
    street: { type: String, required: true }
  },
  yearsInOperation: {
    type: String,
    required: true,
    enum: ['< 1 year', '1–3 years', '3–5 years', '5+ years']
  },
  notifications: {
    weeklyReport: { type: Boolean, default: true },
    warningAlerts: { type: Boolean, default: true },
    planReminders: { type: Boolean, default: true }
  },
  onboardingComplete: { type: Boolean, default: false },
  invoiceCounter: { type: Number, default: 0 }
}, { timestamps: true })

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next()
  this.password = await bcrypt.hash(this.password, 12)
  next()
})

userSchema.methods.matchPassword = function (entered) {
  return bcrypt.compare(entered, this.password)
}

module.exports = mongoose.model('User', userSchema)