//image: `https://picsum.photos/400?random=${Math.random()}`

if(process.env.NODE_ENV!=="production"){
    require('dotenv').config();
}
console.log(process.env.SECRET)
console.log(process.env.MAPTILER_API_KEY)

const express= require('express')
const path=require('path')
const mongoose=require('mongoose')
const ejsMate = require('ejs-mate')
const session=require('express-session')
const { MongoStore } = require('connect-mongo');

const flash = require('connect-flash')
const Joi=require('joi')
const {campgroundSchema, reviewSchema}=require('./schemas.js')
const methodOverride=require('method-override')
const ExpressError=require('./utils/ExpressError')
const passport=require('passport');
const LocalStrategy=require('passport-local')
const User=require('./models/user')

const userRoutes=require('./routes/users')
const campgroundRoutes=require('./routes/campgrounds')
const reviewRoutes=require('./routes/reviews')
const helmet=require('helmet')

const sanitizeV5=require('./utils/mongoSanitizeV5.js')
const dbUrl=process.env.DB_URL || 'mongodb://127.0.0.1:27017/yelp-camp'


mongoose.connect(dbUrl,{
    // useNewUrlParser:true,
    // useFindAndModify:false
})

const db=mongoose.connection;
db.on("error", console.error.bind(console,"connection error : "));
db.once("open",()=>{
    console.log("Database connected")
})
const app=express();
app.set('query parser', 'extended')
app.engine('ejs', ejsMate)
app.set('view engine', 'ejs')
app.set('views', path.join(__dirname, 'views'))


app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({extended : true}))
app.use(methodOverride('_method'))
app.use(express.static(path.join(__dirname,'public')))
app.use(sanitizeV5({ replaceWith: '_' }));
const scriptSrcUrls = [
    "https://cdn.jsdelivr.net",
    "https://kit.fontawesome.com",
    "https://cdn.maptiler.com",
    "https://unpkg.com",
];

const styleSrcUrls = [
    "https://kit-free.fontawesome.com",
    "https://cdn.jsdelivr.net",
    "https://cdn.maptiler.com",
    "https://unpkg.com",
    "https://fonts.googleapis.com",
];

const connectSrcUrls = [
    "https://api.maptiler.com",
];

const fontSrcUrls = [
    "https://fonts.gstatic.com",
];

app.use(
    helmet.contentSecurityPolicy({
        directives: {
            defaultSrc: [],
            connectSrc: ["'self'", ...connectSrcUrls],
            scriptSrc: ["'unsafe-inline'", "'self'", ...scriptSrcUrls],
            styleSrc: ["'self'", "'unsafe-inline'", ...styleSrcUrls],
            workerSrc: ["'self'", "blob:"],
            objectSrc: [],
            imgSrc: [
                "'self'",
                "blob:",
                "data:",
                "https://res.cloudinary.com",
                "https://images.unsplash.com",
                "https://api.maptiler.com",
            ],
            fontSrc: ["'self'", ...fontSrcUrls],
        },
    })
);

const store = MongoStore.create({
    mongoUrl: dbUrl,
    touchAfter: 24 * 60 * 60,
    crypto: {
        secret: 'thisshouldbeabettersecret!'
    }
});

store.on("error", function(e){
    console.log("SESSION STORE ERROR",e)
})

const sessionConfig={
    store,
    secret:process.env.SECRET || 'thisisbettersecret',
    resave:false,
    saveUninitialized:true,
    cookie:{
        httpOnly:true,
        //secure:true,
        expires:Date.now()+1000*60*60*24*7, //converting milliseconds to day
        maxAge: 1000*60*60*24*7
    }
}
app.use(session(sessionConfig))
app.use(flash());

app.use(passport.initialize())
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()))
passport.serializeUser(User.serializeUser())
passport.deserializeUser(User.deserializeUser())



app.get('/fakeUser',async(req,res)=>{
    const user= new User({email:'abc@gmail.com',username:'abc'})
    const newUser= await User.register(user,'chicken')
    res.send(newUser);
})

app.use((req, res, next)=>{
    res.locals.currentUser=req.user;
    res.locals.success=req.flash('success')
    res.locals.error=req.flash('error')
    next();

})

app.use('/',userRoutes)
app.use('/campgrounds', campgroundRoutes)
app.use('/campgrounds/:id/reviews', reviewRoutes)

app.get('/',(req,res)=>{
    res.render('home')
})



//  /(.*)/
//this is run when no above routes match
app.all(/(.*)/,(req,res,next)=>{
    next(new ExpressError('Page Not Found', 404))
})

// app.use((err,req, res,next)=>{
//     const {statusCode=500}=err;
//     if(!err.message) err.message ='Oh no, Something Went Wrong !'
//     res.status(statusCode).render('error', {err})
// })

app.use((err,req, res, next)=>{
    const {statusCode=500}=err;
    if(!err.message) err.message ='Oh no, Something Went Wrong !'
    res.status(statusCode).render('error',{err})
   // res.send('Oh boy, something went wrong! ')
})

app.listen(3030,()=>{
    console.log('Serving on Port 3030....')
})


