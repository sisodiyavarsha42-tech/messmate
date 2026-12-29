const dns = require("dns");

dns.setServers(["8.8.8.8", "8.8.4.4"]);
require("dotenv").config();
const express = require("express");
const app = express();
const port = process.env.PORT || 8080;
const mongoose=require("mongoose");
const  Food = require("./models/food.js");
const path = require("path");
const methodOverride = require("method-override");
const ejsmate = require("ejs-mate");
const Review = require("./models/reviews.js");
const passport = require("passport");
const LocalStrategy = require("passport-local");
const user = require("./models/user.js");
const session = require("express-session");
const {islogin}=require("./middleware/islogin.js");
const isAdmin = require("./middleware/isAdmin.js");
const mongo_url = process.env.MONGO_URL;
async function main() {
    await mongoose.connect(mongo_url);
    console.log("Connection successful");  
}
main()
    .then((res) => {
    
    }).catch((err) => {
            console.error(err);
           
        });
// BASIC CONFIGURATION
app.engine("ejs", ejsmate);
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "/views"));
app.use(express.static(path.join(__dirname, "/public")));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(methodOverride("_method")); 
app.use(express.urlencoded({ extended: true }));

// SESSION CONFIGURATION
app.use(session({
    secret: "mysuperstr",
    resave: false,
    saveUninitialized: false,
    cookie: {
        maxAge: 7 * 24 * 60 * 60 * 1000,
        httpOnly: true
    }
}));




app.use(passport.initialize());
app.use(passport.session());

passport.use(new LocalStrategy(user.authenticate()));

passport.serializeUser(user.serializeUser());
passport.deserializeUser(user.deserializeUser());
app.use((req, res, next) => {
   
    res.locals.curruser = req.user;
    next();
});



//signup get route
app.get("/signup",(req,res)=>{
    res.render("Auth/signup.ejs");
});
//signup post route
app.post("/signup",async(req,res)=>{
    let{username,email,password}=req.body;
    const newuser=new user({  username,email,role: "student"})
    const registereduser=await user.register(newuser,password);
         res.redirect("/");
});
//login get route
app.get("/login",(req,res)=>{
    res.render("Auth/login.ejs")
});
//login post route
app.post("/login", passport.authenticate("local", {
    failureRedirect: "/login"
}), (req, res) => {

    console.log("Logged in user:", req.user);
    console.log("User role:", req.user.role);

    if (req.user.role === "admin") {
        return res.redirect("/admin");
    }

    res.redirect("/");
});
//logout route
app.get("/logout",(req,res,next)=>{
  req.logout((err)=>{
    if(err){
        return next(err);
    }
    res.redirect("/");
  })
});
//Admin route
app.get("/admin", isAdmin, async (req, res) => {
    try {
        const allfoods = await Food.find({});
        const allreviews = await Review.find({});

        res.render("admin/dashboard.ejs", {
            allfoods,
            allreviews
        });
    } catch (err) {
        console.log(err);
        res.status(500).send("Unable to load dashboard");
    }
});
//admin new route
app.get("/admin/foods/new", isAdmin, (req, res) => {
    res.render("admin/new.ejs");
});
//new post route
app.post("/admin/foods", isAdmin, async (req, res) => {
    try {
        const { foodename, menu, description, image } = req.body;

        const newFood = new Food({
            foodename,
            menu,
            description,
            image: {
                filename: "listingimage",
                url: image
            }
        });

        await newFood.save();

        res.redirect("/admin");
    } catch (err) {
        console.log(err);
        res.status(500).send("Unable to add meal");
    }
});
// Edit meal form
app.get("/admin/foods/:id/edit", isAdmin, async (req, res) => {
    try {
        const { id } = req.params;
        const food = await Food.findById(id);

        if (!food) {
            return res.status(404).send("Meal not found");
        }

        res.render("admin/edit.ejs", { food });
    } catch (err) {
        console.log(err);
        res.status(500).send("Unable to load meal");
    }
});

// Update meal
app.put("/admin/foods/:id", isAdmin, async (req, res) => {
    try {
        const { id } = req.params;
        const { foodename, menu, description, image } = req.body;

        await Food.findByIdAndUpdate(id, {
            foodename,
            menu,
            description,
            image: {
                filename: "listingimage",
                url: image
            }
        }, { runValidators: true });

        res.redirect("/admin");
    } catch (err) {
        console.log(err);
        res.status(500).send("Unable to update meal");
    }
});
app.delete("/admin/foods/:id", isAdmin, async (req, res) => {
    try {
        const { id } = req.params;

        const deletedFood = await Food.findByIdAndDelete(id);

        if (!deletedFood) {
            return res.status(404).send("Meal not found");
        }

        res.redirect("/admin");
    } catch (err) {
        console.log(err);
        res.status(500).send("Unable to delete meal");
    }
});
app.get("/", async (req, res) => {
    const allfoods = await Food.find({});
    res.render("index.ejs", { allfoods });
});
app.get("/about", islogin,(req, res) => {
    res.render("about.ejs");
});
app.get("/rating", islogin,async (req, res) => {
    try {
        const allfoods = await Food.find({});
        res.render("rating.ejs", { allfoods });
    } catch (err) {
        console.log(err);
        res.status(500).send("Unable to load rating form");
    }
});
app.get("/reviews", islogin,async (req, res) => {
    try {
        const allreviews = await Review.find({})
            .populate("meal")
            .sort({ createdAt: -1 });

        res.render("review.ejs", { allreviews });
    } catch (err) {
        console.log(err);
        res.status(500).send("Unable to load reviews");
    }
});
app.post("/reviews", async (req, res) => {
    try {
        const { meal, rating, feedback ,name} = req.body;
          
        const newReview = new Review({
            meal: meal,
            rating: Number(rating),
            feedback: feedback,
            name:name,
        });

        await newReview.save();

        res.redirect("/reviews");

    } catch (err) {
        console.log(err);
        res.status(500).send("Unable to submit review");
    }
});
//delete route
app.delete("/reviews/:id",islogin,async (req, res) => {
    let { id } = req.params;

      let delitem = await Review.findByIdAndDelete(id);
      console.log(delitem);
    res.redirect("/reviews");
});
app.listen(port, "0.0.0.0", () => {
    console.log(`MessMate running on port ${port}`);
});
