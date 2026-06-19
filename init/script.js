const mongoose=require("mongoose");
const data=require("./data.js")
const listing=require("../models/listing.js")
const mongo_url='mongodb://127.0.0.1:27017/wanderLust';
main().then(res =>{
    console.log("connect to db")
}).catch(err => console.log(err));

async function main() {
  await mongoose.connect(mongo_url);
}

const initdb=async() =>{
  await listing.deleteMany({});
  await listing.insertMany(data.data)
  console.log("inserted succesfully");
}
initdb();


