const mongoose = require('mongoose');

const billingSchema = new mongoose.Schema({
    // ربط الفاتورة بالمريض
    patient: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Patient',
        required: true
    },
    // ربط الفاتورة بالدكتور
    doctor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Doctor',
        required: true
    },
    // ربط الفاتورة بالموعد نفسه (عشان منعملش فاتورتين لنفس الكشف)
    appointment: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Appointment',
        required: true
    },
    // مبلغ الكشف
    amount: {
        type: Number,
        required: true
    },
    // حالة الدفع
    paymentStatus: {
        type: String,
        enum: ['Unpaid', 'Paid'],
        default: 'Unpaid' // الفاتورة بتنزل كـ "غير مدفوعة" لحد ما المريض يدفع
    },
    // طريقة الدفع
    paymentMethod: {
        type: String,
        enum: ['Cash', 'Credit Card', 'Insurance'],
        default: 'Cash'
    }
}, { timestamps: true });

module.exports = mongoose.model('Billing', billingSchema);