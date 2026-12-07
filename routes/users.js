const express = require("express");
const router = express.Router();
const passport = require("passport");
const login = require("../models/login.js");


// LOGIN PAGE
router.get("/login", (req, res) => {
    res.render("Users/login.ejs");
});
router.get("/signup",(req,res) =>{
    console.log("sign up route hot")
    res.render("Users/signup.ejs")
})

router.post("/signup",async(req,res) =>{
     try {
        console.log(req.body)
        let { username, password } = req.body;

        let newUser = new login({
            username: username
        });

        let registeredUser = await login.register(newUser, password);

        req.login(registeredUser, (err) => {
            if (err) {
                return next(err);
            }

            req.flash("success", "Welcome to Wanderlust!");
            res.redirect("/listing");
        });

    } catch (err) {
        console.log(err);
        req.flash("failure", err.message);
        res.redirect("/signup");
    }


})

// LOGIN
router.post(
    "/login",
    passport.authenticate("local", {
        failureRedirect: "/login",
        failureFlash: true
    }),
    (req, res) => {

        req.flash("success", "Welcome to Wanderlust!");

        res.redirect("/listing");
    }
);


// LOGOUT
router.get("/logout", (req, res, next) => {

    req.logout((err) => {

        if (err) {
            return next(err);
        }

        req.flash("success", "You have been logged out!");

        res.redirect("/listing");
    });
});


module.exports = router;