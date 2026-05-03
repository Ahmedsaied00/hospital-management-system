const Doctor = require('../models/Doctor');

// 1. دالة إضافة دكتور جديد (Create)
exports.addDoctor = async (req, res) => {
    try {
        const newDoctor = new Doctor(req.body);
        await newDoctor.save();
        res.status(201).json({ message: "Doctor added successfully!", doctor: newDoctor });
    } catch (error) {
        res.status(500).json({ error: "Failed to add doctor", details: error.message });
    }
};

// 2. دالة جلب كل الدكاترة (Read)
exports.getAllDoctors = async (req, res) => {
    try {
        // بنجيب كل الدكاترة ونرتبهم من الأحدث للأقدم
        const doctors = await Doctor.find().sort({ createdAt: -1 });
        res.status(200).json(doctors);
    } catch (error) {
        res.status(500).json({ error: "Failed to fetch doctors", details: error.message });
    }
};

// 3. دالة جلب دكتور واحد باستخدام الـ ID (عشان التعديل والعرض)
exports.getDoctorById = async (req, res) => {
    try {
        const doctor = await Doctor.findById(req.params.id);
        if (!doctor) return res.status(404).json({ message: "Doctor not found!" });
        res.status(200).json(doctor);
    } catch (error) {
        res.status(500).json({ error: "Failed to fetch doctor details", details: error.message });
    }
};

// 4. دالة تعديل بيانات دكتور (Update)
exports.updateDoctor = async (req, res) => {
    try {
        const { id } = req.params;
        const updatedDoctor = await Doctor.findByIdAndUpdate(id, req.body, { new: true });

        if (!updatedDoctor) return res.status(404).json({ message: "Doctor not found!" });
        res.status(200).json({ message: "Doctor updated successfully!", doctor: updatedDoctor });
    } catch (error) {
        res.status(500).json({ error: "Failed to update doctor", details: error.message });
    }
};

// 5. دالة حذف دكتور (Delete)
exports.deleteDoctor = async (req, res) => {
    try {
        const { id } = req.params;
        await Doctor.findByIdAndDelete(id);
        res.status(200).json({ message: "Doctor deleted successfully!" });
    } catch (error) {
        res.status(500).json({ error: "Failed to delete doctor", details: error.message });
    }
};