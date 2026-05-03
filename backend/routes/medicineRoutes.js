const express = require('express');
const router = express.Router();
const {
    addMedicine,
    getAllMedicines,
    getMedicineById,
    updateMedicine,
    deleteMedicine
} = require('../controllers/medicineController');

router.post('/add', addMedicine);
router.get('/all', getAllMedicines);
router.get('/:id', getMedicineById);
router.put('/update/:id', updateMedicine);
router.delete('/delete/:id', deleteMedicine);

module.exports = router;