https://github.com/Unitech/pm2


PM2 is a production process manager for Node.js/Bun applications with a built-in load balancer. It allows you to keep applications alive forever, to reload them without downtime and to facilitate common system admin tasks.

PM2 (Process Manager 2) is an open-source daemon process manager for Node.js that keeps apps running in the background, auto-restarts them on crashes, and balances traffic across CPU cores. It also supports other runtimes and scripts like Bun, Python, Ruby, and shell scripts.


-------------------------------

PM2 (Process Manager 2):
- A production CLI process manager for Node.js that keeps your app alive forever, handles clustering automatically, and lets you monitor/restart instances easily.
- Eliminates manual cluster.isMaster / cluster.fork() boilerplate—just write normal Express/Node code and let PM2 spawn and manage the worker instances.

Key Features:
- Auto-clustering (-i max or -i 0 spawns 1 worker per logical CPU core).
- Auto-restart on crashes + zero-downtime reloads (pm2 reload).
- Background daemon (keeps running even after closing the terminal).
- Built-in monitoring & logs (pm2 monit, pm2 logs, pm2 list).

Essential Commands::
- pm2 start index.js -i 0   -> start in cluster mode (auto CPU cores)
- pm2 list                  -> view all running instances
- pm2 logs                  -> view stdout/error logs
- pm2 monit                 -> live CPU/memory dashboard
- pm2 delete index          -> stop and remove the app




- pm2 show <process_name | id>     ->
  pm2 show index    # by process name
  pm2 show 0        # by instance id

  What it shows:

  Status & runtime: status, pid, uptime, restarts, unstable restarts

  Paths: script path, working directory (exec cwd), out log / error log paths

  Execution config: exec mode (cluster_mode), Node.js version, watch status, instances count

  Metrics: current CPU & memory usage

(Tip: pm2 describe <name|id> is an alias for pm2 show.)

-------------
daemon :: background computer program that runs without direct interactive user control.


-------------

Does PM2 uses only the available cores , because some other application in the background must be using some core or threads , like browser , ide , etc ?


No—PM2 does not check how many cores are "free" or unused by your browser or IDE:

--> What -i 0 actually does:

-i 0 (or -i max) simply checks os.cpus().length (which is 16 logical cores on your i5-12500H) and spawns 16 Node worker processes (id 0 to 15).




--> How your browser, IDE, and PM2 share the CPU:

--> Apps do not permanently "reserve" or lock a CPU core.

--> Your browser, IDE, Windows, and those 16 PM2 instances all share the CPU via the OS Scheduler.
--> When your IDE, browser, or PM2 workers are idle (cpu: 0% in your screenshot), they are sleeping and taking almost no CPU time. When several of them need CPU at the same time, the OS scheduler rapidly time-slices between them across your cores.




--> Notice the RAM in your screenshot (ram usage: 90.7%):

Even at 0% CPU, each of those 16 Node instances uses ~46 MB of RAM (~740 MB total).
That is why on a laptop (or for CPU-heavy apps), you can use -i -1 (cores - 1, leaving headroom for the OS) or a smaller fixed number like pm2 start index.js -i 4.