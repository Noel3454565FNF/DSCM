const express = require("express");
const nodeproc = require("node:child_process");
require("dotenv").config()
const json = require("json");
const helper_module = require("./helper_module");
const { error } = require("node:console");
const fs = require("node:fs")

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
let RegisteredServers;
async function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}


webapp.use(express.json()) 




webapp.get(defaultgetroute+"ServerList", (req, res) => {
    res.status(200);
    let ReturnedList = [];
    RegisteredServers.forEach((element, i) => {
        if(element.ishidden == false && element.serverslotused)
        {
            ReturnedList.push({
                servername: element.servername,
                serverport: element.serverport,
                playerlist: element.playerlist,
                playerlimit: element.playerlimit,
            });
        }
    });

   res.json(ReturnedList);
});



function StartCommandAssembler(port, maxp) {
    const array = JSON.parse(process.env.START_COMMAND);
    const array2 = JSON.parse(process.env.START_COMMAND_PARAMS);
    let finalargs = [];
    let argcount = 0;
    array.forEach(element => {
        element = element.replace("%port%", port);
        element = element.replace("%maxp%", maxp);
        finalargs.push(element);
    });
    return finalargs;
}

async function PushNewServerObject(playerlimit, hidden, pssd) {
    try{
        let response = {
            "success":false,
            "process":null
        }
        RegisteredServers.forEach(element => {
            // console.log(element)
            if(element.serverslotused == false && response.success == false)
            {
                let cmd = StartCommandAssembler(element.serverport, playerlimit);
                response.success = true;
                element.serverslotused = true;
                element.playerlimit = playerlimit;
                element.serverpassword = pssd;
                element.ishidden = hidden;
                console.log("args: "+cmd);
                element.serverprocess = nodeproc.spawn("./"+element.servername+"/"+process.env.SERVER_RUNNABLE,cmd, {cwd:wdir}).on('exit', (exit) =>{ console.error("im leaving cro: "+exit)})
                response.process = element.serverprocess;
                // element.serverprocess.stderr.on("data", (data) =>{
                //     console.log("error recorded at:\n "+data.toString());
                // })
                // element.serverprocess.stdout.on("data", (data) =>{
                //     console.log("info recorded at:\n "+data.toString());
                // })
            }
            else {

            }
        })
        if(response.success)
        {
            return response;
        }
        else {
            throw new Error("NO PLACE FOUND SMH???");
        }
    } catch(error){
        console.error(error);
        return response;
    }
}
async function CheckForAvailableSlot() {
    let val = false;
    RegisteredServers.forEach(element => {
        if(element.serverslotused == false)
        {
            val = true;
            return false;
        }
    })
    return val;
}


const PLAYER_PER_SERVER_LIMIT = Number(process.env.MAX_ALLOWED_PLAYERS_PER_SERVER);

/**
 * 
 * @param {Request} req 
 * @param {Response} res 
 */
async function ServerRequestChecker(req, res) {
try {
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

            const serverobj = await PushNewServerObject(req.body.playerlimit, req.body.ishidden, req.body.serverpassword);
            if(serverobj.success)
            {
                await sleep(7000);
                serverobj.process.stdout.on("data", (data) =>{
                    console.log("data: " + data);
                });
                if(!serverobj.process.killed)
                {
                    res.send("OK!");
                    console.log("OK!");
                }                
                else {
                    res.send("ERROR:: SERVER DID NOT START?");
                }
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
    res.send("ERROR:: SERVER REGISTRATION FAILURE!");
    
}
}
webapp.post(defaultpostroute+"RegisterServer", (req, res) => {
    // console.log(req.socket.remotePort);
    ServerRequestChecker(req, res);
});
webapp.post(defaultpostroute+"UnregisterServer", (req, res) => {
    res.statusCode(501);
})

webapp.post(defaultpostroute+"Heartbeat", (req, res) =>{
    if(req.socket.remoteAddress == "127.0.0.1")
    {
        RegisteredServers.forEach(element => {
            if(req.socket.remotePort == element.serverport)
            {
                element.playerlist = req.body.playerlist;
                element.heartbeat = Number(process.env.DEFAULT_HEARTBEAT);
                console.log(element.servername+ " is still alive!");
            }
        })
        res.status(200).send("OK");
    }
    else {
        res.status(405).send("GET OUT OF MY HOUSE!");
    }
})

async function ServerHeartbeat(params) {
    //TODO
}



const wdir = process.cwd()+"/DEDICATED";
async function AppStartup() {
    RegisteredServers = Array.from({
        length: Number(process.env.MAX_ALLOWED_SERVERS)},
        () => ({
            "servername":null,
            "serverport":null,
            "playerlist":[null],
            "playerlimit":null,
            "serverpassword":null,
            "ishidden":false,
            "serverslotused":false,
            "heartbeat":0,
            "serverprocess":null
        }))
    console.log(wdir)
try {
    if(!fs.existsSync(wdir))
    {
        fs.mkdirSync(wdir);
    }
    else{
        console.log("cleaning up DEDICATED...");
        await fs.rmSync(wdir, {recursive:true});
        await fs.mkdirSync(wdir);
    }


    for(bleh = 0; bleh < Number(process.env.MAX_ALLOWED_SERVERS); bleh++)
    {
        const dname = wdir+"/"+process.env.DEDICATED_SERVER_NAME+bleh;
        // console.log(dname)
        await fs.mkdirSync(dname);
        await fs.cpSync(process.env.DEFAULT_SERVER_PACKAGE, dname, {recursive:true});
    }
} catch(error){
    console.error(error);
    process.exit();
}


    webapp.listen(port, ()=>{
        const baseservername = process.env.DEDICATED_SERVER_NAME;
        let currport = 0;
        RegisteredServers.forEach((element, num, arr) => {
            element.serverport = currport+Number(process.env.SERVER_PORT_RANGE_MIN);
            element.servername = baseservername+currport;
            // console.log(element.servername + " | " + element.serverport)
            currport++;
        });

        console.log(`DSCM listening on port 127.0.0.1:${port}${defaultroute}`)
    })
}
AppStartup();




        // const t = nodeproc.spawn("ls", {cwd:wdir});
        // t.stdout.on('data', (data) => {
        //     console.log(data.toString());
        // })
        // t.stderr.on("data", (data) => {
        //     console.log(data.toString())
        // })


process.on("SIGINT", () =>{
    console.warn("\nCleaning on exit!")
    fs.rm(wdir, {recursive:true});
})





// StartCommandAssembler(7001, 10)








//test stuff
// curl --json "{\"test\":\"curl\"}" http://51.210.247.99:4520/DSCM/post/RegisterServer
// curl.exe --json "{\"playerlimit\":3,\"ishidden\":false,\"serverpassword\":\"chloe\"}" http://51.210.247.99:4520/DSCM/post/RegisterServer
// http://51.210.247.99:4520/DSCM/get/ServerList