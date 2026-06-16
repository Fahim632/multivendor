require('node:dns/promises').setServers(["1.1.1.1", "8.8.8.8"])

require('dotenv').config()
const express = require('express')
const mongoose = require('mongoose')
const cors = require('cors')
const cookieParser = require('cookie-parser')

const authRoutes = require('./routes/auth')

const app = express();

//middleware

app.use(express.json({limit: '10kb'}))
app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true
}))

app.use(cookieParser());

//Routes

app.use('/Api/v1/auth',authRoutes);

//mongodb connection

mongoose.connect(process.env.MONGODB_URL).then(()=>{
    console.log('Mongodb connection successfully')
}).catch((err)=>{
    console.log('Mongodb connection error: ',err)
})

//server
const port = process.env.PORT || 3000
app.listen(port,()=>{
    console.log(`server running on port ${port}`)
})

