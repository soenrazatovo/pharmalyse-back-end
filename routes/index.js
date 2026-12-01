const requireAuth = require("../middlewares/jwt")
const express = require("express")
const router = express.Router()

router.get("/test", (req, res) => {
    res.json({ message : "Hello World !" })
})

router.get("/protected", requireAuth, (req, res) => {
    res.send({ message : "Hello World !", user: req.user })
})

module.exports = router