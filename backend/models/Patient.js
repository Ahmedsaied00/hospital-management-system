const mongoose = require('mongoose');

const patientSchema = new mongoose.Schema({
    fileNumber: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    age: { type: Number, required: true },
    gender: { type: String, enum: ['Male', 'Female'], required: true },
    phone: { type: String, required: true },
    nationalId: { type: String, required: true },
    bloodType: { type: String, required: true },
    governorate: { type: String },
    address: { type: String },
    registrationDate: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Patient', patientSchema);