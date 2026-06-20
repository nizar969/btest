require('dotenv').config()

const Mongoose = require('mongoose')

const connectDB = async () => {
    try {
        await Mongoose.connect(process.env.DBCONN)
        console.log("DataBase Connected")
    } catch (error) {
        console.log(error.message)
    }
}

module.exports = connectDB