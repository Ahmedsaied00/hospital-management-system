const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// دالة لإنشاء مستخدم جديد (عشان نعمل بيها الأدمن والموظفين)
exports.register = async (req, res) => {
    try {
        const { username, password, role } = req.body;

        // التشفير
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const newUser = new User({
            username,
            password: hashedPassword,
            role
        });

        await newUser.save();
        res.status(201).json({ message: "User registered successfully!" });
    } catch (error) {
        res.status(500).json({ error: "Registration failed", details: error.message });
    }
};

// دالة تسجيل الدخول
exports.login = async (req, res) => {
    try {
        const { username, password } = req.body;

        // ندور على المستخدم
        const user = await User.findOne({ username });
        if (!user) return res.status(400).json({ message: "User not found!" });

        // نقارن الباسورد
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json({ message: "Invalid credentials!" });

        // ننشئ التوكن (التصريح)
        const token = jwt.sign(
            { id: user._id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '1d' } // صالح لمدة يوم
        );

        res.status(200).json({ token, role: user.role, username: user.username });
    } catch (error) {
        res.status(500).json({ error: "Login failed", details: error.message });
    }
};