const mongoose = require("mongoose");

const timetableSchema = new mongoose.Schema({
    faculty: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Faculty",
        required: true
    },
    day: {
        type: String,
        required: true
    },
    period: {
        type: Number,
        required: true
    },
    startTime: {
        type: String,
        required: true
    },
    endTime: {
        type: String,
        required: true
    },
    year: {
        type: Number,
        default: null
    },
    subject: {
        type: String,
        default: "Free"
    },
    room: {
        type: String,
        default: "-"
    },
    status: {
        type: String,
        enum: ["In Class", "Free"],
        required: true
    }
});

timetableSchema.index(
    { faculty: 1, day: 1, period: 1 },
    { unique: true }
);

module.exports = mongoose.model(
    "Timetable",
    timetableSchema
);