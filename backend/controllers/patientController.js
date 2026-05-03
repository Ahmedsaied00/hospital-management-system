const Patient = require('../models/Patient');

// 1. دالة إضافة مريض جديد (Create)
exports.addPatient = async (req, res) => {
    try {
        // بناخد الداتا اللي مبعوتة من الفرونت إيند
        const newPatient = new Patient(req.body);

        // بنحفظها في الداتا بيز
        await newPatient.save();

        res.status(201).json({ message: "Patient added successfully!", patient: newPatient });
    } catch (error) {
        // لو حصلت مشكلة (مثلاً رقم الملف متكرر)
        if (error.code === 11000) {
            return res.status(400).json({ error: "File Number already exists!" });
        }
        res.status(500).json({ error: "Failed to add patient", details: error.message });
    }
};

// 2. دالة جلب كل المرضى (Read)
exports.getAllPatients = async (req, res) => {
    try {
        // بنجيب كل المرضى ونرتبهم من الأحدث للأقدم
        const patients = await Patient.find().sort({ createdAt: -1 });
        res.status(200).json(patients);
    } catch (error) {
        res.status(500).json({ error: "Failed to fetch patients", details: error.message });
    }
};

// 3. دالة حذف مريض (Delete)
exports.deletePatient = async (req, res) => {
    try {
        const { id } = req.params;
        await Patient.findByIdAndDelete(id);
        res.status(200).json({ message: "Patient deleted successfully!" });
    } catch (error) {
        res.status(500).json({ error: "Failed to delete patient", details: error.message });
    }
};


// 4. دالة جلب مريض واحد (عشان نعرض بياناته في فورم التعديل)
exports.getPatientById = async (req, res) => {
    try {
        const patient = await Patient.findById(req.params.id);
        if (!patient) return res.status(404).json({ message: "Patient not found!" });
        res.status(200).json(patient);
    } catch (error) {
        res.status(500).json({ error: "Failed to fetch patient", details: error.message });
    }
};

// 5. دالة تعديل بيانات مريض (Update)
exports.updatePatient = async (req, res) => {
    try {
        const { id } = req.params;
        // findByIdAndUpdate بتاخد الـ ID، والداتا الجديدة، و {new: true} عشان ترجعلك الداتا بعد التعديل
        const updatedPatient = await Patient.findByIdAndUpdate(id, req.body, { new: true });

        if (!updatedPatient) return res.status(404).json({ message: "Patient not found!" });
        res.status(200).json({ message: "Patient updated successfully!", patient: updatedPatient });
    } catch (error) {
        res.status(500).json({ error: "Failed to update patient", details: error.message });
    }
};