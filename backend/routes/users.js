const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const db = require('../models');
const bcrypt = require('bcrypt');

// Admin: create user (any role)
router.post('/create', auth, async (req,res)=>{
  try{
    if(req.user.role !== 'admin') return res.status(403).json({message:'Forbidden'});
    const {name,email,password,address,role} = req.body;
    const hash = await bcrypt.hash(password, 10);
    const u = await db.User.create({name,email,password:hash,address,role});
    res.json({message:'Created', user:u});
  }catch(err){console.error(err);res.status(500).json({message:'Error'})}
});

// Get users (admin) with filters and sorting
router.get('/', auth, async (req,res)=>{
  try{
    if(req.user.role !== 'admin') return res.status(403).json({message:'Forbidden'});
    const {q,role,sortBy,order,page,limit} = req.query;
    const where = {};
    if(q) where.name = {[db.Sequelize.Op.like]: `%${q}%`};
    if(role) where.role = role;
    const users = await db.User.findAll({where, order: [[sortBy || 'id', order || 'ASC']], limit: limit?parseInt(limit):100});
    res.json(users);
  }catch(err){console.error(err);res.status(500).json({message:'Error'})}
});

// Update password
router.put('/password', auth, async (req,res)=>{
  try{
    const {oldPassword, newPassword} = req.body;
    const user = await db.User.findByPk(req.user.id);
    const ok = await bcrypt.compare(oldPassword, user.password);
    if(!ok) return res.status(400).json({message:'Old password incorrect'});
    const hash = await bcrypt.hash(newPassword, 10);
    user.password = hash;
    await user.save();
    res.json({message:'Password updated'});
  }catch(err){console.error(err);res.status(500).json({message:'Error'})}
});

module.exports = router;
