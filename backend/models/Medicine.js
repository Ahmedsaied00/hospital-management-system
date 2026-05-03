const mongoose = require('mongoose');

const medicineSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true // التعديل الوحيد: بيشيل أي مسافات بالغلط قبل أو بعد الاسم عشان السيرش
    },
    category: {
        type: String,
        enum: ['Tablets', 'Syrup', 'Injection', 'Capsules', 'Ointment', 'Drops', 'Other'],
        required: true
    },
    price: {
        type: Number,
        required: true
    },
    stock: {
        type: Number, // الكمية المتاحة في المخزن
        required: true,
        default: 0
    },
    expiryDate: {
        type: String, // تاريخ الصلاحية
        required: true
    },
    supplier: {
        type: String // اسم الشركة الموردة أو المندوب (اختياري)
    }
}, { timestamps: true });

module.exports = mongoose.model('Medicine', medicineSchema);