const express = require('express');
const router = express.Router();
const {
    addOperation,
    getAllOperations,
    updateOperation,
    deleteOperation
} = require('../controllers/operationController');

router.post('/add', addOperation);
router.get('/all', getAllOperations);
router.put('/update/:id', updateOperation);
router.delete('/delete/:id', deleteOperation);

module.exports = router;