const Operation = require('../models/Operation');

// 1. حجز عملية جديدة
exports.addOperation = async (req, res) => {
    try {
        const newOperation = new Operation(req.body);
        await newOperation.save();
        res.status(201).json({ message: "Operation scheduled successfully!", operation: newOperation });
    } catch (error) {
        res.status(500).json({ error: "Failed to schedule operation", details: error.message });
    }
};

// 2. جلب كل العمليات (مع بيانات المريض والجراح)
exports.getAllOperations = async (req, res) => {
    try {
        const operations = await Operation.find()
            .populate('patient', 'name phone fileNumber')
            .populate('doctor', 'name specialization')
            .sort({ operationDate: 1, operationTime: 1 }); // الترتيب تصاعدي عشان العمليات الأقرب تظهر الأول

        res.status(200).json(operations);
    } catch (error) {
        res.status(500).json({ error: "Failed to fetch operations", details: error.message });
    }
};

// 3. تحديث حالة أو بيانات العملية
exports.updateOperation = async (req, res) => {
    try {
        const { id } = req.params;
        const updatedOperation = await Operation.findByIdAndUpdate(id, req.body, { new: true });

        if (!updatedOperation) return res.status(404).json({ message: "Operation not found!" });
        res.status(200).json({ message: "Operation updated successfully!", operation: updatedOperation });
    } catch (error) {
        res.status(500).json({ error: "Failed to update operation", details: error.message });
    }
};

// 4. إلغاء/حذف العملية
exports.deleteOperation = async (req, res) => {
    try {
        await Operation.findByIdAndDelete(req.params.id);
        res.status(200).json({ message: "Operation deleted successfully!" });
    } catch (error) {
        res.status(500).json({ error: "Failed to delete operation", details: error.message });
    }
};