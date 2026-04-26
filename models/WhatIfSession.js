const mongoose = require('mongoose')

const conversationSchema = new mongoose.Schema({
  question: String,
  aiResponse: mongoose.Schema.Types.Mixed,
  timestamp: { type: Date, default: Date.now }
}, { _id: false })

const whatIfSessionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  conversations: [conversationSchema]
}, { timestamps: true })

module.exports = mongoose.model('WhatIfSession', whatIfSessionSchema)
