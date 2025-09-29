const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const db = require('../models');
const { Op } = require('sequelize');

// Admin: add store
router.post('/', auth, async (req,res)=>{
  try{
    if(req.user.role !== 'admin') return res.status(403).json({message:'Forbidden'});
    const {name,email,address,ownerId} = req.body;
    const s = await db.Store.create({name,email,address,ownerId});
    res.json(s);
  }catch(err){console.error(err);res.status(500).json({message:'Error'})}
});

// List stores (any authenticated user)
router.get('/', auth, async (req,res)=>{
  try{
    const {q,address,sortBy,order,limit} = req.query;
    const where = {};
    if(q) where.name = {[Op.like]: `%${q}%`};
    if(address) where.address = {[Op.like]: `%${address}%`};
    const stores = await db.Store.findAll({where, include:[{model:db.Rating}], order:[[sortBy||'id', order||'ASC']], limit: limit?parseInt(limit):100});
    // compute average and user's rating
    const result = await Promise.all(stores.map(async s=>{
      const ratings = s.Ratings || [];
      const avg = ratings.length? (ratings.reduce((a,b)=>a+b.score,0)/ratings.length):null;
      const userRatingObj = await db.Rating.findOne({where:{storeId:s.id, userId:req.user.id}});
      return {id:s.id,name:s.name,email:s.email,address:s.address, average:avg, userRating: userRatingObj?userRatingObj.score:null};
    }));
    res.json(result);
  }catch(err){console.error(err);res.status(500).json({message:'Error'})}
});

// Get store details
router.get('/:id', auth, async (req,res)=>{
  const s = await db.Store.findByPk(req.params.id, {include:[{model:db.Rating, include:[{model:db.User, attributes:['id','name','email']}]}]});
  res.json(s);
});

module.exports = router;
