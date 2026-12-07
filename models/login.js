const { required } = require("joi");
const mongoose=require("mongoose");
const passportLocalMongoose = require("passport-local-mongoose");
const loginSchema=new mongoose.Schema({
    username : {
        type : String,
        required : true
    },
    
})
loginSchema.plugin(passportLocalMongoose.default || passportLocalMongoose);
module.exports = mongoose.model("Login",loginSchema);