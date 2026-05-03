const mongoose = require('mongoose');

const operationSchema = new mongoose.Schema({
    // ربط العملية بالمريض
    patient: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Patient',
        required: true
    },
    // ربط العملية بالدكتور (الجراح)
    doctor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Doctor',
        required: true
    },
    // اسم العملية (مثلاً: Appendectomy, C-Section)
    operationName: {
        type: String,
        required: true
    },
    // رقم الغرفة
    roomNumber: {
        type: String,
        required: true
    },
    // تاريخ العملية
    operationDate: {
        type: String,
        required: true
    },
    // وقت العملية
    operationTime: {
        type: String,
        required: true
    },
    // حالة العملية
    status: {
        type: String,
        enum: ['Scheduled', 'In Progress', 'Completed', 'Cancelled'],
        default: 'Scheduled' // مجدولة كوضع افتراضي
    },
    // تكلفة العملية (عشان الحسابات بعدين لو حبينا نربطهم)
    cost: {
        type: Number,
        required: true
    },
    // ملاحظات التخدير أو الجراحة
    notes: {
        type: String
    }
}, { timestamps: true });

module.exports = mongoose.model('Operation', operationSchema);