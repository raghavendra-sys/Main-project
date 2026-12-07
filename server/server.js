const express = require("express");
const session = require("express-session");
const cookieParser = require("cookie-parser");

const app = express();

app.use(session({
    secret: "my-secret-key",
    resave: false,
    saveUninitialized: false,
    cookie: {
        maxAge: 1000 * 60 * 60
    }
}));

app.get("/register",(req,res) => {
    let {name = anonymous} = req.query;
    req.session.name=name;
    res.redirect("/hello")
})
app.get("/hello",(req,res) =>{
    res.send(`helo ${req.session.name}`)
})
app.listen(8080,(req,res) => {
    console.log("runiing")
})