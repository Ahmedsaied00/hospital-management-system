const mongoose = require('mongoose');

const doctorSchema = new mongoose.Schema({
    name: { type: String, required: true },
    specialization: { type: String, required: true },
    phone: { type: String, required: true },
    room: { type: String }, // رقم العيادة
    workingDays: { type: String, required: true }, // أيام العمل
    startTime: { type: String, required: true }, // من الساعة
    endTime: { type: String, required: true }, // للساعة
    consultationFee: { type: Number, required: true }, // سعر الكشف
    status: { type: String, enum: ['Active', 'On Leave'], default: 'Active' }
}, { timestamps: true });

module.exports = mongoose.model('Doctor', doctorSchema);