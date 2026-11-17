const express = require("express")
const router = express.Router()

const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');

const db = require('../config/db');

router.post("/signup", (req, res) => {
    
})

router.post("/login", (req, res) => {

})

module.exports = router