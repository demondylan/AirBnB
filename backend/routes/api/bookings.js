const express = require("express");
const { setTokenCookie, requireAuth } = require("../../utils/auth");
const { Spot, SpotImage, User, sequelize, Review, ReviewImage, Booking } = require("../../db/models");
const { check } = require("express-validator");
const { handleValidationErrors } = require("../../utils/validation");
const sequelized = require("sequelize");
const image = require("../../db/models/reviewimage");
const spot = require("../../db/models/spot");
const router = express.Router();

router.get('/current', requireAuth, async (req, res) => {
  const bookings = await Booking.findAll({where: {userid: req.user.id}, include: [{model: Spot, attributes: ['id','ownerId','address','city','state','country','lat','lng','name','price']}], order: [['startDate','ASC']]});
  for (const booking of bookings) {
    const image = await SpotImage.findOne({where: {spotId: booking.spotid, previewImage: true}, attributes: ['url']});
    booking.setDataValue('previewImage', image ? image.url : null);
  }
  return res.json(bookings);
});


router.put('/:bookingId', requireAuth, async (req, res, next) => {
  const service = require('../../utils/stayscapeBookings');
  try { return res.json(await service.update(req.params.bookingId, req.user.id, req.body)); }
  catch (err) { return service.respond(err, res, next); }
});

router.delete('/:bookingId', requireAuth, async (req, res, next) => {
  const service = require('../../utils/stayscapeBookings');
  try { await service.cancel(req.params.bookingId, req.user.id); return res.json({message: 'Successfully deleted'}); }
  catch (err) { return service.respond(err, res, next); }
});

// Host dashboard: only the authenticated owner's properties and reservations.
router.get('/host/overview', requireAuth, async (req,res) => {
  const spots = await Spot.findAll({where:{ownerId:req.user.id},attributes:['id','name','city','state','country','price'],order:[['id','ASC']]});
  const ids=spots.map(s=>s.id);
  const bookings=ids.length?await Booking.findAll({where:{spotid:{[require('sequelize').Op.in]:ids}},attributes:['id','spotid','startDate','endDate'],order:[['startDate','ASC']]}):[];
  const images=ids.length?await SpotImage.findAll({where:{spotId:{[require('sequelize').Op.in]:ids},previewImage:true},attributes:['spotId','url']}):[];
  const reviews=ids.length?await Review.findAll({where:{spotid:{[require('sequelize').Op.in]:ids}},attributes:['spotid','stars']}):[];
  return res.json({properties:spots.map(s=>{const ratings=reviews.filter(r=>Number(r.spotid)===Number(s.id));return {...s.toJSON(),previewImage:images.find(i=>Number(i.spotId)===Number(s.id))?.url||null,reviewCount:ratings.length,rating:ratings.length?ratings.reduce((a,r)=>a+Number(r.stars),0)/ratings.length:null};}),bookings});
});
module.exports = router;