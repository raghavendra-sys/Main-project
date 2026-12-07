const dns = require("dns");

dns.setServers(["8.8.8.8", "8.8.4.4"]);

if (process.env.NODE_ENV !== "production") {
    require("dotenv").config();
}

const express=require("express");
const app=express();
const mongoose=require("mongoose")
const path = require("path");
var methodOverride = require('method-override')
const listing=require("./models/listing.js")
const ejsMate=require("ejs-mate")
const wrapAsync=require("./utilits/wrapasync.js")
const ExpressError=require("./utilits/ExpressError.js");
const { throws } = require("assert");
const session=require("express-session");
const MongoStore = require('connect-mongo').default;

const {listingSchema,reviewSchema} =require("./schema.js");
const flash=require("connect-flash");
const review=require("./models/review.js")
const passport = require("passport");
const LocalStrategy = require("passport-local").Strategy;
const Login = require("./models/login");
const userRouter = require("./routes/users.js");



app.set("view engine","ejs");
app.use(express.json())
app.use(express.static(path.join(__dirname, "public")));
app.engine("ejs",ejsMate)
app.use(methodOverride("_method"));
app.use(methodOverride('X-HTTP-Method-Override'))
app.use(express.urlencoded({extended : true}))
const db_url= process.env.ATLAS_URL;

const store=MongoStore.create({
    mongoUrl : db_url,
    crypto : {
        secret :process.env.SECRET
    },
    touchAfter : 24 * 3600
});
store.on("error", (err) => {
    console.log("Error in mongo session store", err);
});
const sessionOptions = {
    store,
    secret: process.env.SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        maxAge: 60 * 1000
    }
};
   
app.use(session(sessionOptions));
app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(Login.authenticate()));

passport.serializeUser(Login.serializeUser());
passport.deserializeUser(Login.deserializeUser());
app.use(flash());


app.use((req,res,next) => {
    res.locals.success=req.flash("success");
     res.locals.failure = req.flash("failure");
     res.locals.currUser=req.user || null;
    

    next();
})

const listingss=require("./routes/listings.js")
const reviewss=require("./routes/review.js")
async function main() {
    try {
        await mongoose.connect(db_url, {
            serverSelectionTimeoutMS: 10000
        });

        console.log("Atlas connected successfully");

    } catch (err) {
        console.log("Main error:", err.message);

        for (const [host, server] of err.reason?.servers ?? []) {
            console.log("\nHost:", host);
            console.log("Server error:", server.error?.message);
            console.log("Full error:", server.error);
        }
    }
}

main();
app.get("/", (req,res)=>{
    
    res.redirect("/listing");
});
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
console.log("Database:", mongoose.connection.name);
console.log("Collection:", listing.collection.name);

app.use((req, res, next) => {
    console.log("REQUEST:", req.method, req.url);
    next();
});
app.use("/",listingss)
app.use("/", userRouter);
app.use("/listing/:id/reviews",reviewss)

app.all(/.*/,(req,res,next) =>{
    next(new ExpressError(404,"page not found"))
})
app.use((err,req,res,next) =>{
    const { statusCode = 500, message = "Something went wrong!" } = err;
    
     res.status(statusCode).render("listings/error", { err });
})

app.listen(3000,()=>{
    console.log("server is runing")
})

