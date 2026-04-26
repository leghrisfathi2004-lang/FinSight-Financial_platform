const router = require('express').Router()
const auth = require('../middleware/auth')
const { getPlan, regeneratePlan, updateTaskStatus } = require('../controllers/actionPlanController')

router.get('/', auth, getPlan)
router.post('/regenerate', auth, regeneratePlan)
router.patch('/:planId/task', auth, updateTaskStatus)

module.exports = router
