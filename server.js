const express = require("express");
const Mongoose = require("mongoose");
const cors = require("cors");
const app = express();
const connectDB = require('./config')
require('dotenv').config()
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')

app.use(express.json());
app.use(cors());

connectDB()

// ---------------- User Schema ----------------
const UserSchema = new Mongoose.Schema({
    email: String,
    password: String,
});
const User = Mongoose.model("User", UserSchema);

// ---------------- Student Schema ----------------

const StudentSchema = new Mongoose.Schema({
 name: String,
 email: String,
 userId: String,
});
const Student = Mongoose.model("Student", StudentSchema)

// ---------------- Auth Middleware ----------------
const verifyToken = (req, res, next) => {
    const token = req.headers["authorization"];
    if (!token) return res.status(401).json({ error: "Missing token" });
    jwt.verify(token, "SECRET123", (err, decoded) => {
        if (err) return res.status(401).json({ error: "Invalid token" });
        req.user = decoded;
        next();
    });
};

// ---------------- AUTH ROUTES ----------------
// Register
app.post("/register", async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password)
        return res.status(400).json({ error: "Email and password are required" });
    const exists = await User.findOne({ email });
    if (exists)
        return res.status(400).json({ error: "Email already exists" });
    const hashed = await bcrypt.hash(password, 10);
    const user = new User({ email, password: hashed });
    await user.save();
    res.json({ message: "User registered" });
});

// Login
app.post("/login", async (req, res) => {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ error: "User not found" });
    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(400).json({ error: "Wrong password" });
    const token = jwt.sign({ id: user._id }, "SECRET123");
    res.json({ token });
});

// Create
app.post("/students",verifyToken, async (req, res) => {

    if (!req.body.name || !req.body.email)
       return res.status(400).json({ error: "Name and email required" });

const student = new Student({
         ...req.body,
        userId: req.user.id,
    }); await student.save()
    res.json(student)
})

// Read (all)
app.get("/students",verifyToken, async (req, res) => {
    const students = await Student.find({ userId: req.user.id })
    res.json(students)
})

// Delete
app.delete("/students/:id",verifyToken, async (req, res) => {
    await Student.findByIdAndDelete(req.params.id)
    res.json({ message: "Student deleted" })
})

// Update
app.put("/students/:id",verifyToken, async (req, res) => {
    const student = await Student.findByIdAndUpdate(
        req.params.id, req.body, { new: true })
    res.json(student);
})

app.listen(process.env.PORT, () => console.log("Server is Running"))