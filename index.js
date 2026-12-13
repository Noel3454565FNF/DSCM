const express = require("express");
const nodeproc = require("node:child_process");
require("dotenv").config()
const json = require("json");
const helper_module = require("./helper_module");
const { error } = require("node:console");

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
let DefaultServerObject =
{
    "servername":null,
    "serverport":null,
    "playerlist":[null],
    "playerlimit":null,
    "serverpassword":null,
    "ishidden":false,
    "serverslotused":false
}
let RegisteredServers;


webapp.use(express.json()) 




webapp.get(defaultgetroute+"ServerList", (req, res) => {
    res.status(200);
    let atleastone = false;
    let ReturnedList = new Array(0)
    RegisteredServers.forEach(element => {
        if(element.serverslotused)
        {
            ReturnedList.push(element);
            atleastone = true;
        }
    });


   res.send(ReturnedList);
});




async function PushNewServerObject(obj) {
    try{
        let val = false
        RegisteredServers.forEach(element => {
            if(element.serverslotused == false && val == false)
            {
                val = true;
                element.serverslotused = true;
                console.log("place found!");
                element = obj;
            }
        })
        if(val)
        {
            return true;
        }
        else {
            throw new Error("NO PLACE FOUND SMH???");
        }
    } catch(error){
        console.error(error);
        return false;
    }
}
async function CheckForAvailableSlot() {
    RegisteredServers.forEach(element => {
        if(element.serverslotused == false)
        {
            return true;
        }
    })
    return false;
}


const PLAYER_PER_SERVER_LIMIT = Number(process.env.MAX_ALLOWED_PLAYERS_PER_SERVER);

/**
 * 
 * @param {Request} req 
 * @param {Response} res 
 */
async function ServerRequestChecker(req, res) {
try {
    let newserverrequest = DefaultServerObject;
    if(await CheckForAvailableSlot)
    {
        if((req.body.playerlimit <= PLAYER_PER_SERVER_LIMIT) && (0 < req.body.playerlimit) && (typeof req.body.playerlimit === "number"))
        {
            if(typeof req.body.ishidden != "boolean")
            {
                req.body.ishidden == false;
            }
            if(typeof req.body.serverpassword != "string")
            {
                res.send("ERROR:: ILLEGAL PASSWORD!")
                res.sendStatus(500);
                throw new Error("ERROR:: ILLEGAL PASSWORD!");
            }

            newserverrequest.playerlimit = req.body.playerlimit;
            newserverrequest.ishidden = req.body.ishidden; 
            // newserverrequest.serverport = await ServerPortFetcher(); PORT ARE PRE-GIVEN!
            // newserverrequest.servername = await ServerNameGenerator();
            newserverrequest.serverpassword = req.body.serverpassword;

            if(await PushNewServerObject(newserverrequest))
            {
                res.send("OK!")
                console.log(newserverrequest);
                // res.sendStatus(200);
            }
            else{
                res.send("ERROR:: NO PLACE FOUND SMH???")
            }

        }
        else {
            res.send("ERROR:: REQUESTED PLAYER LIMIT NOT ALLOWED!")
            // res.sendStatus(500);
            throw new Error("ERROR:: REQUESTED PLAYER LIMIT NOT ALLOWED!");
        }
    }
    else{
        res.send("ERROR:: SERVER LIMIT REACHED!")
        res.sendStatus(500);
        throw new Error("ERROR:: SERVER LIMIT REACHED!");
    }

} catch(error){
    console.error("server registration failure: "+error);
}
}
webapp.post(defaultpostroute+"RegisterServer", (req, res) => {
    console.warn("interact!")
    ServerRequestChecker(req, res);
});



webapp.listen(port, ()=>{
    RegisteredServers = new Array(Number(process.env.MAX_ALLOWED_SERVERS)).fill(DefaultServerObject);
    const baseservername = process.env.DEDICATED_SERVER_NAME;
    let currport = 0;
    RegisteredServers.forEach(element => {
        element.serverport = currport+Number(process.env.SERVER_PORT_RANGE_MIN);
        element.servername = baseservername+currport;
        currport++;
    });


    console.log(`DSCM listening on port 127.0.0.1:${port}${defaultroute}`)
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


// StartCommandAssembler(7001, 10)








//test stuff
// curl --json "{\"test\":\"curl\"}" http://51.210.247.99:4520/DSCM/post/RegisterServer
// curl.exe --json "{\"playerlimit\":3,\"ishidden\":true,\"serverpassword\":\"chloe\"}" http://51.210.247.99:4520/DSCM/post/RegisterServer