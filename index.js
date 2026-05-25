const express = require('express');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();

app.use(cors({ origin: '*' }));

app.use(bodyParser.json());
app.use(express.urlencoded({ extended: true }));
const JWT_Token_Secret='thisisasecretkeyforsignintoken'
const portalusers = {
    "prasad": {
        ID: 1,
        name: 'prasad',
        role: 'faculty',
        password: 'myclg@888'
    },
    "jaswanth": {
        ID: 2,
        name: 'jaswanth',
        role: 'student',
        password: 'student@222'
    }
};
//middleware
const authenticatefaculty=(req,res,next)=>{
      const bearerToken = req.headers.authorization;
      console.log('Bearer Token from Client: ',bearerToken);
      if(!bearerToken || !bearerToken.startsWith('Bearer ')){
      res.status(401).send('Bearer tooken missing');
      }
      const token=bearerToken.split('Bearer ')[1]
      // by using jwt.verify we get the data as jwt.io
     const decodedVersion= jwt.verify(token,JWT_Token_Secret)
      console.log('Decoded Version : ',decodedVersion)
      if(decodedVersion.user_role!=='faculty'){
        res.status(401).send("you are not authorized");
      }
      else{
        next();
      }
}

app.get('/', (req, res) => {
    console.log("new request");
    res.send('hi this is the default route');
});

app.post('/login', (req, res) => {

    const { username, password } = req.body;

    let user = portalusers[username];

    console.log("user:", user);

    // check user exists
    if (!user) {
        return res.status(200).send("user not found");
    }

    // check password
    if (user.password === password) {
        const userpayload = {
            ID:user.ID,
            user_role:user.role
        }
const token=jwt.sign(userpayload,JWT_Token_Secret,{expiresIn:'1h'})

        return res.send({message:'user successfully logedin',token:token});
    } else {
        return res.status(401).send("user login failed");
    }

});

app.get('/anyone-can-access',(req,res)=>{
    res.send("welcome anyone can access");
});

app.get('/student-attendence',authenticatefaculty,(req,res)=>{
const students={
    'jaswanth':'70%',
    'student2':"40%"
}
res.status(200).send({data:students,message:'Only faculty can access the data'});

});

app.get('/:username', (req, res) => {

    const username = req.params.username;

    console.log(username);

    const user = portalusers[username];

    if (!user) {
        return res.status(404).send("User not found");
    }

    res.send({
        ID: user.ID,
        name: user.name,
        role: user.role
    });

});

app.listen(3000, () => {
    console.log("server started on port 3000");
});