const { z } = require("zod");
const bcrypt = require('bcrypt');
const express = require('express');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const JWT_SECRET = 'anything';

const { UserModel , TodoModel } = require("./db");
const app = express();
app.use(express.json());

mongoose.connect("mongodb+srv://23f3000763_db_user:MBZpB7G1exzQrVIW@cluster0.0tpp3c9.mongodb.net/Todo_hashing-Zod");



// mongoose.connect("mongodb://23f3000763_db_user:MBZpB7G1exzQrVIW@cluster0-shard-00-00....");
app.post("/signup", async  function(req, res) {
    
    const requireBody = z.object ({

        email: z.string ().min(3).max(100).email(),
        name: z.string().min(3).max(100),
        password: z.string().min(3).max(30)

    });
    /* const parsedData = requireBody.parse(req.body);*/
    const parsedDataWithSuccess = requireBody.safeParse(req.body);


        if (!parsedDataWithSuccess.success) {

            res.json({
                message: "format error",
                error: parsedDataWithSuccess.error
            })
            return
        
        }

    const email = req.body.email;
    const password = req.body.password;
    const name = req.body.name;


    const hashedPassword =  await bcrypt.hash(password , 5);  // promisified hashing , here 5 indicated the number of time it should do the salting 
    console.log(hashedPassword);

    await UserModel.create({
            email: email,
            password: hashedPassword,
                name: name
            });


        res.json({
            message: "You're signed in"
        });

});

app.post("/signin", async function(req, res) {

    const email = req.body.email;
    const password = req.body.password;

    const user = await UserModel.findOne({
        email : email,


    });

    if (!user) {
        res.status(403).json ({
            message: "User does not exist in our DataBase"
        })
        return
    }
    

    const passwordMatch = await bcrypt.compare(password, user.password);


    if (passwordMatch) {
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
 

function auth(req, res, next) {
    try {
        const token = req.headers.token;

        const decodedInformation = jwt.verify(token, JWT_SECRET);

        req.userId = decodedInformation.id;
        next();
    } catch (err) {
        res.status(403).json({
            message: "Invalid Credentials"
        });
    }
}
app.listen(3000);

