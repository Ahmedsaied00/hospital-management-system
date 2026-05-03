const LabTest = require('../models/LabTest');

// 1. إضافة طلب تحليل جديد (Pending)
exports.addLabTest = async (req, res) => {
    try {
        const newTest = new LabTest(req.body);
        await newTest.save();
        res.status(201).json({ message: "Lab test request added!", test: newTest });
    } catch (error) {
        res.status(500).json({ error: "Failed to add lab test", details: error.message });
    }
};

// 2. جلب كل التحاليل (مع بيانات المريض والدكتور)
exports.getAllLabTests = async (req, res) => {
    try {
        const tests = await LabTest.find()
            .populate('patient', 'name phone')
            .populate('doctor', 'name specialization')
            .sort({ createdAt: -1 });
        res.status(200).json(tests);
    } catch (error) {
        res.status(500).json({ error: "Failed to fetch lab tests", details: error.message });
    }
};

// 3. تحديث نتيجة التحليل وتغيير الحالة لـ Completed
exports.updateTestResult = async (req, res) => {
    try {
        const { id } = req.params;
        const { result, status } = req.body;

        const updatedTest = await LabTest.findByIdAndUpdate(
            id,
            { result, status: status || 'Completed' },
            { new: true }
        );

        if (!updatedTest) return res.status(404).json({ message: "Test not found!" });
        res.status(200).json({ message: "Result updated successfully!", test: updatedTest });
    } catch (error) {
        res.status(500).json({ error: "Failed to update result", details: error.message });
    }
};

// 4. حذف طلب تحليل
exports.deleteLabTest = async (req, res) => {
    try {
        await LabTest.findByIdAndDelete(req.params.id);
        res.status(200).json({ message: "Lab test deleted successfully!" });
    } catch (error) {
        res.status(500).json({ error: "Failed to delete test", details: error.message });
    }
};