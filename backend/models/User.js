const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    username: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: {
        type: String,
        enum: ['Admin', 'Receptionist', 'Doctor', 'Pharmacist', 'Lab'],
        default: 'Receptionist'
    }
});

module.exports = mongoose.model('User', userSchema);