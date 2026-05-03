const Billing = require('../models/Billing');

// 1. إضافة فاتورة جديدة (بتتعمل غالباً لما الحجز بيتم)
exports.createInvoice = async (req, res) => {
    try {
        const newInvoice = new Billing(req.body);
        await newInvoice.save();
        res.status(201).json({ message: "Invoice created successfully!", invoice: newInvoice });
    } catch (error) {
        res.status(500).json({ error: "Failed to create invoice", details: error.message });
    }
};

// 2. جلب كل الفواتير (مع بيانات المريض والدكتور عشان نعرضهم في الجدول)
exports.getAllInvoices = async (req, res) => {
    try {
        const invoices = await Billing.find()
            .populate('patient', 'name phone')
            .populate('doctor', 'name specialization')
            .sort({ createdAt: -1 }); // الأحدث فوق

        res.status(200).json(invoices);
    } catch (error) {
        res.status(500).json({ error: "Failed to fetch invoices", details: error.message });
    }
};

// 3. دفع الفاتورة (تغيير الحالة لـ Paid وتحديد طريقة الدفع)
exports.payInvoice = async (req, res) => {
    try {
        const { id } = req.params;
        const { paymentMethod } = req.body; // الكاشير هيختار كاش ولا فيزا

        const updatedInvoice = await Billing.findByIdAndUpdate(
            id,
            { paymentStatus: 'Paid', paymentMethod: paymentMethod || 'Cash' },
            { new: true }
        );

        if (!updatedInvoice) return res.status(404).json({ message: "Invoice not found!" });
        res.status(200).json({ message: "Payment successful!", invoice: updatedInvoice });
    } catch (error) {
        res.status(500).json({ error: "Failed to process payment", details: error.message });
    }
};

// 4. حذف فاتورة (في حالة الإلغاء أو الغلط)
exports.deleteInvoice = async (req, res) => {
    try {
        const { id } = req.params;
        await Billing.findByIdAndDelete(id);
        res.status(200).json({ message: "Invoice deleted successfully!" });
    } catch (error) {
        res.status(500).json({ error: "Failed to delete invoice", details: error.message });
    }
};