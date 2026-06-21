const express = require('express');
const router = express.Router();
const { getProjectStats, getOverviewStats } = require('../controllers/statsController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

router.get('/overview', getOverviewStats);
router.get('/projects/:id', getProjectStats);

module.exports = router;
