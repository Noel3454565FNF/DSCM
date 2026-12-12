const express = require("express");
const nodeproc = require("node:child_process");
require("dotenv").config()
const json = require("json");
const helper_module = require("./helper_module");

// const testcmd = nodeproc.spawn("ls", ['-lh', '/usr']);
// testcmd.stdout.on('data', (data) => {
//     console.log("data: "+data);
// })



const webapp = express();
const port = process.env.PORT;
const defaultroute = "/DSCM/"; //DO NOT change!
const defaultpostroute = defaultroute+'post/';
const defaultgetroute = defaultroute+'get/';
const pathtodefaultserverpackage = process.env.PATHTODEFAULTSERVERPACKAGE;
let RegisteredServers = []



let DefaultServerObject =
{
    "servername":"NULL",
    "serverport":"6767",
    "serverip":"127.0.0.1",
    "playerlist":["bob"],
    "playerlimit":1,
    "serverpassword":null,
    "ishidden":false
}



webapp.use(express.json()) 




webapp.get(defaultgetroute+"ServerList", (req, res) => {
    res.status(200);
    res.send("be");
});


function paramChecker()
{

}



async function ServerRequestChecker(req, res) {
    let newserverrequest = DefaultServerObject;
    if(RegisteredServers.length() < process.env.MAX_ALLOWED_SERVERS)
    {
        if(req.body.playerlimit <= process.env.MAX_ALLOWED_PLAYERS_PER_SERVER && req.body.playerlimit > 0 && typeof req.body.playerlimit === "bigint")
        {
            if(typeof req.body.ishidden != "boolean")
            {
                req.body.ishidden == false;
            }

            newserverrequest.playerlimit = req.body.playerlimit;
            newserverrequest.ishidden = req.body.ishidden;
            newserverrequest.servername = "todo namegenerator";
            newserverrequest.serverpassword = req.body.serverpassword;
        }
        else {
            res.send("ERROR:: REQUESTED PLAYER LIMIT NOT ALLOWED!")
            res.sendStatus(500);
        }
    }
    else{
        res.send("ERROR:: SERVER LIMIT REACHED!")
        res.sendStatus(500);
    }
}
webapp.post(defaultpostroute+"RequestServer", (req, res) => {
    ServerRequestChecker(req, res);
});




// webapp.post(defaultpostroute, function (req, res) {
//     console.log("yararara: " + req.path);
//     if(req.path == defaultpostroute+'ServerReports')
//     {
//         console.log(req.body);
//         res.sendStatus(200);
//     }
// });




webapp.listen(port, ()=>{
    console.log(`Example app listening on port 127.0.0.1:${port}${defaultroute}`)
})



async function StartCommandAssembler(port, maxp) {
    const array = JSON.parse(process.env.START_COMMAND);
    const array2 = JSON.parse(process.env.START_COMMAND_PARAMS);
    let finalargs = "";
    let argcount = 0;
    array.forEach(element => {
        element = element.replace("%port%", port);
        element = element.replace("%maxp%", maxp);

        if(element.search("%arg"+argcount+"%"))
        {
            element = element.replace("%arg"+argcount+"%", array2[argcount])
            argcount++;
        }
        finalargs += element;
    });
    console.log("assembled cmd: " + finalargs);
}


StartCommandAssembler(7001, 10)








//test stuff
// curl --json "{\"test\":\"curl\"}" http://51.210.247.99:4520/DSCM/post/RegisterServer