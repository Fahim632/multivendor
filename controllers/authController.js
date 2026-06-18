const User = require("../models/User")
const VarificationToken = require("../models/varificationToken")
const jwt = require('jsonwebtoken')
const { validationResult } = require('express-validator')
const nodemailer = require('nodemailer')
const {v4: uuidv4} = require('uuid')


exports.register = async (req, res) => {
    try {
        const { name, email, password, phone, role } = req.body

        //simple validation
        if(!name || !email || !password){
            return res.status(400).json({
                success: false,
                message: 'Name, Email and Password are required'
            })
        }
        // check if user already axists
        const existingUser = await User.findOne({email})
        if(existingUser){
            return res.status(409).json({
                success: false,
                message: 'Email already used'
            })
        }

        // Create user
        let user = new User({
            name: name,
            email: email,
            password: password,
            phone: phone || undefined,
            role: role || 'customer'
        })
        // save user
        await user.save()

        // Create varification token
        const token = uuidv4();
        await new VarificationToken({userId: user._id, token}).save();

        //Send email
        const transporter = nodemailer.createTransport({
            service: process.env.EMAIL_SERVICE,
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASSWORD,
            }
        })

        const verificationUrl = `${process.env.APP_URL}/api/v1/auth/varify-email?token=${token}&email=${user.email}`

        const mailOption={
            from: `"Multivendor Shop", <${process.env.EMAIL_USER}>`,
            to: user.email,
            subject: 'Verify your email - Multivendor Ecommerce',
            html: `
                <h2>Welcome to our platform</h2>
                <p>Hi ${user.name}</p>
                <p>Thanks for your registration. Please verify your email by clilcking the link below</p>
                <a href=${verificationUrl}>Verify Email</a>
                <p>this link will be expire in 24 houres</p>
                <p>Best regards, <br> team Multivendor</p>
            `
        }

        try {
            await transporter.sendMail(mailOption);
            console.log('Email send');
        } catch (error) {
            console.log('Email send error: ', error)
        }

        res.status(201).json({
            success: true,
            message: "registration success full ! Please login",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                role: user.role
            }
        })

    } catch (error) {
        console.log(error)
        res.status(500).json({
            success: false,
            message: 'Server error during registration'
        })
    }
} 
