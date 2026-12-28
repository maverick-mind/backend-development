Worker Threads (called Web Workers in browsers) allow you to run CPU-heavy JavaScript code in a separate background thread inside the same Node.js process, so your main Event Loop stays free to handle other incoming requests.


How It Works
Each Worker Thread gets its own isolated V8 engine and Event Loop inside the same process.
The main thread and worker thread communicate by passing messages (postMessage / on('message')), and can optionally share memory (SharedArrayBuffer).


----------------------------------------------


Clustering (cluster / PM2) :: 
--> What it creates :: Multiple separate OS processes
--> Memory :: Completely separate (~45 MB+ per process)
--> Best for :: Scaling an HTTP server across CPU cores	


Worker Threads (worker_threads) ::

--> What it creates :: Multiple threads inside 1 process
--> Memory :: Lightweight; can share memory (SharedArrayBuffer)
--> Best for :: Offloading heavy CPU-bound JS tasks (loops, math, image/video processing)


:::::::::: 
Important Note for Modern Node.js

Older Node courses used an npm package called webworker-threads, which no longer compiles on modern Node versions. Today, Node.js has worker_threads built in (no npm install needed):

const { Worker } = require('worker_threads');