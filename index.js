const express = require('express');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const JWT_SECRET = 'anything';

const { UserModel , TodoModel } = require("./db");
const app = express();
app.use(express.json());

mongoose.connect("mongodb+srv://23f3000763_db_user:MBZpB7G1exzQrVIW@cluster0.0tpp3c9.mongodb.net/Todo-db-1");


// mongoose.connect("mongodb://23f3000763_db_user:MBZpB7G1exzQrVIW@cluster0-shard-00-00....");
app.post("/signup", async  function(req, res) {

    
    const email = req.body.email;
    const password = req.body.password;
    const name = req.body.name;

await UserModel.create({
        email: email,
        password: password,
        name: name
    })

        res.json({
            message: "You're logged in"
    } )
});


app.post("/signin", async function(req, res) {

    const email = req.body.email;
    const password = req.body.password;

    const user = await UserModel.findOne({
        email : email,
        password : password

    })
    
    console.log(user);


    if (user) {
        console.log({
            id: user._id.toString()
        })
        const token = jwt.sign({
            id: user._id.toString() 
        }, JWT_SECRET);
        res.json({
            token: token
        })
    } else {
        res.status(403).json({
            message: "Wrong Credentials"
        })
    }

});

app.post("/todo", auth ,async  function(req, res) {

    const userId = req.userId;
    const title = req.body.title;
     
   await  TodoModel.create({
        title, 
        userId
    })

    res.json({
        userId: userId
    })


});


app.get("/todos",auth, async function(req, res) {


    const userId = req.userId;
    const todos = await TodoModel.find({
        userId: userId
    })

    res.json({
        todos: todos
    })

});


function auth(req, res , next ) {

    const token = req.headers.token;

    const decodedInformation = jwt.verify(token , JWT_SECRET);
    
    if(decodedInformation) {

        req.userId = decodedInformation.id;
        next();
           
    } else {
        res.status(403).json({
            message: "Invalid Credentials"
        })
    }
}
app.listen(3000);

