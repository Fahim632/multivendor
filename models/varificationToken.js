const mongoose = require('mongoose');
const { Schema } = mongoose
let varificationTokenSchema = new Schema({
    userId:{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    token: {
        type: String,
        required: true
    },
    createAt: {
        type: Date,
        default: Date.now,
        expires: 3600 * 24
    }
})

module.exports = mongoose.model('VarificationToken',varificationTokenSchema)