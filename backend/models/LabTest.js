const mongoose = require('mongoose');

const labTestSchema = new mongoose.Schema({
    // ربط التحليل بالمريض
    patient: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Patient',
        required: true
    },
    // ربط التحليل بالدكتور اللي طلبه
    doctor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Doctor',
        required: true
    },
    // اسم التحليل (مثلاً: CBC, PCR, X-Ray)
    testName: {
        type: String,
        required: true
    },
    // نوع التحليل
    testCategory: {
        type: String,
        enum: ['Blood Test', 'Urine Test', 'X-Ray', 'MRI', 'CT Scan', 'Other'],
        default: 'Blood Test'
    },
    // تاريخ سحب العينة أو عمل الأشعة
    testDate: {
        type: String,
        required: true
    },
    // حالة التحليل (قيد الانتظار لحد ما النتيجة تطلع)
    status: {
        type: String,
        enum: ['Pending', 'Completed', 'Cancelled'],
        default: 'Pending'
    },
    // النتيجة (بنسيبها فاضية في الأول ولما تطلع بنعملها Update)
    result: {
        type: String
    },
    // سعر التحليل
    cost: {
        type: Number,
        required: true
    }
}, { timestamps: true });

module.exports = mongoose.model('LabTest', labTestSchema);