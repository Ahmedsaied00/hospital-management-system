const Appointment = require('../models/Appointment');

// 1. إضافة حجز جديد
exports.addAppointment = async (req, res) => {
    try {
        const newAppointment = new Appointment(req.body);
        await newAppointment.save();
        res.status(201).json({ message: "Appointment booked successfully!", appointment: newAppointment });
    } catch (error) {
        res.status(500).json({ error: "Failed to book appointment", details: error.message });
    }
};

// 2. جلب كل المواعيد (مع استخدام populate لدمج بيانات المريض والدكتور)
exports.getAllAppointments = async (req, res) => {
    try {
        const appointments = await Appointment.find()
            .populate('patient', 'name phone') // هنجيب اسم وتليفون المريض بس
            .populate('doctor', 'name specialization consultationFee') // هنجيب اسم وتخصص الدكتور بس
            .sort({ appointmentDate: -1 }); // ترتيب حسب التاريخ

        res.status(200).json(appointments);
    } catch (error) {
        res.status(500).json({ error: "Failed to fetch appointments", details: error.message });
    }
};

// 3. جلب حجز واحد للتعديل
exports.getAppointmentById = async (req, res) => {
    try {
        const appointment = await Appointment.findById(req.params.id)
            .populate('patient', 'name')
            .populate('doctor', 'name specialization');

        if (!appointment) return res.status(404).json({ message: "Appointment not found!" });
        res.status(200).json(appointment);
    } catch (error) {
        res.status(500).json({ error: "Failed to fetch appointment details", details: error.message });
    }
};

// 4. تعديل حالة أو بيانات الحجز
exports.updateAppointment = async (req, res) => {
    try {
        const { id } = req.params;
        const updatedAppointment = await Appointment.findByIdAndUpdate(id, req.body, { new: true });

        if (!updatedAppointment) return res.status(404).json({ message: "Appointment not found!" });
        res.status(200).json({ message: "Appointment updated successfully!", appointment: updatedAppointment });
    } catch (error) {
        res.status(500).json({ error: "Failed to update appointment", details: error.message });
    }
};

// 5. حذف حجز
exports.deleteAppointment = async (req, res) => {
    try {
        const { id } = req.params;
        await Appointment.findByIdAndDelete(id);
        res.status(200).json({ message: "Appointment deleted successfully!" });
    } catch (error) {
        res.status(500).json({ error: "Failed to delete appointment", details: error.message });
    }
};