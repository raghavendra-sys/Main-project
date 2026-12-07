const mongoose=require("mongoose");
const review = require("./review");
const { listingSchema } = require("../schema");
const { string } = require("joi");
const ListingSchema = new mongoose.Schema({
    title :{
        type : String,
        required : true
    },
    description : String,
   image: {
   url : String,
   filename: String
},
    price : {
        type : Number,
        
    },
    location : String,
    country : String,
    reviews : [
        {
            type : mongoose.Schema.Types.ObjectId,
            ref : "Review"
        }
    ],
    owner : {
        type : mongoose.Schema.Types.ObjectId,
        ref : "Login"
    },
    geometry: {
    type: {
      type: String, // Don't do `{ location: { type: String } }`
      enum: ['Point'], // 'location.type' must be 'Point'
      required: true
    },
    coordinates: {
      type: [Number],
      required: true
    },
    cateogry : {
        type :String,
        enum : ["mountains","arctic","farms","deserts"]

    }
  }

});

ListingSchema.post("findOneAndDelete",async(listing) => {

  if(listing){

        await review.deleteMany({_id : {$in : listing.reviews}})
    }
})
module.exports=new mongoose.model("Listing",ListingSchema);
