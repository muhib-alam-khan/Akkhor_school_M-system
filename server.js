require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const multer = require('multer');
const cloudinary = require('cloudinary').v2;

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
});

const app = express();
const storage = multer.memoryStorage();
const upload = multer({ storage });

app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log("MongoDB Connected"))
    .catch(err => console.log(err));

const Student = require('./models/student');

app.get('/', (req, res) => {
    res.sendFile(__dirname + '/index.html');
});

// ټول Students راوړل
app.get('/api/students', async (req, res) => {
    try {
        const students = await Student.find();
        res.json(students);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Photo Upload - Cloudinary
app.post('/api/upload', upload.single('photo'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: "No photo uploaded" });
        }
        const result = await new Promise((resolve, reject) => {
            const stream = cloudinary.uploader.upload_stream(
                { folder: 'akkhor' },
                (err, result) => err ? reject(err) : resolve(result)
            );
            stream.end(req.file.buffer);
        });
        res.json({ photoUrl: result.secure_url });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// نوی Student اضافه کول
app.post('/api/students', async (req, res) => {
    console.log("DATA AVAIL:", req.body);
    try {
        const newStudent = new Student(req.body);
        await newStudent.save();
        console.log("SAVE:", newStudent);
        res.json(newStudent);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Delete Student
app.delete('/api/students/:id', async (req, res) => {
    try {
        await Student.findByIdAndDelete(req.params.id);
        res.json({ message: "Deleted" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

if (require.main === module) {
    app.listen(5000, () => console.log("Server running on 5000"));
}

module.exports = app;