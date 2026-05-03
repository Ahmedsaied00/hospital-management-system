const express = require('express');
const router = express.Router();
const EquipmentTicket = require('../models/Equipment');

// 1. جلب كل بلاغات الصيانة
router.get('/all', async (req, res) => {
    try {
        const tickets = await EquipmentTicket.find().sort({ _id: -1 }); // الجديد يظهر الأول
        res.json(tickets);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// 2. إضافة بلاغ عطل جديد
router.post('/add', async (req, res) => {
    const newTicket = new EquipmentTicket(req.body);
    try {
        const savedTicket = await newTicket.save();
        res.status(201).json(savedTicket);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// 3. تحديث حالة البلاغ (مثلاً تم الإصلاح)
router.put('/update-status/:id', async (req, res) => {
    try {
        const updatedTicket = await EquipmentTicket.findByIdAndUpdate(
            req.params.id,
            { status: req.body.status },
            { new: true }
        );
        res.json(updatedTicket);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// 4. حذف البلاغ (لو كان بلاغ كاذب أو قديم)
router.delete('/delete/:id', async (req, res) => {
    try {
        await EquipmentTicket.findByIdAndDelete(req.params.id);
        res.json({ message: 'Ticket removed' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;