const mongoose = require("mongoose");
require("dotenv").config();

const Faculty = require("./models/Faculty");
const Timetable = require("./models/Timetable");

// College period timings
const timings = [
    ["08:45", "09:40"],
    ["09:40", "10:30"],
    ["10:45", "11:35"],
    ["11:35", "12:25"],
    ["13:15", "14:05"],
    ["14:05", "14:55"],
    ["14:55", "15:45"]
];

const days = [
    "Monday", "Tuesday", "Wednesday",
    "Thursday", "Friday", "Saturday"
];

// Subject: [Year, Room]
const subjects = {
    Python: [1, "201"],
    DBMS: [2, "301"],
    OS: [3, "415"],
    "Python Lab": [1, "406"],
    "DBMS Lab": [2, "406"],
    "OS Lab": [3, "416"],
    C: [1, "202"],
    Java: [2, "302"],
    CN: [3, "416"],
    "C Lab": [1, "407"],
    "Java Lab": [2, "407"],
    "CN Lab": [3, "416"]
};

// Faculty weekly schedules
const schedules = [
    {
        email: "haripriya@college.com",
        weekly: [
            ["Python", "DBMS", "Free", "OS", "DBMS Lab", "DBMS Lab", "Free"],
            ["DBMS", "Free", "Python", "OS", "DBMS", "Free", "Python"],
            ["OS", "Python", "DBMS", "Free", "OS Lab", "OS Lab", "Free"],
            ["Free", "DBMS", "OS", "Python", "Free", "DBMS", "Python"],
            ["Python", "OS", "Free", "DBMS", "Python", "Free", "OS"],
            ["DBMS", "Python", "OS", "Free", "Python Lab", "Python Lab", "Free"]
        ]
    },
    {
        email: "nagakoushal@college.com",
        weekly: [
            ["Java", "CN", "C", "Free", "C", "Free", "CN"],
            ["C", "CN", "Java", "Free", "CN", "C", "Free"],
            ["C", "Java", "Free", "CN", "Java", "Free", "C"],
            ["CN", "C", "Free", "Java", "CN", "Free", "Java"],
            ["Java", "Free", "C", "CN", "Free", "Java", "C"],
            ["CN", "Java", "C", "Free", "Java Lab", "Java Lab", "Free"]
        ]
    }
];

async function seedTimetable() {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        for (const schedule of schedules) {
            const faculty = await Faculty.findOne({
                email: schedule.email
            });

            if (!faculty) {
                throw new Error(
                    "Faculty not found: " + schedule.email
                );
            }

            for (let d = 0; d < days.length; d++) {
                for (let p = 0; p < timings.length; p++) {

                    const subject = schedule.weekly[d][p];
                    const isFree = subject === "Free";

                    await Timetable.updateOne(
                        {
                            faculty: faculty._id,
                            day: days[d],
                            period: p + 1
                        },
                        {
                            $set: {
                                startTime: timings[p][0],
                                endTime: timings[p][1],
                                year: isFree
                                    ? null
                                    : subjects[subject][0],
                                subject: subject,
                                room: isFree
                                    ? "-"
                                    : subjects[subject][1],
                                status: isFree
                                    ? "Free"
                                    : "In Class"
                            }
                        },
                        { upsert: true }
                    );
                }
            }
        }

        console.log("Both faculty timetables added successfully!");

    } catch (error) {
        console.log("Error:", error.message);

    } finally {
        await mongoose.disconnect();
    }
}

seedTimetable();