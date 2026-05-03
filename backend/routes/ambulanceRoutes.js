const express = require('express');
const router = express.Router();
const Ambulance = require('../models/Ambulance');

// 1. جلب كل سيارات الإسعاف
router.get('/all', async (req, res) => {
    try {
        const ambulances = await Ambulance.find();
        res.json(ambulances);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// 2. إضافة سيارة إسعاف جديدة
router.post('/add', async (req, res) => {
    const newAmbulance = new Ambulance(req.body);
    try {
        const savedAmbulance = await newAmbulance.save();
        res.status(201).json(savedAmbulance);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// 3. تحديث حالة السيارة (طلعت مهمة أو رجعت)
router.put('/update-status/:id', async (req, res) => {
    try {
        const updatedAmbulance = await Ambulance.findByIdAndUpdate(
            req.params.id,
            { status: req.body.status, currentLocation: req.body.currentLocation },
            { new: true }
        );
        res.json(updatedAmbulance);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// 4. حذف سيارة من الأسطول
router.delete('/delete/:id', async (req, res) => {
    try {
        await Ambulance.findByIdAndDelete(req.params.id);
        res.json({ message: 'Ambulance removed' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});
const Graph = require('../utils/Graph');

// 🗺️ بناء خريطة المدينة (Graph)
const cityMap = new Graph();
const areas = ['Hospital', 'Downtown', 'Maadi', 'Nasr City', 'Heliopolis', 'Zamalek'];
areas.forEach(area => cityMap.addNode(area));

// ربط المناطق بمسافاتها (بالكيلومتر)
cityMap.addEdge('Hospital', 'Downtown', 5);
cityMap.addEdge('Hospital', 'Nasr City', 8);
cityMap.addEdge('Downtown', 'Zamalek', 2);
cityMap.addEdge('Downtown', 'Maadi', 12);
cityMap.addEdge('Nasr City', 'Heliopolis', 4);
cityMap.addEdge('Heliopolis', 'Maadi', 15);
cityMap.addEdge('Zamalek', 'Hospital', 6);

// 🚀 API التوجيه الذكي (بيستقبل مكان المريض ويرد بأقصر مسار)
router.post('/smart-route', (req, res) => {
    const { destination } = req.body;

    if (!destination || !areas.includes(destination)) {
        return res.status(400).json({ message: "Invalid or unknown destination" });
    }

    // تشغيل الخوارزمية من المستشفى لمكان المريض
    const result = cityMap.dijkstra('Hospital', destination);

    res.json({
        destination: destination,
        totalDistance: result.distance,
        routePath: result.path.join(' ➔ ') // شكل المسار للفرونت إيند
    });
});
module.exports = router;