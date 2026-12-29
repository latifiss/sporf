'use strict';
const express=require('express');
const TopPlayer=require('../../../../models/football/competitions/top-scorers/top-scorers.model');
const controller=require('../../../../controllers/football/competitions/top-scorers/top-scorers.controller');
const router=express.Router();
router.post('/',controller.createOrUpdateTopPlayers);router.get('/',controller.getTopPlayers);
router.post('/batch',async(req,res)=>{try{const {competition_id,season_year,data}=req.body;if(!competition_id||!season_year||!Array.isArray(data))return res.status(400).json({success:false,message:'Missing required fields: competition_id, season_year, data(array)'});const results=await Promise.all(data.map(({category,players})=>{if(!category||!Array.isArray(players))throw new TypeError('Each category requires a players array');return TopPlayer.findOneAndUpdate({competition_id,season_year,category},{$set:{competition_id,season_year,category,players:players.map((player,index)=>({...player,rank:index+1}))}},{upsert:true,new:true,runValidators:true,setDefaultsOnInsert:true});}));return res.status(200).json({success:true,message:'Batch operation completed',count:results.length,data:results});}catch(error){return res.status(400).json({success:false,error:error.message});}});
router.get('/:competition_id/:season_year/:category',controller.getCategoryRankings);router.delete('/:competition_id/:season_year/:category',controller.deleteTopPlayers);module.exports=router;
