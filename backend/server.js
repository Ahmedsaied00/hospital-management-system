const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// --- 1. استدعاء الروابط (Routes) ---
const authRoutes = require('./routes/authRoutes');
const patientRoutes = require('./routes/patientRoutes');
const doctorRoutes = require('./routes/doctorRoutes');
const appointmentRoutes = require('./routes/appointmentRoutes');
const billingRoutes = require('./routes/billingRoutes');
const medicineRoutes = require('./routes/medicineRoutes');
const labRoutes = require('./routes/labRoutes');
const operationRoutes = require('./routes/operationRoutes'); // 👈 السطر ده اتضاف للعمليات

// استدعاء الموديلات
const User = require('./models/User');

const app = express();

// --- 2. Middlewares ---
app.use(cors());
app.use(express.json());

// --- 3. MongoDB Connection ---
mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log('🔥 MongoDB Connected Successfully!');
        seedAdmin();
    })
    .catch((err) => console.log('❌ MongoDB Connection Error: ', err));

// --- 4. Functions (Seed Admin) ---
const seedAdmin = async () => {
    try {
        const adminExists = await User.findOne({ username: 'admin' });
        if (!adminExists) {
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash('admin123', salt);
            await User.create({
                username: 'admin',
                password: hashedPassword,
                role: 'Admin'
            });
            console.log('✅ Default Admin created: user(admin) - pass(admin123)');
        }
    } catch (err) {
        console.log('Seed Error:', err);
    }
};

// --- 5. تشغيل المسارات (Routes) ---
app.use('/api/auth', authRoutes);
app.use('/api/patients', patientRoutes);
app.use('/api/doctors', doctorRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/billing', billingRoutes);
app.use('/api/pharmacy', medicineRoutes);
app.use('/api/laboratory', labRoutes);
app.use('/api/operations', operationRoutes);// 👈 السطر ده اتضاف لتشغيل العمليات
app.use('/api/blood', require('./routes/bloodRoutes'));
app.use('/api/ambulances', require('./routes/ambulanceRoutes'));
app.use('/api/equipment', require('./routes/equipmentRoutes'));
app.use('/api/er', require('./routes/erRoutes'));
app.use('/api/pharmacy', require('./routes/pharmacyRoutes'));
// Test Route
app.get('/', (req, res) => {
    res.send('Hospital API is running...');
});

// --- 6. Start Server ---
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`🚀 Server is running on port ${PORT}`);
});