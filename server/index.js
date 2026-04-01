const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const Voter = require('./models/Voter');
const Candidate = require('./models/Candidate');
const Election = require('./models/Election');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://larma:Paypoint123%40%23@ac-5uyyovz-shard-00-00.ue4drf5.mongodb.net:27017,ac-5uyyovz-shard-00-01.ue4drf5.mongodb.net:27017,ac-5uyyovz-shard-00-02.ue4drf5.mongodb.net:27017/online-voting-system?ssl=true&replicaSet=atlas-ar4uk9-shard-0&authSource=admin&retryWrites=true&w=majority&appName=Cluster0';

app.use(cors({ origin: 'http://localhost:3000' }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Setup uploads directory
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir);
}
app.use('/uploads', express.static(uploadDir));

// Multer storage
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'uploads/');
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + '-' + file.originalname);
    }
});
const upload = multer({ storage: storage });

// Connect to MongoDB
mongoose.connect(MONGO_URI)
    .then(async () => {
        console.log('Connected to MongoDB');
        // Ensure an election status record exists
        const count = await Election.countDocuments();
        if (count === 0) {
            await new Election({ isVotingOpen: true }).save();
            console.log('Initial election record created.');
        }
    })
    .catch((err) => console.log('MongoDB connection error:', err));

// =====================================
// API ENDPOINTS
// =====================================

app.post('/createVoter', upload.single('image'), async (req, res) => {
    try {
        const { firstName, lastName, state, city, dob, age, voterid, phone, email, pass, re_pass } = req.body;
        
        const existingVoter = await Voter.findOne({ $or: [{ email }, { voterid }] });
        if (existingVoter) {
            return res.json({ success: false, message: 'Voter already exists' });
        }

        const imagePath = req.file ? `http://localhost:${PORT}/uploads/${req.file.filename}` : null;

        const newVoter = new Voter({
            firstName, lastName, state, city, dob, age, voterid, phone, email, pass, image: imagePath
        });
        await newVoter.save();

        res.json({ success: true, message: 'Voter registered successfully' });
    } catch (err) {
        console.error(err);
        res.json({ success: false, message: 'Registration failed', error: err.message });
    }
});

app.post('/createCandidate', upload.fields([{ name: 'image', maxCount: 1 }, { name: 'symbol', maxCount: 1 }]), async (req, res) => {
    try {
        const { fullName, age, party, bio } = req.body;
        
        const imagePath = req.files && req.files['image'] ? `http://localhost:${PORT}/uploads/${req.files['image'][0].filename}` : null;
        const symbolPath = req.files && req.files['symbol'] ? `http://localhost:${PORT}/uploads/${req.files['symbol'][0].filename}` : null;

        const newCandidate = new Candidate({
            fullName, age, party, bio, image: imagePath, symbol: symbolPath
        });
        await newCandidate.save();

        res.json({ success: true, message: 'Candidate registered successfully' });
    } catch (err) {
        console.error(err);
        res.json({ success: false, message: 'Candidate registration failed', error: err.message });
    }
});

app.post('/login', async (req, res) => {
    try {
        const { username, password } = req.body; 
        const voter = await Voter.findOne({ 
            $or: [{ email: username }, { voterid: username }],
            pass: password 
        });

        if (voter) {
            res.json({ success: true, voter, user: voter }); // Frontend may expect user or voter
        } else {
            res.json({ success: false, message: 'Invalid credentials' });
        }
    } catch (err) {
        res.json({ success: false, message: 'Login failed', error: err.message });
    }
});

app.post('/adminlogin', async (req, res) => {
    try {
        const { username, password } = req.body;
        if (username === 'admin' && password === 'admin@123') {
            res.json({ success: true, admin: { username } });
        } else {
            res.json({ success: false, message: 'Invalid admin credentials' });
        }
    } catch (err) {
        res.json({ success: false, error: err.message });
    }
});

app.post('/logout', (req, res) => {
    res.json({ success: true, message: 'Logged out successfully' });
});

app.get('/getCandidate', async (req, res) => {
    try {
        const candidates = await Candidate.find();
        res.json({ success: true, candidate: candidates, data: candidates });
    } catch (err) {
        res.json({ success: false, error: err.message });
    }
});

app.get('/getVoterbyID/:voterid', async (req, res) => {
    try {
        const id = req.params.voterid;
        let voter;
        if (mongoose.Types.ObjectId.isValid(id)) {
            voter = await Voter.findById(id);
        } else {
            voter = await Voter.findOne({ voterid: id });
        }

        if (voter) {
            res.json({ success: true, voter });
        } else {
            res.json({ success: false, message: 'Voter not found' });
        }
    } catch (err) {
        res.json({ success: false, error: err.message });
    }
});

app.get('/getVoter', async (req, res) => {
    try {
        const voters = await Voter.find();
        res.json({ success: true, voter: voters, data: voters });
    } catch (err) {
        res.json({ success: false, error: err.message });
    }
});

app.patch('/getCandidate/:id', async (req, res) => {
    try {
        const election = await Election.findOne();
        if (election && !election.isVotingOpen) {
            return res.json({ success: false, message: 'Voting is already closed' });
        }

        const candidate = await Candidate.findById(req.params.id);
        if (candidate) {
            candidate.votes += 1;
            await candidate.save();
            res.json({ success: true, votes: candidate.votes });
        } else {
            res.json({ success: false, message: 'Candidate not found' });
        }
    } catch (err) {
        res.json({ success: false, error: err.message });
    }
});

app.patch('/updateVoter/:id', async (req, res) => {
    try {
        const voter = await Voter.findById(req.params.id);
        if (voter) {
            voter.voteStatus = true;
            await voter.save();
            res.json({ success: true, voter });
        } else {
            res.json({ success: false, message: 'Voter not found' });
        }
    } catch (err) {
        res.json({ success: false, error: err.message });
    }
});

app.get('/getDashboardData', async (req, res) => {
    try {
        const voters = await Voter.countDocuments();
        const candidates = await Candidate.countDocuments();
        const votesCast = await Voter.countDocuments({ voteStatus: true });
        res.json({ success: true, voterCount: voters, candidateCount: candidates, votesCount: votesCast });
    } catch (err) {
        res.json({ success: false, error: err.message });
    }
});

app.delete('/deleteCandidate/:id', async (req, res) => {
    try {
        await Candidate.findByIdAndDelete(req.params.id);
        res.json({ success: true });
    } catch (err) {
        res.json({ success: false, error: err.message });
    }
});

app.delete('/deleteVoter/:id', async (req, res) => {
    try {
        await Voter.findByIdAndDelete(req.params.id);
        res.json({ success: true });
    } catch (err) {
        res.json({ success: false, error: err.message });
    }
});

// Election Management Endpoints
app.get('/election/status', async (req, res) => {
    try {
        const election = await Election.findOne();
        res.json({ success: true, election });
    } catch (err) {
        res.json({ success: false, error: err.message });
    }
});

app.post('/election/finalize', async (req, res) => {
    try {
        const candidates = await Candidate.find().sort({ votes: -1 });
        if (candidates.length === 0) {
            return res.json({ success: false, message: 'No candidates found' });
        }

        const winner = candidates[0];
        const totalVotes = candidates.reduce((sum, c) => sum + c.votes, 0);

        const election = await Election.findOne();
        election.isVotingOpen = false;
        election.finalWinner = winner;
        election.totalVotes = totalVotes;
        election.updatedAt = Date.now();
        await election.save();

        res.json({ success: true, winner, totalVotes });
    } catch (err) {
        res.json({ success: false, error: err.message });
    }
});

app.post('/election/reset', async (req, res) => {
    try {
        const election = await Election.findOne();
        election.isVotingOpen = true;
        election.finalWinner = null;
        election.totalVotes = 0;
        election.updatedAt = Date.now();
        await election.save();

        res.json({ success: true, message: 'Election reset successfully' });
    } catch (err) {
        res.json({ success: false, error: err.message });
    }
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
