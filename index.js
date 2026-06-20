require("dotenv").config();
const express=require("express");
const app=express();
const mongoose=require("mongoose")
const path = require("path");
var methodOverride = require('method-override')
const listing=require("./models/listing.js")
const ejsMate=require("ejs-mate")
app.set("view engine","ejs");

app.use(express.static(path.join(__dirname, "public")));
app.engine("ejs",ejsMate)
app.use(methodOverride("_method"));
app.use(methodOverride('X-HTTP-Method-Override'))
app.use(express.urlencoded({extended : true}))
//const mongo_url="mongodb://127.0.0.1:27017/wanderLust";

async function main() { 
    await mongoose.connect(process.env.MONGO_URL) .then(() => console.log("DB connected"))
  .catch(err => console.log(err));
}
main().then(res =>{
    console.log("connect to db")
}).catch(err => console.log(err));
app.get("/", (req,res)=>{
    
    res.redirect("/listing");
});

app.post("/listing",async(req,res) =>{
   let {title,description,image,price,location,country} =req.body;
   await listing.insertOne(
    {title,
        description,
        image,price,
        location,
        country
    });
     res.redirect("/listing")

})
app.delete("/listing/:id",async(req,res) =>{
    let {id} = req.params;
    let deletedpost=await listing.findByIdAndDelete(id);
    console.log(deletedpost);
    res.redirect("/listing")
})
app.put("/listing/:id",async(req,res) =>{
    let {id} = req.params;
   await listing.findByIdAndUpdate(id,req.body)
   res.redirect("/listing");
})
app.get("/listing", async(req,res)=>{
    try{
         console.log("hitting route list")
        const alllistings=await listing.find();
       
        res.render("listings/index",{alllistings})
    }catch(err){
        console.log(err);
    res.status(500).send("Server Error");
    }
});
app.get("/listing/:id/edit",async (req,res) =>{
    let {id} =req.params;
    const editlist=await listing.findById(id)
    res.render("listings/edit",{editlist})
})
app.get("/listing/new",(req,res) =>{
    res.render("listings/new")
})
app.get("/listing/:id",async(req,res) =>{
   let {id} =req.params;
   const splist = await listing.findById(id)
   res.render("listings/show",{splist})
})
const port=process.env.PORT || 3000;
app.listen(port,()=>{
    console.log("server is runing")
})
console.log("index file reloading")
