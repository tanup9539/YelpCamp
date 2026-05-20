const express=require('express')
const router=  express.Router();
const campgrounds=require('../controllers/campgrounds')
const catchAsync=require('../utils/catchAsync')
const Review=require('../models/review')
const Campground=require('../models/campground')
const {isLoggedIn, isAuthor, validateCampground}=require('../middleware')
const multer  = require('multer') //multer middleware for image upload
const {storage}= require('../cloudinary')
const upload = multer({ storage })
 

router.route('/')
    .get(catchAsync(campgrounds.index))
    .post(isLoggedIn, upload.array('image'), validateCampground, catchAsync(campgrounds.createCampground))
    

router.get('/new', isLoggedIn, campgrounds.renderNewForm)

router.route('/:id')    
    .get(isLoggedIn, validateCampground, catchAsync(campgrounds.showCampground))
    .put(isLoggedIn, isAuthor, upload.array('image'), validateCampground, catchAsync(campgrounds.updateCampground))
    .delete(isLoggedIn,isAuthor, catchAsync(campgrounds.deleteCampground))


router.get('/:id/edit',
    isLoggedIn, 
    isAuthor, 
    catchAsync(campgrounds.renderEditForm))


module.exports=router
