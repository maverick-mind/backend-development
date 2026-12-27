// index.js without clustering
/*
// To use express :: first install npm module inside the project module inside of our project directory :: to install that as a dependency :: first generate package.json file and then we can use npm install to install express 

// to generate package.json file :: go to the terminal in that same directory  and run :: npm init -y
const { countReset } = require('console');
const express = require('express') ;

const app = express() ;


function doWork(duration){
  // the sole purpose of this fxn is to use as much "CPU" processing power as it possibly can for some set duration 

  // to simulate this 
  const start = Date.now() ;

  while(Date.now() - start < duration) {}

}



let countRequest = 1 ; 

app.get('/' , (req , res)=>{
  console.log("Hi there" , countRequest); // console.log(); will only print in the terminal 

  // res.send("Hi there" , countRequest++); // res.send only takes one argument and ignores everything after the first 
  


  doWork(5000) ; // this doWork() code is going to be executed inside our event Loop :: does not get handle by the threadPool or OS ::: and these 5 seconds of doWork(5000) :: our event loop will do nothing else :: that means it can't handle other requests :: it cannot do any other database queries or write file or whatever   

  // so , this one little doWork fxn call is blocking the event loop for 5 seconds :: which meas our entire server can do absolutely nothing else while that is being processed :: as soon as some javaScript code that takes some amount of time to execute :: our entire server is blocking any other requests that are coming in :: and it can do absolutely nothing else untill that original request are handled :: so clearly the effect of some very long running or computationally intensive code inside the node project can be quite catastrophic and is not ideal 

  res.send(`Hi there :: request number :: ${countRequest++}`);

})

app.listen(3000) ;


// nodemon(development CLI tool that wraps node :: automatic code reloader / automatic restarts the node server whenever we save a file so , we don't have to manually stop (strl+c) and re-run node index.js after every edit.) by-default :: does not work very well with clustering 

// so , we need to manually close and restart the server 



// whenever some requests comes into our server :: it gets processed inside of :: "one single thread" that contains our event loop 
// but the situation become comples :: when these incoming requests takes some amount of time to process :: then our node server is not going to process the incoming requests as effectively as otherwise they would  

*/


//----------------------------------------



/*----------------------------------------

// index.js with clustering 

const cluster = require('cluster') ;

// when we first execute node.js :: node first execute the content of that file and starts up a copy of node that we refer to as cluster manager 
// The cluster manager has that isManager property always set to "true" :: as soon as we start forking off additional worker instances :: that isManager flag is going to be set "false"

// so , for cluster manager :: we have isManager set to :: true 
// for worker instances :: isManager set to false 

// so , we use thi single "cluster.isManager" property to decide , what this index.js should do :: whenever it gets executed
// because as soon as we start doing "cluster.fork()" :: node is going to execute index.js file a 2nd or 3rd or 4th time
// so , when we run this file :: we need to make sure :: we behave slightly differently :: depending upon whether we are running in the "cluster manager" or a "worker instance"


// console.log("checking cluster.isMaster : " , cluster.isMaster);


//-------------------------------------------
// The very first time :: when we execute this file at the command line , we're going to ask the question ::

// is the file being executed in the master mode ? :: if yes , then we will enter inside the if statement of (cluster.isMaster) and we are going to call "cluster.fork()" :: that is going to cause "index.js" to be executed *again* but in ||slave mode or child mode||

// but if we are not in master mode , then we are in *child mode* , then we are not going to fork anything :: instead we will enter in the else case 


if(cluster.isMaster)
{
  // cause index.js to be executed *again* but in "child mode" 
  cluster.fork() ; // if we execute cluster.fork() for a single time :: it does not make much difference using cluster or not , because when we have just one child , that is basically doing the same thing as just executing our server in normal mode , when we have one child , it means we still have one instance of event loop and we are not gaining any performance benifit or anything like that. so , start up additional childern by calling :: cluster.fork() additional times.
  
  cluster.fork() ; // child 2
  cluster.fork() ; // child 3
  cluster.fork() ; // child 4 

  // now , total 4 instance of event loop :: and total 5 times executing the index.js (1 as cluster manager and other 4 in child mode 
  
}else{
  // I am a child , I am going to act like a "server" and do nothing else.
  const { countReset } = require('console');
  const express = require('express') ;

  const app = express() ;


  function doWork(duration){
    // the sole purpose of this fxn is to use as much "CPU" processing power as it possibly can for some set duration 

    // to simulate this 
    const start = Date.now() ;

    while(Date.now() - start < duration) {}

  }

  let countRequest = 1 ; 

  app.get('/' , (req , res)=>{
    console.log("Hi there" , countRequest); 

    doWork(5000) ; // 

    res.send(`Hi there :: request number :: ${countRequest++}`);
  })

  app.get('/fast' , (req,res)=>{
    res.send("this was fast ! \n");
    
  })

  app.listen(3000) ;

}

------------------------------------------
*/


// If you have some route inside of your app that usually take a while to process but you have other routes that are very quick then by using clustering , you can start up multiple instances of your server that more evenly address all the incoming requests that are coming into your application and have some more predictable response times.

//----------------------------------------
// Corner cases to be aware of in clustering :: 

// There is point of deminishing returns when we use clustering :: after a point :: adding a whole bunch of additional children has diminishing returns and in some cases can be catastrophic for the application 


// to measure how long does it takes by the server to process the requests 
// :: to benchmark the duration :: on linux or macOS :: use apache benchmark --> command in the terminal :: ab -c 50 -n 500 localhost:3000/fast 
// ab :: apache benchmark 

// -c 50 :: concurrency of 50 , make 50 requests at the same time. (These requests might finish at different times , so it is not going to do in batches of 50 , instead it is going to make sure , there are always 50 requests running at any given point of time)

// -n 500 :: make a total of 500 requests on localhost:3000/fast 
// apache will give some stastics :: about how long does it takes for those requests to be processed.

// --------------------------------------

// Apache Benchmark (ab) is not pre-installed on Windows, which is why ab isn't recognized in PowerShell out of the box.

// --> so , for windows we have 2 options 
/*
Option 1: Use autocannon instead (Easiest for Node on Windows)

No Apache installation needed , just use npx:

npx autocannon -c 50 -a 500 http://localhost:3000/

-c 50 → 50 concurrent connections (same as ab -c 50)

-a 500 → 500 total requests (same as ab -n 500)

---------------------------------------

Option 2: Get ab.exe on Windows

If you specifically want ab:

Via WSL (Windows Subsystem for Linux):
sudo apt update && sudo apt install apache2-utils
ab -c 50 -n 500 http://localhost:3000/


Native Windows (ab.exe): (Note: ab requires a trailing / on the URL, e.g., http://localhost:3000/.)
ab.exe comes bundled inside Apache HTTP Server for Windows (available from Apache Lounge or XAMPP under C:\xampp\apache\bin\ab.exe).
Run it from that bin folder (or add that bin folder to your Windows PATH):

.\ab.exe -c 50 -n 500 http://localhost:3000/
*/

// -------------------------------------------------
/*
let's say I have run node index.js in the terminal , If in another terminal I try to run node index.js , then it will cause error ? because of the port 3000 already running or some other  reasons ?
--> Error: listen EADDRINUSE: address already in use :::3000

Why? :: 
--> Port conflict (EADDRINUSE): The OS only allows one independent server process to bind to and listen on port 3000 at a time. Since the first node index.js already owns port 3000, the second one is blocked from claiming it.

Why cluster works when workers call app.listen(3000): When you run one node index.js with cluster, the Primary process coordinates and shares that single port 3000 across its own forked workers. Starting a second node index.js in another terminal launches a completely separate, unrelated process, so it still hits EADDRINUSE.


(Note: Running a benchmarking tool like autocannon or ab in the second terminal is completely fine—those act as clients connecting to localhost:3000, not servers trying to listen on port 3000.)
*/
//------------------------------------------



// when we first execute node.js :: node first execute the content of that file and starts up a copy of node that we refer to as cluster manager 
// The cluster manager has that isManager property always set to "true" :: as soon as we start forking off additional worker instances :: that isManager flag is going to be set "false"

// so , for cluster manager :: we have isManager set to :: true 
// for worker instances :: isManager set to false 

// so , we use thi single "cluster.isManager" property to decide , what this index.js should do :: whenever it gets executed
// because as soon as we start doing "cluster.fork()" :: node is going to execute index.js file a 2nd or 3rd or 4th time
// so , when we run this file :: we need to make sure :: we behave slightly differently :: depending upon whether we are running in the "cluster manager" or a "worker instance"
// --> one more change that can help in understanding benchmark results :: all of the children inside of our cluster will only have one thread available in their threadPool (to be clear , whenever we create cluster :: every single child has their own seperate "threadPool". So , normally every child we create has a group 4 threads that they can use for computation)  

//--------
// process.env.UV_THREADPOOL_SIZE = 1 ; :: this does not restrict the total number of threads in our entire cluster :: it only means that "every child" in the cluster only has 1 thread available   


// process.env.UV_THREADPOOL_SIZE = 1 ; // In latest window OS , this might not work , we need to set $env:UV_THREADPOOL_SIZE = 1 ; in our terminal 
 
 // This is going to tell libUV , whenever it is creating it's threadpool , it should only create 2 threads.




const cluster = require('cluster') ;

const crypto = require('crypto') ;


// console.log("checking cluster.isMaster : " , cluster.isMaster);


//-------------------------------------------

// :::: we are now going to start to refactor index.js and then benchmark it to get a better idea of when clustering start to not quite payoff so much :: we will replace to doWork fxn :: we don't just want pause :: we want simulation of true actual work :: like some computation :: dealing with some fixed set of data :: because the doWork() fxn always try to pause for exact same duration and that does not give a very good sense of what's going on , when it comes to clustering :: so we need to replace the doWork() fxn with some other fxn that better simulates doing some real computational work on our server , so we can use pbkdf2() fxn

// The very first time :: when we execute this file at the command line , we're going to ask the question ::

// is the file being executed in the master mode ? :: if yes , then we will enter inside the if statement of (cluster.isMaster) and we are going to call "cluster.fork()" :: that is going to cause "index.js" to be executed *again* but in ||slave mode or child mode||

// but if we are not in master mode , then we are in *child mode* , then we are not going to fork anything :: instead we will enter in the else case 


if(cluster.isMaster)
{
  // cause index.js to be executed *again* but in "child mode" 
  cluster.fork() ; // if we execute cluster.fork() for a single time :: it does not make much difference using cluster or not , because when we have just one child , that is basically doing the same thing as just executing our server in normal mode , when we have one child , it means we still have one instance of event loop and we are not gaining any performance benifit or anything like that. so , start up additional childern by calling :: cluster.fork() additional times.
  
  cluster.fork() ; // child 2
  // cluster.fork() ; // child 3
  // cluster.fork() ; // child 4 
  // cluster.fork() ; // child 5
  // cluster.fork() ; // child 6 

  // now , total 4 instance of event loop :: and total 5 times executing the index.js (1 as cluster manager and other 4 in child mode 
  
}else{
  // I am a child , I am going to act like a "server" and do nothing else.
  const { countReset } = require('console');
  const express = require('express') ;

  const app = express() ;


  // function doWork(duration){
  //   // the sole purpose of this fxn is to use as much "CPU" processing power as it possibly can for some set duration 

  //   // to simulate this 
  //   const start = Date.now() ;

  //   while(Date.now() - start < duration) {}

  // }

  let countRequest = 1 ; 

  app.get('/' , (req , res)=>{
    console.log("Hi there" , countRequest); 

    // doWork(5000) ;  

    crypto.pbkdf2('a' , 'b' , 100000 , 512 , 'sha512' , ()=>{
      
      // The callback fxn takes quite a while to run in total 
      // here we can add a little code to Benchmark how long it takes this thing to run 
      
      // console.log(Date.now() - start , '\n'); // this will tell how long in millisecond it take to calculate this hash value 

      res.send(`Hi there :: request number :: ${countRequest++}`);
      
    });

    // res.send(`Hi there :: request number :: ${countRequest++}`);
  })

  app.get('/fast' , (req,res)=>{
    res.send("this was fast ! \n");
    
  })

  app.listen(3000) ;

}

/*
npx autocannon -c 50 -a 500 http://localhost:3000/
-c 50 → 50 concurrent connections (same as ab -c 50)
-a 500 → 500 total requests (same as ab -n 500)

-------------------------

---> first make the threadpool size of :: 1
BENCHMARK baseline :: with 1 child and 1 thread :: how long does it takes to process exactly 1 incoming request !!

--> npx autocannon -c 1 -a 1 http://localhost:3000/
                  (make 1 request with the concurrency of 1)

04baseline_benchmark :: with 1 chil(worker thread) and 1 request and 1 concurrency :: 1 cluster.fork() in the cluster Master

:::: total execution time required was ~ 1 seconds 

--------------------------

04ComparisonBenchmark :: with 1 child(worker thread) and 2 concurrency and 2 total requests but still 1 single worker thread ::  1 cluster.fork() in the cluster Master 

:::: total execution time required was ~ 2 seconds 

-----------------> keep the threadpool size of :: 1
with clustering :: 2 children ::  2 cluster.fork() in the cluster Master
npx autocannon -c 2 -a 2 localhost:3000/

:::: total execution time required was ~ 1 seconds 


----------- why increasing the worker thread gives a dimishing return after a limit-----------
-----------------> keep the threadpool size of :: 1
with clustering :: 6 children(worker thread) :: 6 cluster.fork() in the cluster master :: each worker thread having threadPool size of :: 1
npx autocannon -c 6 -a 6 localhost:3000/

when we make 6 worker threads and made 6 concurrent calls :: total execution time required was ~ 3 seconds 

---------> expected :::: we have 6 worker threads :: and 6 concurrent total requests were made :: so we thought each worker thread will handle 1 request and because for baseline benchmark :: npx autocannon -c 1 -a 1 localhost:3000/ (1 worker thread per request to handle), it took ~ 1 seconds , so we thought for this also 6 requests and 6 worker threads :: it will take 1 seconds but it took :: ~ 3 seconds 


-----------------------------
WHY 6 CLUSTER CHILDREN + 6 CONCURRENT REQUESTS TOOK ~3s (instead of ~1s):

1. CPU Core Limit & Time-Slicing (Main Reason):
   - crypto.pbkdf2() is 100% CPU-bound.
   - A CPU can only execute as many heavy tasks truly in parallel as it has physical CPU cores.
   - Forking 6 cluster children (6 separate processes, each with 1 threadpool thread) does NOT create extra CPU cores.
   - Because there are more heavy tasks (6) than available physical cores, the OS scheduler has to time-slice and context-switch between them, slowing all of them down and stretching total execution to ~3.04s (Max latency: 2564 ms).

2. Windows Cluster Scheduling + UV_THREADPOOL_SIZE = 1:
   - Unlike Linux/macOS (which use round-robin), Node's cluster module on Windows lets the OS assign incoming connections, which often routes multiple concurrent requests to the same 1–2 workers instead of all 6 evenly.
   - Since each worker only has UV_THREADPOOL_SIZE = 1, any worker that gets multiple requests must queue its pbkdf2() calls sequentially (which is why latencies stepped up: 439 ms -> 1287 ms -> 2564 ms).

KEY TAKEAWAY:
- Clustering should generally match your number of physical CPU cores (os.cpus().length).
- Forking more children than CPU cores causes diminishing returns (extra RAM, context-switching overhead, and slower response times).

-----------------------------



----- so , clearly there is an upper bound to the number of children that we might want to create inside our cluster whenever we have some computationally intensive work to do inside our application 

::: now compare it with benchmark result of 2 worker threads :: just make 2 cluster.fork() in the cluster manager 

::::: with 2 worker threads :: for 6 concurrent requests :: it took ~ 1.8 seconds :: so , even though , we have used fewer children , we actually have ended up with arguably a far better performance when compared to 6 worker threads :: also earlier it took all the hash function ~ 3 seconds to be executed , but here not only the total time is decreased but also , some of these hash fxn are executed well before 1.8 seconds 


-------------------------------
Why 2 Workers Beat 6 Workers on Your Intel i5-12500H

Hybrid CPU Architecture (4 P-cores + 8 E-cores):

Your i5-12500H has 4 fast Performance cores (P-cores) and 8 slower Efficiency cores (E-cores).
With 2 workers, both heavy pbkdf2 threads run on your fastest P-cores at high boost clocks with minimal cache/context-switch overhead.
With 6 workers (plus autocannon, VS Code, and OS tasks), work spills beyond the 4 P-cores onto slower E-cores, drops the CPU's all-core boost clock, and adds process/cache contention.


With 2 workers, requests finish in fast pairs (461 ms → 906 ms → 1752 ms), so early responses finish quickly and even the slowest request (1752 ms) beats 6 workers (2564 ms).
Plus on Windows, cluster lets the OS assign connections (not strict round-robin), so with 6 workers multiple requests can still pile onto the same worker while others sit idle.




-------------------------


------------->> so , by increasing the number of childrean (worker thread) inside our application dramatically beyond the number of "actual logical cores" or the "physical CPU cores" we have in our computer , we are going to have a net negative effect on the performance of your system 


conclusion :: "clustering" is helpful , but don't go overboard and fork more children than your CPU can efficiently run in parallel :::: "match your cluster size to your physical/performance or logical cores", because beyond that sweet spot extra workers only add overhead and slow things down.


------------------

your own benchmark, 2 workers beat 6 workers.

For normal I/O-heavy web apps (DB queries, API calls, file reads):

Matching logical cores (os.cpus().length) is generally fine because workers spend most of their time waiting on I/O rather than maxing out CPU—as long as you have enough RAM (each worker is a separate Node process).

Rule of thumb: Use os.cpus().length as an upper limit, not a mandatory target—for CPU-bound work, test smaller numbers (like your P-core count: 2–4) and pick what benchmarks best.


------------------



"clustering" is helpful , but don't over-fork beyond your CPU's core sweet spot — more children ≠ faster. 
*/