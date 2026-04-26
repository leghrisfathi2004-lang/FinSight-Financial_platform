const mongoose = require('mongoose')

const invoiceSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  invoiceNumber: { type: String, required: true },
  clientName: { type: String, required: true },
  serviceDescription: { type: String, required: true },
  amount: { type: Number, required: true },
  date: { type: Date, default: Date.now }
}, { timestamps: true })

module.exports = mongoose.model('Invoice', invoiceSchema)
