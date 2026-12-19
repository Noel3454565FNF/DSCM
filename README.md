# Welcome to DSCM!

i was too lazy to write ts completly so heres the few things you should know:
<br>
<br>
<br>
<br>
## .env file

- DSCM_PORT=4520 (DSCM port)
- DEFAULT_SERVER_PACKAGE="/path/to/folder" (Absolute path to your spawnable server package FOLDER)
- SERVER_RUNNABLE="" (Asbolute path to your spawnable server EXECUTABLE)
- DEDICATED_SERVER_NAME="FOXTROT-" (name attributed to the spawned server, also add the spawned server port at the end)
- START_COMMAND=[""] (Put the starting parameters of your spawned server here, each entry must be in a seperate string READ BELOW FOR SPECIAL PARAMETERS)
- MAX_ALLOWED_SERVERS=20 (amount of servers DSCM is allowed to run at the same time)
- MAX_ALLOWED_PLAYERS_PER_SERVER=10 (amount of players DSCM can allow per spawned server)
- SERVER_PORT_RANGE_MIN=7000 (Minimum port DSCM will open from)
- SERVER_PORT_RANGE_MAX=7100 (Maximum port DSCM will open from)
- DEFAULT_HEARTBEAT=30 (Amount of seconds before a spawned server is closed if /heartbeat wasnt triggered)
- HEARTBEAT_CHECK=false (If false, ignore above)

<br>

<br>

<br>


## Special Start Arguments

**fairly easy to use as you just need to "--port=%port%" for example and it will replace the value by itself!**

- %maxp% (Max allowed player per spawned server)
- %port% (Spawned server port)
- %passd% (OPTIONAL:: Spawned server password)

<br>

<br>

<br>

## API

->http://YOURSERVERIP:DSCMPORT/DSCM/post/RegisterServer
used to spawn a new server, here are the things you should put in the request body (JSON object)

- playerlimit:Int,
- ishidden:bool,
- serverpassword,string
<!-- end of the list -->
passing null for serverpassword will ignore the parameter completly
server always respond OK upon successful completion (anything else should be handled as a failure, DSCM also send the cause if possible)

\
->http://YOURSERVERIP:DSCMPORT/DSCM/get/ServerList
used to retrieve the current spawned servers list (does not show hidden servers)

\
->http://YOURSERVERIP:DSCMPORT/DSCM/post/Heartbeat
(ignore if you set HEARTBEAT_CHECK to false) spawned servers should send request to this url to let DSCM know nothing bad happened, it is also used to provide a playerlist to DSCM

- playerlist:String[]
