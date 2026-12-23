const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
require("dotenv").config();

const Faculty = require("./models/Faculty");

const addFaculty = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        const password = await bcrypt.hash("Faculty@123", 10);

        const facultyList = [
            {
                name: "Hari Priya",
                email: "haripriya@college.com",
                password: password,
                department: "CSE"
            },
            {
                name: "Naga Koushal",
                email: "nagakoushal@college.com",
                password: password,
                department: "CSE"
            }
        ];

        for (const faculty of facultyList) {
            await Faculty.updateOne(
                { email: faculty.email },
                { $setOnInsert: faculty },
                { upsert: true }
            );
        }

        console.log("Both faculty added successfully!");
    } catch (error) {
        console.log(error.message);
    } finally {
        await mongoose.disconnect();
    }
};

addFaculty();