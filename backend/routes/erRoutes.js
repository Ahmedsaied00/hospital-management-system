const express = require('express');
const router = express.Router();
const ERPatient = require('../models/ERPatient');

// 1. جلب الطابور (هنا بيتم تطبيق الـ Priority Queue Algorithm)
router.get('/queue', async (req, res) => {
    try {
        // السطر ده هو قلب الميزة: بنرتب بالأولوية (1 ثم 2 ثم 3)، ولو تساووا بنرتب بوقت الوصول
        const queue = await ERPatient.find().sort({ priorityLevel: 1, arrivalTime: 1 });
        res.json(queue);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// 2. إضافة مريض جديد للطوارئ
router.post('/add', async (req, res) => {
    // تحديد رقم الأولوية بناءً على اللون
    let priority = 3;
    if (req.body.severityCode === 'Red') priority = 1;
    else if (req.body.severityCode === 'Yellow') priority = 2;

    const newPatient = new ERPatient({
        patientName: req.body.patientName,
        conditionDesc: req.body.conditionDesc,
        severityCode: req.body.severityCode,
        priorityLevel: priority
    });

    try {
        const savedPatient = await newPatient.save();
        res.status(201).json(savedPatient);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// 3. معالجة المريض (Dequeue - سحبه من الطابور)
router.delete('/treat/:id', async (req, res) => {
    try {
        await ERPatient.findByIdAndDelete(req.params.id);
        res.json({ message: 'Patient treated and removed from queue' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;