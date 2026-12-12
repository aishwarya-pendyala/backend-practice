const { faker } = require('@faker-js/faker');
const mysql=require('mysql2');
const express=require("express");
const app=express();
const path=require("path");
const methodOverride=require("method-override");
app.use(methodOverride("_method"));
app.use(express.urlencoded({extended:true}));
app.set("view engine","ejs");
app.set("views",path.join(__dirname,"/views"));
const connection=mysql.createConnection({
    
  host: 'localhost',
  user: 'root',
  database: 'delta_apps',
  password:'Aishu@1108'
});
let getRandomUser=()=>{
    return [
     faker.string.uuid(),
     faker.internet.username(),
    faker.internet.email(),
    faker.internet.password(),
    
    ];
}

app.get("/",(req,res)=>{
    let q=`select count(*) from user;`
    try{
    connection.query(q,(err,result)=>{
       
        if(err) throw err;
         let count=result[0]["count(*)"];
         res.render("home.ejs",{count})
        
         
    });
}catch(err){
    console.log(err);
    res.send("some error in db")
}
});
app.get("/user",(req,res)=>{
  let q=`select * from user;`
  try{
    connection.query(q,(err,users)=>{
       
        if(err) throw err;
        res.render("showusers.ejs",{users})
        
         
    });
}catch(err){
    console.log(err);
    res.send("some error in db")
}
});
app.get("/user/:id/edit",(req,res)=>{
    let {id}=req.params;
    let q=`select * from user where id='${id}'`;
    try{
    connection.query(q,(err,result)=>{
       
        if(err) throw err;
       let user=result[0];
       res.render("edit.ejs",{user})
        });
}catch(err){
    console.log(err);
    res.send("some error in db")
}
});
app.patch("/user/:id",(req,res)=>{
    let {id}=req.params;
    let q=`select * from user where id='${id}'`;
    let {password:formPass,username:newUsername}=req.body;
    try{
    connection.query(q,(err,result)=>{
       let user=result[0];
       if(formPass!=user.password){
        res.send("wrong password")
       }else{
        let q2=`update user set username='${newUsername}' where id='${id}'`;
        connection.query(q2,(err,result)=>{
            if (err) throw err;
            res.redirect("/user")
        })
       }
        });
}catch(err){
    console.log(err);
    res.send("some error in db")
}
});
app.get("/user/new",(req,res)=>{
    res.render("new.ejs");
})
app.post("/user", (req, res) => {
    let { username, email, password } = req.body;
    let id = faker.string.uuid();

    let q = `INSERT INTO user (id, username, email, password)
             VALUES ('${id}', '${username}', '${email}', '${password}')`;

    try {
        connection.query(q, (err, result) => {
            if (err) throw err;
            res.redirect("/user");
        });
    } catch (err) {
        console.log(err);
        res.send("Some error in DB");
    }
});
app.get("/user/delete", (req, res) => {
    res.render("delete.ejs");
});
app.delete("/user/delete", (req, res) => {
    let { email, password } = req.body;

    let q = `select * from user where email=?`;

    connection.query(q, [email], (err, result) => {
        if (err) throw err;

        if (result.length === 0) {
            return res.send("Email not found");
        }

        let user = result[0];

        if (password != user.password) {
            return res.send("Wrong password");
        }

        let q2 = `delete from user where email=?`;

        connection.query(q2, [email], (err, result) => {
            if (err) throw err;
            res.redirect("/user");
        });
    });
});




app.listen("3030",()=>{
    console.log("server is listening on port 3030")
})

