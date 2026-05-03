const mongoose = require('mongoose');

const bloodSchema = new mongoose.Schema({
    bloodType: {
        type: String,
        required: true,
        enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']
    },
    donorName: {
        type: String,
        required: true
    },
    bags: {
        type: Number,
        required: true,
        default: 1
    },
    donationDate: {
        type: String,
        required: true
    },
    expiryDate: {
        type: String,
        required: true
    },
    status: {
        type: String,
        default: 'Available' // الحالات: Available, Used, Expired
    }
});

module.exports = mongoose.model('Blood', bloodSchema);