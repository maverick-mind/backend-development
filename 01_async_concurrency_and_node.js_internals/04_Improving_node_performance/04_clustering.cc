What is Clustering in Node.js?
By default, a Node.js server runs in a single process with a single Event Loop on one CPU core—even if your machine has 8 or 16 cores. If one route does heavy synchronous work, the entire server blocks for all users.

Clustering uses Node's built-in cluster module to spawn multiple worker processes (usually one per CPU core) that all share the same port (e.g., 3000):

Primary (Master) process: Does not handle HTTP requests directly; it spawns and monitors the workers and distributes incoming connections across them.
Worker processes: Each runs its own instance of your Express app with its own Event Loop and memory.



How to Implement It (in index.js)

const cluster = require('cluster');
const os = require('os');
const express = require('express');

if (cluster.isPrimary) {
  // Spawn one worker per CPU core
  const numCPUs = os.cpus().length;
  for (let i = 0; i < numCPUs; i++) {
    cluster.fork();
  }

  // Optional: restart a worker if it crashes
  cluster.on('exit', (worker) => {
    console.log(`Worker ${worker.process.pid} died. Restarting...`);
    cluster.fork();
  });
} else {
  // Workers share the TCP connection (port 3000)
  const app = express();

  app.get('/', (req, res) => {
    res.send(`Handled by worker ${process.pid}`);
  });

  app.listen(3000, () => {
    console.log(`Worker ${process.pid} listening on port 3000`);
  });
}


Two Important Things to Know

Memory is NOT shared between workers: Variables like let countRequest = 1 live separately in each "worker's own memory". To share state across workers, use an external store like Redis or a database.
PM2 alternative: In real projects, you do not even need the if (cluster.isPrimary) boilerplate—PM2 does it automatically with:

pm2 start index.js -i max


----------------------------------


when we start using clustering inside the node application :: we are going to start "multiple node processes".
---> There is always going to be "one parent process" called the :: "cluster manager".

The cluster_manager :: is responsible for "monitoring" the "health" of "individual instances" of our application , that we are going to launch at the same time on our computer. 

The cluster_manager :: itself does not execute any application code :: so , the "cluster manager" is not responsible for "handling incoming requests" or "fetching data from the database" :: instead the "cluster manager" is responsible for "monitoring the health" of each of the "individual instances".
So , the "cluster manager" can :: "start instances" ,
                                  "stop them" ,
                                  "restart them" ,
                                  "can send them data" ,
                                  "can do administrative tasks"
but it is still going to be up to these "individual instances" of our server to actually "process incoming requests" and do things like "accessing the database" or "handle authentication" or "serve up static files" 




-------------------------
when we do not use clustering :: flow that happens , when we start our application.

--> Run command at the terminal :: RUN node index.js 
--> Node takes the content of that file , it executes it , it then starts up the event loop :: so , we get single node instance out of this entire process.

And it is a very linear process. 

run the command (node index.js) --> node looks at the file --> starts up our instance of our application.

--------------------------
When we use clustering :: flow that happens , when we start our application.

--> Run command at the terminal :: RUN node index.js 
--> Node is still going to boot up our application by reading the contents of that file and launching a node instance. 
--> The first_instance :: of node that gets launched after running the command is what we refer to as the "cluster manager".

--> The "cluster manager" is then responsible for starting up "worker instances" :: and those worker instances are responsible for processing those "incoming requests" , to create these "worker instances" , the "cluster manager" is going to require in the "cluster module" from the node standard library , and whenever we call "fork function" from within the "cluster manager" :: node internally goes back to "index.js" file and it executes it a second time , but it executes it a second time in a slightly different mode , when it executes the file a second time , that then starts up our "worker instance".

In another words , index.js file is going to be executed "multiple times" by node :: the very first time it will produce "cluster manager" and every time after that :: it will produce :: "worker instances"






what exactly does it mean :: running the instance of our application?
--> Running an instance of an application means starting and executing a live, independent copy of your program in memory (as its own process/container), rather than just having the code sitting on disk.

--> 1 instance = 1 running copy of your server (1 process, 1 Event Loop).

--> Multiple instances = multiple independent copies of the same code running at the same time so they can handle requests concurrently and be managed/monitored (by Node cluster, PM2, or Docker/Kubernetes).



--------------------------------------------