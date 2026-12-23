const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const facultyRoutes = require("./routes/facultyRoutes");

const app = express();

app.use(cors());
app.use(express.json());

// Faculty Routes
app.use("/api/faculty", facultyRoutes);

// Home Route
app.get("/", (req, res) => {
    res.send("Faculty Locator API is running!");
});

// MongoDB Connection
mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log("MongoDB connected successfully!");

        app.listen(5000, () => {
            console.log("Server running on port 5000");
        });
    })
    .catch((error) => {
        console.log("MongoDB connection error:", error.message);
    });