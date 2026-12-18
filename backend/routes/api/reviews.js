const express = require("express");
const { setTokenCookie, requireAuth } = require("../../utils/auth");
const { Spot, SpotImage, User, sequelize, Review, ReviewImage } = require("../../db/models");
const { check } = require("express-validator");
const sequelized = require("sequelize");
const { handleValidationErrors } = require("../../utils/validation");

const router = express.Router();

const validateReview = [
    check('review')
        .exists({ checkFalsy: true })
        .withMessage('Review text is required'),
    check('stars')
        .isInt({ min: 1, max: 5 })
        .withMessage('Stars must be an integer from 1 to 5'),
    handleValidationErrors
];

router.get('/current', requireAuth, async (req, res) => {
    const reviews = await Review.findAll({
        where: {
            userid: req.user.id
        },

        include: [
            {
                model: User,
                attributes: ["id", "firstName", "lastName"],
                subQuery: false,
            },
            {
                model: Spot,
                attributes: ["id", "ownerId", "address", "city", "state", "country", "lat", "lng", "name", "price"],
                subQuery: false,
            },
            {
                model: ReviewImage,
                required: false,
                attributes: ["id", "url"],
                subQuery: false,
            }
        ]
    })
    res.json({ Review: reviews })
})

router.delete('/:reviewsId', requireAuth, async (req, res) => {
  const review = await Review.findByPk(req.params.reviewsId);
  if (!review) return res.status(404).json({message: "Review couldn't be found"});
  if (Number(review.userid) !== Number(req.user.id)) return res.status(403).json({message: 'Only the author can delete this review'});
  await review.destroy(); return res.json(review);
});


router.post('/:reviewId/images', requireAuth, async (req, res) => {
  const review = await Review.findByPk(req.params.reviewId);
  if (!review) return res.status(404).json({message: "Review couldn't be found"});
  if (Number(review.userid) !== Number(req.user.id)) return res.status(403).json({message: 'Only the author can add review images'});
  const {url} = req.body;
  try { if (typeof url !== 'string' || !['http:', 'https:'].includes(new URL(url).protocol)) throw new Error(); }
  catch (_) { return res.status(400).json({message: 'A valid HTTP(S) image URL is required'}); }
  return res.status(201).json(await ReviewImage.create({reviewid: review.id, url}));
});

router.put('/:reviewsid', requireAuth, validateReview, async (req, res) => {
  const review = await Review.findByPk(req.params.reviewsid);
  if (!review) return res.status(404).json({message: "Review couldn't be found"});
  if (Number(review.userid) !== Number(req.user.id)) return res.status(403).json({message: 'Only the author can edit this review'});
  const stars = Number(req.body.stars);
  if (!Number.isInteger(stars) || stars < 1 || stars > 5) return res.status(400).json({message: 'Stars must be an integer from 1 to 5'});
  await review.update({review: req.body.review, stars}); return res.json(review);
});
router.get('/:spotid/reviews', async (req, res, next) => {
    const id = req.params.spotid;
    const spots = await Spot.findAll({
        where: {
          id: id
        }
      })
      for await (let spot of spots) {
        const reviews = await Review.findAll({
                 where: {spotid: spot.id}
              })
        
              if (reviews.length) {
                 let sum = 0
        
                 reviews.forEach((review) => {
                 sum += review.stars
              })
                 sum = sum / reviews.length
                 spot.dataValues.AvgRatiing = sum
              } else {
                 spot.dataValues.AvgRatiing = 0
              }
              const previewImages = await SpotImage.findAll({
                where: {
                  spotid: req.user.id,
                   preview: true,
                },
                attributes: ["url"],
              });
              
              if (previewImages.length) {
                const image = previewImages.map((value) => value.url);
                spot.dataValues.previewImage = image[0];
              } else {
                spot.dataValues.previewImage = "No Image Url";
              }
        }
    return res.json(spots)

})

module.exports = router;