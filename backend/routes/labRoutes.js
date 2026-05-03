const express = require('express');
const router = express.Router();
const {
    addLabTest,
    getAllLabTests,
    updateTestResult,
    deleteLabTest
} = require('../controllers/labController');

router.post('/add', addLabTest);
router.get('/all', getAllLabTests);
router.put('/update-result/:id', updateTestResult);
router.delete('/delete/:id', deleteLabTest);

module.exports = router;