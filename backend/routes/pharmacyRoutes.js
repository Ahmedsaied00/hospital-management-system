const express = require('express');
const router = express.Router();
const Medicine = require('../models/Medicine');
const Trie = require('../utils/Trie');

// إنشاء نسخة من الشجرة في الذاكرة
const medicineTrie = new Trie();

// دالة لملء الشجرة بالبيانات من الداتا بيز أول ما السيرفر يشتغل
async function initializeTrie() {
    try {
        const medicines = await Medicine.find();
        medicines.forEach(med => {
            medicineTrie.insert(med.name, med);
        });
        console.log("🌲 Trie Data Structure Loaded with Medicines!");
    } catch (err) {
        console.error("Failed to load Trie", err);
    }
}
// تشغيل الدالة
initializeTrie();

// 1. إضافة دواء جديد (للداتا بيز وللشجرة في نفس الوقت)
router.post('/add', async (req, res) => {
    try {
        const newMed = new Medicine(req.body);
        const savedMed = await newMed.save();

        // إدخاله في الشجرة عشان يظهر في السيرش فوراً
        medicineTrie.insert(savedMed.name, savedMed);

        res.status(201).json(savedMed);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// 2. ⚡ محرك البحث اللحظي باستخدام الـ Trie ⚡
router.get('/search', (req, res) => {
    const query = req.query.q;
    if (!query) return res.json([]); // لو مفيش بحث، متجيبش حاجة

    // السيرش بيتم في الشجرة (في الـ RAM) مش في الداتا بيز، فبيكون صاروخي!
    const results = medicineTrie.searchPrefix(query);
    res.json(results);
});

// 3. جلب كل الأدوية (عشان عرض الجدول العادي)
router.get('/all', async (req, res) => {
    try {
        const meds = await Medicine.find();
        res.json(meds);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;