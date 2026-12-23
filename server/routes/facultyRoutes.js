const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const Faculty = require("../models/Faculty");
const Timetable = require("../models/Timetable");

const router = express.Router();

// Faculty Login
router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Enter email and password"
            });
        }

        const faculty = await Faculty.findOne({
            email: email.trim().toLowerCase()
        });

        if (!faculty) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const validPassword = await bcrypt.compare(
            password,
            faculty.password
        );

        if (!validPassword) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        if (!process.env.JWT_SECRET) {
            return res.status(500).json({
                message: "JWT secret is not configured"
            });
        }

        const token = jwt.sign(
            { id: faculty._id },
            process.env.JWT_SECRET,
            { expiresIn: "1h" }
        );

        res.json({
            message: "Login successful",
            token,
            faculty: {
                id: faculty._id,
                name: faculty.name,
                email: faculty.email,
                department: faculty.department
            }
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// Search faculty by name
router.get("/search", async (req, res) => {
    try {
        const name = req.query.name;

        if (!name || !name.trim()) {
            return res.status(400).json({
                message: "Enter faculty name"
            });
        }

        const faculty = await Faculty.find({
            name: { $regex: name, $options: "i" }
        }).select("-password");

        res.json(faculty);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// Get weekly timetable
router.get("/:id/timetable", async (req, res) => {
    try {
        const timetable = await Timetable.find({
            faculty: req.params.id
        }).sort({ period: 1 });

        res.json(timetable);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// Get current faculty location
router.get("/:id/current", async (req, res) => {
    try {
        const faculty = await Faculty.findById(req.params.id)
            .select("-password");

        if (!faculty) {
            return res.status(404).json({
                message: "Faculty not found"
            });
        }

        const now = new Date();

        const day = new Intl.DateTimeFormat("en-US", {
            weekday: "long",
            timeZone: "Asia/Kolkata"
        }).format(now);

        const time = new Intl.DateTimeFormat("en-GB", {
            hour: "2-digit",
            minute: "2-digit",
            hourCycle: "h23",
            timeZone: "Asia/Kolkata"
        }).format(now);

        const collegeStart = "08:45";
        const collegeEnd = "15:45";

        const currentClass = await Timetable.findOne({
            faculty: faculty._id,
            day: day,
            startTime: { $lte: time },
            endTime: { $gt: time }
        });

        res.json({
            faculty: faculty.name,
            day,
            time,
            status: currentClass?.status || "Free",
            subject: currentClass?.subject || "-",
            year: currentClass?.year || "-",
            room: currentClass?.room || "-",
            startTime: currentClass?.startTime || "-",
            endTime: currentClass?.endTime || "-"
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

module.exports = router;