const mongoose = require('mongoose');

const electionSchema = new mongoose.Schema({
    isVotingOpen: { type: Boolean, default: true },
    finalWinner: { type: Object, default: null },
    totalVotes: { type: Number, default: 0 },
    updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Election', electionSchema);
