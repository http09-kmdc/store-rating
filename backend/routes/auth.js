const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('../models');
require('dotenv').config();

// Signup (normal users)
router.post('/signup', async (req,res)=>{
  try{
    const {name,email,password,address} = req.body;
    if(!name || !email || !password) return res.status(400).json({message:'Missing fields'});
    if(name.length < 20 || name.length > 60) return res.status(400).json({message:'Name length must be 20-60'});
    if(password.length <8 || password.length>16) return res.status(400).json({message:'Password length must be 8-16'});
    const hash = await bcrypt.hash(password, 10);
    const user = await db.User.create({name,email,password:hash,address,role:'user'});
    res.json({message:'User created', user:{id:user.id,email:user.email}});
  }catch(err){ console.error(err); res.status(500).json({message:'Error'})}
});

// Login (all users)
router.post('/login', async (req,res)=>{
  try{
    const {email,password} = req.body;
    const user = await db.User.findOne({where:{email}});
    if(!user) return res.status(400).json({message:'Invalid credentials'});
    const ok = await bcrypt.compare(password, user.password);
    if(!ok) return res.status(400).json({message:'Invalid credentials'});
    const token = jwt.sign({id:user.id,role:user.role,name:user.name,email:user.email}, process.env.JWT_SECRET, {expiresIn:'7d'});
    res.json({token, role:user.role});
  }catch(err){ console.error(err); res.status(500).json({message:'Error'})}
});

module.exports = router;
