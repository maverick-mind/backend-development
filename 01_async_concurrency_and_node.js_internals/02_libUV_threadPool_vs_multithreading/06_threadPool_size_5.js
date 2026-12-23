// process.env.UV_THREADPOOL_SIZE = 2 ; // In latest window OS , this might not work , we need to set $env:UV_THREADPOOL_SIZE = 2 ; in our terminal 
 
 // This is going to tell libUV , whenever it is creating it's threadpool , it should only create 2 threads.



// --------> run in terminal first before running this file  $env:UV_THREADPOOL_SIZE = 5 ;  // to set threadpool size as 5 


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
