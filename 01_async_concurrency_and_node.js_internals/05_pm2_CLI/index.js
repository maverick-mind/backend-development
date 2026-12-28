
// here , we will not set up clustering on our own , just deligate all that behaviour to pm2 

// const cluster = require('cluster') ;


/*
to start-up our application in pm2 using cluster mode :: 
------> pm2 start index.js -i 0
-i 0 :: is all about :: leting pm2 decide how many instances to create

If we put (-i 0) :: then pm2 is going to set up a number of instances equal to the number of "LOGICAL CPU cores" on your computer  


*/
const crypto = require('crypto') ;

const { countReset } = require('console');
const express = require('express') ;

const app = express() ;


let countRequest = 1 ; 

app.get('/' , (req , res)=>{
  console.log("Hi there" , countRequest); 

  // doWork(5000) ;  

  crypto.pbkdf2('a' , 'b' , 100000 , 512 , 'sha512' , ()=>{
    

    res.send(`Hi there :: request number :: ${countRequest++}`);
    
  });

})

app.get('/fast' , (req,res)=>{
  res.send("this was fast ! \n");
  
})

app.listen(3000) ;


/*
Logical Cores = Physical Cores × Threads per Core

Without Hyper-Threading (SMT): 1 physical core = 1 logical core
With Hyper-Threading (SMT): 1 physical core = 2 logical cores (two virtual threads sharing the same physical core's hardware)

Example (for Intel i5-12500H):

4 Performance cores × 2 threads (HT) = 8 logical cores
8 Efficiency cores × 1 thread (no HT) = 8 logical cores
Total: 12 physical cores → 16 logical cores


Physical cores: Actual hardware CPU cores on the chip.
Logical cores: Virtual cores (threads) visible to the OS (what os.cpus().length and pm2 -i 0 see).


*/