// build a server
const express = require("express");
const cors = require("cors");
const { rateLimit } = require('express-rate-limit');
const bcrypt=require("bcrypt")
const jwt=require("jsonwebtoken")

//dotenv
const dotenv=require('dotenv')
dotenv.config()
const app = express();
const port = process.env.port;
const helmet=require('helmet')

let secretkey=process.env.secretkey
const mongoose = require("mongoose");

app.use(cors());
  

const limiter = rateLimit({
	windowMs: 15 * 60 * 1000,
	limit: 100,
	standardHeaders: 'draft-8',
	legacyHeaders: false,
	ipv6Subnet: 56,
});
app.use(limiter);

app.use(express.json());

// DB connection
async function connection() {
	await mongoose.connect(process.env.mongodburl);
}

// Schema
let productschema = new mongoose.Schema({
	title: { type: String, required: true },
	price: { type: Number, required: true },
	img: { type: String, required: true }
});

//schema2
let userschema= new mongoose.Schema({
    username:{type:String,required:true,unique:true},
    email:{type:String,required:true},
    password:{type:String,required:true}
})

// Model
let finalproduct = mongoose.model("products", productschema);

//model2(tablename,schemaname)
let usermodel=mongoose.model("users",userschema)

//------------------------API--------------------------//
//dummy api
app.get('/dummy',(req,res)=>{
    const age=req.query.age
    const location=req.query.location
    const name=req.query.name
    res.send('my name is ${name} and age is ${age} and i live in ${location}')
})
//api-1 store products in the database
    app.post('/products',async(req,res)=>{
        try{
            const {title,price,img}=req.body
            let newproduct={title,price,img}
            await finalproduct.create(newproduct)
            res.json({
                msg:"products added successfully"
            })
        }catch(error){
            res.json({
                msg:error.message
            })
        }
    })
    //api-1.2 registration details
    app.post('/signup',async(req,res)=>{
        try{
            const{username,email,password}=req.body
            let isuser= await usermodel.findOne({username})
            if(isuser) return res.json({msg:"username already exist"})
            let hashedpassword=await bcrypt.hash(password,10)
            await usermodel.create({username,email,password:hashedpassword})
            res.json({
                msg:"registration is successful"
            })

        }catch(error){
            res.json({
                msg:error.message
            })
        }
    })

    // api for signup
    app.post('/signup',async(req,res)=>{
        const {username,email,password}=req.body
        let userdetails=await usermodel.findOne({username})
        if(!userdetails) return res.json({
            msg:"user not found"
        })
        //check the password
        let checkpassword=await bcrypt.compare(password,userdetails.password)
        if(!checkpassword) return res.json({
            msg:"incorrect password"
        })
        //token generation
        let payload={username:username}
        let token=await jwt.sign({secretkey,payload,expiresIn:"1hr"})
        res.json({
            msg:"login is successful"
        })
    })



//api-2 fetch all the products

app.get('/products', async (req, res) => {
    try {
        // Fetch all products
        let products = await finalproducts.find();
        products
    } catch (error) {
        console.log(error);
        res.json({
            msg: "Error while fetching products",
            error: error.message
        });
    }
});

//api-3 delete a project
//api-4 update a product





// START SERVER
app.listen(port, async () => {
	console.log(`Server is running on ${port}`);
    connection();
});