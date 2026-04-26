const router = require('express').Router()
const auth = require('../middleware/auth')
const upload = require('../middleware/upload')
const { getProfile, uploadFile, manualEntry, startFresh, resetData } = require('../controllers/financialController')

router.get('/profile', auth, getProfile)
router.post('/upload', auth, upload.single('file'), uploadFile)
router.post('/manual', auth, manualEntry)
router.post('/start-fresh', auth, startFresh)
router.post('/reset', auth, resetData)

module.exports = router
