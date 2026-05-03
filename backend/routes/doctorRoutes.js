const express = require('express');
const router = express.Router();
const {
    addDoctor,
    getAllDoctors,
    getDoctorById,
    updateDoctor,
    deleteDoctor
} = require('../controllers/doctorController');

// مسارات إضافة وعرض الدكاترة
router.post('/add', addDoctor);
router.get('/all', getAllDoctors);

// مسارات التعديل والحذف وعرض دكتور واحد
router.get('/:id', getDoctorById);
router.put('/update/:id', updateDoctor);
router.delete('/delete/:id', deleteDoctor);

module.exports = router;