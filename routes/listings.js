const express=require("express");
const router=express.Router();
const wrapAsync=require("../utilits/wrapasync.js")
const ExpressError=require("../utilits/ExpressError.js");
const {listingSchema,reviewSchema} =require("../schema.js");
const review=require("../models/review.js")
const listing=require("../models/listing.js")
const login=require("../models/login.js");
const passport = require("passport");
const { isLoggedIn } = require("../middleware.js");
const multer  = require('multer')
const {storage}=require("../cloud-config.js")
const upload = multer({ storage})
const mbxGeocoding = require('@mapbox/mapbox-sdk/services/geocoding');
const mapToken=process.env.MAP_TOKEN;
const geocodingClient = mbxGeocoding({ accessToken: mapToken });

const validateListing = (req,res,next) => {
    let {error} = listingSchema.validate(req.body);
    if(error){
        let errMsg=error.details.map((el) => el.message).join(",")
        throw new ExpressError(400,errMsg);
    }else{
        next();
    }
}

const validateReview= (req,res,next) => {
    let {error} = reviewSchema.validate(req.body);
    if(error){
        console.log(error.details)
        let errMsg=error.details.map((el) => el.message).join(",")
        throw new ExpressError(400,errMsg);
    }else{
        next();
    }
}
          


       router.post("/listing", isLoggedIn, validateListing,upload.single("listing[image]") ,wrapAsync(async (req, res, next) => {

let response=await geocodingClient.forwardGeocode({
  query: req.body.listing.location,
  limit: 1
})
  .send()
  
    let { title, description, image, price, location, country } = req.body.listing;

    let newListing = await listing.create({
        title,
        description,
        image :{
            url : req.file.path,
            filename : req.file.filename
        },
        price,
        location,
        country,
        owner: req.user._id,
        geometry : response.body.features[0].geometry
    });
    console.log(response.body.features[0].geometry)
    console.log(req.file.path)
    console.log("CREATED:", newListing);

    req.flash("success", "New Listing Created");
    res.redirect("/listing");
}));

















       



//deletelistings//
router.delete("/listing/:id",isLoggedIn,wrapAsync(async(req,res) =>{
    let {id} = req.params;
    let deletedpost=await listing.findByIdAndDelete(id);
    console.log(deletedpost);
     req.flash("success","Listing Deleted Succesfully");
    res.redirect("/listing")
})),
//updatelisting//
router.put("/listing/:id",upload.single("image[url]"),isLoggedIn,wrapAsync(async(req,res) =>{
    let {id} = req.params;
    let { filename, path: url } = req.file;
    
   let updatedlisting =await listing.findByIdAndUpdate(id,req.body)
   updatedlisting.image={url,filename};
   await updatedlisting.save();
   req.flash("success","Listing Updated Succesfully");
   res.redirect("/listing");
}))
router.get("/admin",(req,res) =>{
    throw new ExpressError(201,"acces denied")
})
//getlisting//
router.get("/listing",wrapAsync(async(req,res)=>{
    
         console.log("hitting route list")
        const alllistings=await listing.find().populate("owner");
       
        res.render("listings/index.ejs",{alllistings})    
        console.log(alllistings)
}));

router.get("/listing/:id/edit",wrapAsync(async (req,res) =>{
    let {id} =req.params;
    const editlist=await listing.findById(id)
    let updatedimage=editlist.image.url;
    let updated2img = updatedimage.replace("/upload","/upload/h_300,w_250")
    res.render("listings/edit",{editlist,updated2img})
}))
router.get("/listing/new",isLoggedIn,(req,res) =>{
    console.log("AUTH:", req.isAuthenticated());
    console.log("USER:", req.user);
       if(req.session.returnTo){
        res.redirect(req.session.returnTo);
       }
       res.render("listings/new.ejs")
})



router.get("/listing/:id",isLoggedIn,wrapAsync(async(req,res) =>{
   let {id} =req.params;
   const splist = await listing.findById(id).populate("reviews").populate("owner");
   console.log(splist)
   res.render("listings/show",{splist})
}))
//router.post("/listing/:id/reviews",validateReview,wrapAsync(async(req,res) => {
  //  let list=await listing.findById(req.params.id);
   // let Review=await review.create(req.body.review);
   /// list.reviews.push(Review);
//await Review.save();
   // await list.save();
   // res.redirect(`/listing/${list._id}`);
//}))
//router.delete("/listing/:id/reviews/:reviewId",wrapAsync(async(req,res) => {
   // let {id,reviewId}=req.params;
   // await listing.findByIdAndUpdate(id,{$pull : {reviews : reviewId}})
   // await review.findByIdAndDelete(reviewId);
   // res.redirect(`/listing/${id}`)
//}))

module.exports = router;