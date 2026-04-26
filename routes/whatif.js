const router = require('express').Router()
const auth = require('../middleware/auth')
const { getSession, ask, clearSession } = require('../controllers/whatifController')

router.get('/session', auth, getSession)
router.post('/ask', auth, ask)
router.delete('/session', auth, clearSession)

module.exports = router
