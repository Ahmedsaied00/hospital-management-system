const Medicine = require('../models/Medicine');

// 1. إضافة دواء جديد
exports.addMedicine = async (req, res) => {
    try {
        const newMedicine = new Medicine(req.body);
        await newMedicine.save();
        res.status(201).json({ message: "Medicine added successfully!", medicine: newMedicine });
    } catch (error) {
        res.status(500).json({ error: "Failed to add medicine", details: error.message });
    }
};

// 2. جلب كل الأدوية من المخزن
exports.getAllMedicines = async (req, res) => {
    try {
        const medicines = await Medicine.find().sort({ createdAt: -1 });
        res.status(200).json(medicines);
    } catch (error) {
        res.status(500).json({ error: "Failed to fetch medicines", details: error.message });
    }
};

// 3. جلب بيانات دواء واحد (عشان التعديل)
exports.getMedicineById = async (req, res) => {
    try {
        const medicine = await Medicine.findById(req.params.id);
        if (!medicine) return res.status(404).json({ message: "Medicine not found!" });
        res.status(200).json(medicine);
    } catch (error) {
        res.status(500).json({ error: "Failed to fetch medicine details", details: error.message });
    }
};

// 4. تعديل بيانات دواء (أو تحديث الكمية والسعر)
exports.updateMedicine = async (req, res) => {
    try {
        const { id } = req.params;
        const updatedMedicine = await Medicine.findByIdAndUpdate(id, req.body, { new: true });

        if (!updatedMedicine) return res.status(404).json({ message: "Medicine not found!" });
        res.status(200).json({ message: "Medicine updated successfully!", medicine: updatedMedicine });
    } catch (error) {
        res.status(500).json({ error: "Failed to update medicine", details: error.message });
    }
};

// 5. حذف دواء
exports.deleteMedicine = async (req, res) => {
    try {
        const { id } = req.params;
        await Medicine.findByIdAndDelete(id);
        res.status(200).json({ message: "Medicine deleted successfully!" });
    } catch (error) {
        res.status(500).json({ error: "Failed to delete medicine", details: error.message });
    }
};