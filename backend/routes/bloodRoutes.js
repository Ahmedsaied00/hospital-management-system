const express = require('express');
const router = express.Router();
const Blood = require('../models/Blood');

// 1. جلب كل أكياس الدم المتاحة
router.get('/all', async (req, res) => {
    try {
        const bloodBags = await Blood.find();
        res.json(bloodBags);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// 2. إضافة تبرع دم جديد
router.post('/add', async (req, res) => {
    const newDonation = new Blood(req.body);
    try {
        const savedDonation = await newDonation.save();
        res.status(201).json(savedDonation);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// 3. حذف كيس دم (لو استخدمناه أو انتهت صلاحيته)
router.delete('/delete/:id', async (req, res) => {
    try {
        await Blood.findByIdAndDelete(req.params.id);
        res.json({ message: 'Blood bag removed' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;