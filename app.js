const express = require("express")
const cookieParser = require("cookie-parser")
const app = express()

const cors = require("cors")
const corsOptions = {
    origin: "http://localhost:5173",
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-type", "Authorization"],
    credentials: true,
}
app.use(cors(corsOptions))
app.use(express.json())
app.use(cookieParser())

const indexRouter = require("./routes/index.js")
const userRouter = require("./routes/user.js")

app.use('/', indexRouter)
app.use('/user', userRouter)

module.exports = app