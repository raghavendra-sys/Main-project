const mongoose=require("mongoose");
const ListingSchema = new mongoose.Schema({
    title :{
        type : String,
        required : true
    },
    description : String,
   image: {
    filename: String,
    url: {
        type: String,
        default: "https://unsplash.com/photos/leaning-tower-of-pisa-with-outstretched-hand-5oUCb0bghgc"
    }
},
    price : Number,
    location : String,
    country : String

});
const Listing=new mongoose.model("Listing",ListingSchema);
module.exports=Listing;