const express=require("express");
const router=express.Router({mergeParams : true});
const {listingSchema,reviewSchema} =require("../schema.js");
const wrapAsync=require("../utilits/wrapasync.js")
const review=require("../models/review.js")
const listing=require("../models/listing.js")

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

router.post("/",validateReview,wrapAsync(async(req,res) => {
    console.log(req.params.id)
    let list=await listing.findById(req.params.id);
    let Review=await review.create(req.body.review);
    list.reviews.push(Review);
    await Review.save();
    await list.save();
    res.redirect(`/listing/${list._id}`);
}))
router.delete("/:reviewId",wrapAsync(async(req,res) => {
    let {id,reviewId}=req.params;
    await listing.findByIdAndUpdate(id,{$pull : {reviews : reviewId}})
    await review.findByIdAndDelete(reviewId);
   
    res.redirect(`/listing/${id}`)
}))

module.exports=router;