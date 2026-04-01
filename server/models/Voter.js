const mongoose = require('mongoose');

const voterSchema = new mongoose.Schema({
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    state: { type: String, required: true },
    city: { type: String, required: true },
    dob: { type: Date, required: true },
    age: { type: Number, required: true },
    voterid: { type: String, required: true, unique: true },
    phone: { type: String, required: true },
    image: { type: String, required: false },
    email: { type: String, required: true, unique: true },
    pass: { type: String, required: true },
    voteStatus: { type: Boolean, default: false }
});

module.exports = mongoose.model('Voter', voterSchema);
