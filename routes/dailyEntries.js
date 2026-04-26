const router = require('express').Router()
const auth = require('../middleware/auth')
const { getEntries, addEntry, deleteEntry } = require('../controllers/dailyEntryController')

router.get('/', auth, getEntries)
router.post('/', auth, addEntry)
router.delete('/:id', auth, deleteEntry)

module.exports = router
