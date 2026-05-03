const express = require('express');
const router = express.Router();
const {
    addPatient,
    getAllPatients,
    deletePatient,
    getPatientById,
    updatePatient
} = require('../controllers/patientController');

// مسارات إضافة وعرض المرضى
router.post('/add', addPatient);
router.get('/all', getAllPatients);

// مسارات التعديل والحذف وعرض مريض واحد
router.get('/:id', getPatientById);
router.put('/update/:id', updatePatient);
router.delete('/delete/:id', deletePatient);

module.exports = router;