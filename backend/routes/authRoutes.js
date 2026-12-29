const express = require('express');
const router = express.Router();
const {registerUser,loginUser,getUsers} = require("../contoller/authcontoller");
const protect=require('../middleware/authmiddlerware');
const admin=require('../middleware/adminmiddleware');

router.post("/register",registerUser);
router.post("/login",loginUser);
router.post("/user",protect,getUsers);
router.post("/admin",protect,admin,getUsers);
router.post("/verify-email",async (req, res) => {
    const { email } = req.body;
    if (!email) {
        return res.status(400).json({ message: 'Email is required' });
    }   
    return res.status(501).json({ message: 'Email verification is not implemented' });
}

);  
   

module.exports = router;
