const mongoose=require("mongoose");
const data=require("./data.js")
const listing=require("../models/listing.js")
const login=require("../models/login.js")
const logindata=require("./usesampledata.js");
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
  let admin = await login.findOne({ username: "admin2" });

    await listing.updateMany(
        {},
        { $set: { owner: admin._id } }
    );

    console.log("owner added successfully");

  console.log("inserted succesfully");
}
initdb();
const init2=async() => {
  await login.insertOne(logindata);
  console.log("data inserted succesfully");
}
init2();


