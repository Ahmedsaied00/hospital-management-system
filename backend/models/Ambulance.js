const mongoose = require('mongoose');

const ambulanceSchema = new mongoose.Schema({
    vehicleNumber: {
        type: String,
        required: true
    }, // رقم اللوحة
    driverName: {
        type: String,
        required: true
    },
    phoneNumber: {
        type: String,
        required: true
    },
    status: {
        type: String,
        enum: ['Available', 'On Mission', 'Maintenance'],
        default: 'Available'
    }, // حالة العربية
    currentLocation: {
        type: String,
        default: 'Hospital Base'
    } // مكانها الحالي
});

module.exports = mongoose.model('Ambulance', ambulanceSchema);