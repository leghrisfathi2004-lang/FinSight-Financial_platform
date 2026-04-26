const Invoice = require('../models/Invoice')
const User = require('../models/User')

exports.getInvoices = async (req, res) => {
  try {
    const invoices = await Invoice.find({ userId: req.user.id }).sort({ createdAt: -1 })
    res.json(invoices)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

exports.createInvoice = async (req, res) => {
  try {
    const { clientName, serviceDescription, amount } = req.body
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $inc: { invoiceCounter: 1 } },
      { new: true }
    )
    const invoiceNumber = `INV-${user.invoiceCounter.toString().padStart(4, '0')}`
    const invoice = await Invoice.create({ userId: req.user.id, invoiceNumber, clientName, serviceDescription, amount })
    res.status(201).json(invoice)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}
