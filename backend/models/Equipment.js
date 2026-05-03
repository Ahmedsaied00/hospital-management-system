const mongoose = require('mongoose');

const equipmentTicketSchema = new mongoose.Schema({
    equipmentName: {
        type: String,
        required: true
    }, // اسم الجهاز (مثال: MRI Scanner)
    department: {
        type: String,
        required: true
    }, // القسم (مثال: المعمل، الرعاية)
    issueDescription: {
        type: String,
        required: true
    }, // وصف المشكلة
    reportedBy: {
        type: String,
        required: true
    }, // اسم اللي بلغ عن العطل
    status: {
        type: String,
        enum: ['Open', 'In Progress', 'Resolved'],
        default: 'Open'
    }, // حالة البلاغ (مفتوح، جاري العمل، تم الإصلاح)
    reportDate: {
        type: String,
        required: true
    } // تاريخ البلاغ
});

module.exports = mongoose.model('EquipmentTicket', equipmentTicketSchema);