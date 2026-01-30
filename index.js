const express = require('express');
const { Sequelize } = require('sequelize');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
require('dotenv').config();


const app = express();
app.use(cors()); // Frontend aur Backend ke beech connection allow karne ke liye
app.use(express.json()); // JSON data read karne ke liye

// 1. MySQL Connection Setup
const sequelize = new Sequelize('bug_bounty_db', 'root', 'shiwani@123', {
    host: 'localhost',
    port: 3307, 
    dialect: 'mysql'
});

// 2. Models Import (Sequelize pass karna zaroori hai)
const BugModel = require('./models/Bug')(sequelize);
const SubmissionModel = require('./models/Submission')(sequelize);
const UserModel = require('./models/User')(sequelize); 

// 3. Database Sync (Isse MySQL mein tables apne aap ban jayengi)
sequelize.sync({ force: false })
    .then(() => console.log('Tables successfully created in MySQL!'))
    .catch(err => console.error('Error creating tables:', err));

// --- AUTH APIs (LOGIN & REGISTER) ---

// Naya account banane ki API
app.post('/api/register', async (req, res) => {
    try {
        const { username, email, password, role } = req.body;
        const newUser = await UserModel.create({ username, email, password, role });
        res.status(201).json({ success: true, role: newUser.role });
    } catch (err) {
        console.error("Register Error:", err);
        res.status(500).json({ success: false, message: "Registration failed!" });
    }
});

// Login karne ki API
app.post('/api/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await UserModel.findOne({ where: { email, password } });

        if (user) {
            // Hum 'id' bhi bhej rahe hain taaki submissions mein use ho sake
            res.json({ 
                success: true, 
                role: user.role, 
                userId: user.id, // Ye nayi line jodi
                username: user.username 
            });
        } else {
            res.status(401).json({ success: false, message: "Invalid credentials!" });
        }
    } catch (err) {
        res.status(500).json({ success: false, message: "Login error" });
    }
});

// --- BUG APIs (Purana Code) ---

app.post('/api/bugs', async (req, res) => {
    try {
        const { title, description, bounty } = req.body;
        const newBug = await BugModel.create({ title, description, bounty });
        res.status(201).json(newBug);
    } catch (err) {
        res.status(500).json({ error: "Bug save nahi hua" });
    }
});

app.get('/api/bugs', async (req, res) => {
    try {
        const bugs = await BugModel.findAll();
        res.json(bugs);
    } catch (err) {
        res.status(500).json({ error: "Bugs nahi mile" });
    }
});




// --- SUBMISSION API ---

// User ki report (submission) save karne ke liye
app.post('/api/submissions', async (req, res) => {
    try {
        const { bugId, userId, proofLink, description } = req.body;
        
        const newSubmission = await SubmissionModel.create({
            bugId: Number(bugId),
            userId: Number(userId),
            proofLink,
            description,
            isWinner: false
        });

        res.status(201).json({ success: true, message: "Report submitted!", data: newSubmission });
    } catch (err) {
        console.error("DETAILED ERROR:", err); // Isse terminal mein asli error dikhegi
        res.status(500).json({ success: false, message: "Server error: " + err.message });
    }
});

// Admin ke liye: Saari submissions dekhne ki API (Optional but recommended)
app.get('/api/submissions', async (req, res) => {
    try {
        const allSubmissions = await SubmissionModel.findAll();
        res.json(allSubmissions);
    } catch (err) {
        res.status(500).json({ error: "Submissions nahi mil pa rahi hain." });
    }
});


// --- 1. BUG UPDATE API (PUT) ---
app.put('/api/bugs/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { title, description, bounty } = req.body;

        // Database mein bug ko update karna
        const bug = await BugModel.findByPk(id);
        if (bug) {
            bug.title = title;
            bug.description = description;
            bug.bounty = bounty;
            await bug.save();
            res.status(200).json({ success: true, message: "Bug updated successfully!" });
        } else {
            res.status(404).json({ success: false, message: "Bug not found!" });
        }
    } catch (err) {
        console.error("Update Error:", err);
        res.status(500).json({ error: "Update failed in database" });
    }
});

// --- 2. BUG DELETE API (DELETE) ---
app.delete('/api/bugs/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const bug = await BugModel.findByPk(id);
        if (bug) {
            await bug.destroy();
            res.status(200).json({ success: true, message: "Bug deleted successfully!" });
        } else {
            res.status(404).json({ success: false, message: "Bug not found!" });
        }
    } catch (err) {
        console.error("Delete Error:", err);
        res.status(500).json({ error: "Delete failed in database" });
    }
});




// --- WINNER APPROVAL API (For Admin) ---
app.put('/api/submissions/:id/approve', async (req, res) => {
    try {
        const { id } = req.params;
        const submission = await SubmissionModel.findByPk(id);

        if (submission) {
            submission.isWinner = true; // Winner status update
            await submission.save();
            res.json({ success: true, message: "Winner approved successfully!" });
        } else {
            res.status(404).json({ success: false, message: "Submission not found!" });
        }
    } catch (err) {
        console.error("Approval Error:", err);
        res.status(500).json({ success: false, message: "Server error during approval" });
    }
});







// Port configuration
const PORT = 5000;
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});




