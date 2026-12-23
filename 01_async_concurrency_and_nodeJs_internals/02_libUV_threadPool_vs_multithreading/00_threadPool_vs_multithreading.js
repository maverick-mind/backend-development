process.env.UV_THREADPOOL_SIZE = 2 ; // In latest window OS , this might not work , we need to set $env:UV_THREADPOOL_SIZE = 2 ; in our terminal 
 
 // This is going to tell libUV , whenever it is creating it's threadpool , it should only create 2 threads.



const crypto = require('crypto')


console.log("\nlibUV thread pool has by default 4 threads for us but we have ourself modified the threadpool size to 2 , that can be used for computational heavy task \n");

const start = Date.now() ; 


// fxn 1 
crypto.pbkdf2('a' , 'b' , 100000 , 512 , 'sha512' , ()=>{
  console.log('1st console :: ' , Date.now() - start , '\n'); 
  
});

// fxn 2
crypto.pbkdf2('a' , 'b' , 100000 , 512 , 'sha512' , ()=>{
  console.log('2nd console :: ' , Date.now() - start); 
});

// fxn 3
crypto.pbkdf2('a' , 'b' , 100000 , 512 , 'sha512' , ()=>{
  console.log('3rd console :: ' , Date.now() - start); 
});

// fxn 4
crypto.pbkdf2('a' , 'b' , 100000 , 512 , 'sha512' , ()=>{
  console.log('4th console :: ' , Date.now() - start); 
});

// fxn 5
crypto.pbkdf2('a' , 'b' , 100000 , 512 , 'sha512' , ()=>{
  console.log('5th console :: ' , Date.now() - start); 
});


// as the threadpool size is restricted to 2 , in the terminal we would see , a little pause after execution of every two functions 
// but it is not happening like this in the terminal because :: 
// ----> what is the error , the functions should be executed into a batch of 2 because of restricted threadpool size , but the behavior in terminal is getting unpredictable ::::

/* ----> Setting process.env.UV_THREADPOOL_SIZE = 2 on line 1 of 04_threadPool_vs_multithreading.js is not reliable inside the JS file (especially on Windows / newer Node versions like v22)—by the time your script runs, setting it in process.env does not shrink the pool. UV_THREADPOOL_SIZE needs to be set in your shell environment before node starts.

just run the above command in the terminal first before running this .js file with node in the terminal 

How to run it properly in PowerShell

In your PowerShell terminal, set $env:UV_THREADPOOL_SIZE before calling node:

$env:UV_THREADPOOL_SIZE=2; node .\04_threadPool_vs_multithreading.js

(Note: $env:UV_THREADPOOL_SIZE=2 stays set in that PowerShell tab until you close it or reset it with Remove-Item Env:UV_THREADPOOL_SIZE.)


2. Why the order (3rd, 2nd, 1st, or 2nd before 1st) varies

Even with a pool size of 2, both tasks in the same batch run concurrently on separate OS threads. Which thread finishes a few milliseconds earlier depends on OS CPU scheduling, so 2nd logging before 1st (or 4th before 3rd) is completely normal!


*/