const express = require("express");
const webapp = express();
const port = 8080;


// webapp.use(express.json) 

webapp.get('/get', function (req, res) {
    console.log("yararara");
    res.send("bleh");
});
webapp.post('/post', function (req, res) {
    console.log("yararara");
    res.send("bleh");
});


webapp.listen(port, ()=>{
    console.log(`Example app listening on port ${port}`)
})