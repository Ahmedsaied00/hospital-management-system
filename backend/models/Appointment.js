const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema({
    // ربط الحجز بالمريض (بناخد الـ ID بتاعه من جدول المرضى)
    patient: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Patient',
        required: true
    },
    // ربط الحجز بالدكتور (بناخد الـ ID بتاعه من جدول الدكاترة)
    doctor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Doctor',
        required: true
    },
    appointmentDate: {
        type: String,
        required: true
    },
    appointmentTime: {
        type: String,
        required: true
    },
    status: {
        type: String,
        enum: ['Pending', 'Confirmed', 'Cancelled', 'Completed'], // حالة الحجز
        default: 'Pending' // الديفولت إن الحجز "قيد الانتظار"
    },
    notes: {
        type: String // لو فيه أي ملاحظات (مثلاً: كشف مستعجل، مراجعة، إلخ)
    }
}, { timestamps: true });

module.exports = mongoose.model('Appointment', appointmentSchema);