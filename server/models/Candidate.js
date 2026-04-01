const mongoose = require('mongoose');

const candidateSchema = new mongoose.Schema({
    fullName: { type: String, required: true },
    age: { type: Number, required: true },
    party: { type: String, required: true },
    bio: { type: String, required: true },
    image: { type: String, required: false },
    symbol: { type: String, required: false },
    votes: { type: Number, default: 0 }
});

module.exports = mongoose.model('Candidate', candidateSchema);
