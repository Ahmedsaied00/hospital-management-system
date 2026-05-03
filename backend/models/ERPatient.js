const mongoose = require('mongoose');

const erPatientSchema = new mongoose.Schema({
    patientName: {
        type: String,
        required: true
    },
    conditionDesc: {
        type: String,
        required: true
    }, // وصف الحالة (مثال: ألم في الصدر)
    severityCode: {
        type: String,
        enum: ['Red', 'Yellow', 'Green'],
        required: true
    },
    priorityLevel: {
        type: Number,
        required: true
    }, // ده الرقم اللي هنرتب بيه (1 للأحمر، 2 للأصفر، 3 للأخضر)
    arrivalTime: {
        type: Date,
        default: Date.now
    } // وقت الوصول عشان لو اتنين نفس الأولوية، اللي جه الأول يدخل الأول
});

module.exports = mongoose.model('ERPatient', erPatientSchema);