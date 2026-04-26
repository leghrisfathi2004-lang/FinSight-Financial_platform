const router = require('express').Router()
const auth = require('../middleware/auth')
const { updateProfile, deleteAccount } = require('../controllers/userController')

router.patch('/profile', auth, updateProfile)
router.delete('/account', auth, deleteAccount)

module.exports = router
