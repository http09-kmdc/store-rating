const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const db = require('../models');

// Submit or update rating
router.post('/:storeId', auth, async (req,res)=>{
  try{
    const {score, comment} = req.body;
    if(score <1 || score>5) return res.status(400).json({message:'Invalid score'});
    const existing = await db.Rating.findOne({where:{storeId:req.params.storeId, userId:req.user.id}});
    if(existing){
      existing.score = score; existing.comment = comment;
      await existing.save();
      return res.json(existing);
    }else{
      const r = await db.Rating.create({score,comment,storeId:req.params.storeId, userId:req.user.id});
      return res.json(r);
    }
  }catch(err){console.error(err);res.status(500).json({message:'Error'})}
});

// List ratings for a store (owner/admin)
router.get('/store/:storeId', auth, async (req,res)=>{
  try{
    const store = await db.Store.findByPk(req.params.storeId);
    if(!store) return res.status(404).json({message:'Store not found'});
    if(req.user.role==='owner' && store.ownerId !== req.user.id && req.user.role!=='admin') return res.status(403).json({message:'Forbidden'});
    const ratings = await db.Rating.findAll({where:{storeId:req.params.storeId}, include:[{model:db.User, attributes:['id','name','email']}] });
    res.json(ratings);
  }catch(err){console.error(err);res.status(500).json({message:'Error'})}
});

module.exports = router;
