const mongoose=require('mongoose')
const cities=require('./cities')
const {places, descriptors} = require('./seedHelpers')
const Campground=require('../models/campground')

mongoose.connect('mongodb://127.0.0.1:27017/yelp-camp')
    .then(()=>{
        console.log("MONGO CONNECTION OPEN")
    })
    .catch(err=>{
        console.log("OH NO MONGO CONNECTION ERROR")
        console.log(err)
    })

const db=mongoose.connection;
db.on("error", console.error.bind(console,"connection error : "));
db.once("open",()=>{
    console.log("Database connected")
})

const sample = (array)=>array[Math.floor(Math.random()*array.length)];

const seedDB =async()=>{
    await Campground.deleteMany({});
    for(let i=0; i<50;i++){
        const random1000=Math.floor(Math.random()*1000);
        const price = Math.floor(Math.random()*20)+10;
        const camp=new Campground({
            author:'6964b2653751f170ca0035f1',
            location:`${cities[random1000].city}, ${cities[random1000].state}`,
            geometry: {
                type: "Point",
                coordinates: [
                    cities[random1000].longitude,
                    cities[random1000].latitude,
                ]
            },
            title:`${sample(descriptors)} ${sample(places)}`,
            description : 'lorem ipsum',
            price,
            images:[
                {
                    url: 'https://res.cloudinary.com/dagfygyfr/image/upload/v1778932969/pexels-photo-35301009_f5sk7t.jpg',
                    filename: 'YelpCamp/v4aznevh5aj6farmlgzf'
                },
                {
                    url: 'https://res.cloudinary.com/dagfygyfr/image/upload/v1778933188/pexels-photo-27302991_lxt9we.jpg',
                    filename: 'YelpCamp/wbwypaqmbc0bubsnuymw'
                }
            ]
            
        })
        await camp.save();
    }
}

seedDB().then(()=>{
    mongoose.connection.close();
})