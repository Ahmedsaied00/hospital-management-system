const express = require('express');
const router = express.Router();
const {
    addAppointment,
    getAllAppointments,
    getAppointmentById,
    updateAppointment,
    deleteAppointment
} = require('../controllers/appointmentController');

router.post('/add', addAppointment);
router.get('/all', getAllAppointments);
router.get('/:id', getAppointmentById);
router.put('/update/:id', updateAppointment);
router.delete('/delete/:id', deleteAppointment);

module.exports = router;