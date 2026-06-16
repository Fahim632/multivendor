const mongoose = require('mongoose');
const { Schema } = mongoose
const bcrypt = require('bcryptjs');

const userSchema = new Schema({
    name: {
        type: String,
        required: [true, "Name is required"],
        trim: true,
        minlength: 2
    },
    email: {
        type: String,
        required: [true, " Email is required "],
        unique: true,
        trim: true
    },
    phone: {
        type: String,
        unique: true,
        // sparse dewer karon hocche Number nadile jaty null value dupllicate na hoy
        sparse: true
    },
    password: {
        type: String,
        minlength: 8,
        select: false
    },
    role: {
        type: String,
        enum: ['customer', 'vendor', 'admin'],
        default: false
    },
    isEmailVerified: {
        type:  Boolean,
        default: false
    },
    refreshToken: [{
        type: String,
        createAt: {
            type: Date, default: Date.now
        }
    }],

    createAt: {
        type: Date, default: Date.now
    }
},{timestamps: true});

//pass hash

userSchema.pre('save',async function(next){
    if(!this.isModified('password')) return 

    const salt = await bcrypt.genSalt(12)
    this.password = await bcrypt.hash(this.password, salt)
})

// compare password

userSchema.methods.comparePassword = async function (candidatePassword) {
    return await bcrypt.compare(candidatePassword, this.password)
}

module.exports = mongoose.model('User',userSchema);