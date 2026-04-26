require('dotenv').config()
const express = require('express')
const cors = require('cors')
const connectDB = require('./utils/db')

const app = express()

connectDB()

app.use(cors({ origin: 'http://localhost:5173', credentials: true }))
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

app.use('/api/auth', require('./routes/auth'))
app.use('/api/users', require('./routes/users'))
app.use('/api/financial', require('./routes/financial'))
app.use('/api/daily-entries', require('./routes/dailyEntries'))
app.use('/api/action-plan', require('./routes/actionPlan'))
app.use('/api/invoices', require('./routes/invoices'))
app.use('/api/whatif', require('./routes/whatif'))

app.get('/api/health', (req, res) => res.json({ status: 'ok' }))

const PORT = process.env.PORT || 5000
app.listen(PORT, () => console.log(`Server running on port ${PORT}`))
