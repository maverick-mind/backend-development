const crypto = require('crypto')


// we are going to benchmark pbkdf2 function and we can use this to detect whether or not node is single threaded 

console.log("libUV thread pool has by default 4 threads for us , that can be used for computational heavy task \n");

const start = Date.now() ; 

// console.log("before first hash function" , Date.now()-start , '\n');

crypto.pbkdf2('a' , 'b' , 100000 , 512 , 'sha512' , ()=>{
  
  // The callback fxn takes quite a while to run in total 
  // here we can add a little code to Benchmark how long it takes this thing to run 
  
  console.log('1st console :: ' , Date.now() - start , '\n'); // this will tell how long in millisecond it take to calculate this hash value 
  
});


// console.log("after first hash function and before second hash function" , Date.now() - start , '\n');

crypto.pbkdf2('a' , 'b' , 100000 , 512 , 'sha512' , ()=>{
  
  // The callback fxn takes quite a while to run in total 
  // here we can add a little code to Benchmark how long it takes this thing to run 
  
  console.log('2nd console :: ' , Date.now() - start); // this will tell how long in millisecond it take to calculate this hash value 
});

// if the function inside node.js is single threaded :: then if first function is executed at time "x" then the second function should be executed nearly at '2x' 

// but as both the functions are getting executed nearly at the same time :: so , we can conclude that :: functions inside node.js are not single threaded 




/*
If node were single threaded :: then -->

crypto.pbkdf2() --> 1 second 

crypto.pbkdf2() --> 1 more second 

total :: 2 second 


But what really happens ::
both function crypto.pbkdf2() started at 0 seconds :: and both finished around same time 
so clearly , both the functions get executed on different thread symultanously 


*/

// for some std library function calls :: the node c++ side and libUV decide to do expensive calculations of the "event loop" entirely :: they make use of "thread pool"

/*
Thread pool :: series of 4 threads that can be used for running computationally intensive tasks such as pbkdf2 functions 

By default :: libUV creates 4 threads in this threadpool 
So , that means in addition to the thread used in the event loop:: there are 4 other threads that can be used for running computationally intensive tasks

*/

// Detecting the presence of 4 threads of libUV that are created for us automatically.



crypto.pbkdf2('a' , 'b' , 100000 , 512 , 'sha512' , ()=>{
  console.log('3rd console :: ' , Date.now() - start); 
});

crypto.pbkdf2('a' , 'b' , 100000 , 512 , 'sha512' , ()=>{
  console.log('4th console :: ' , Date.now() - start); 
});

crypto.pbkdf2('a' , 'b' , 100000 , 512 , 'sha512' , ()=>{
  console.log('5th console :: ' , Date.now() - start); 
  // The 5th function execution time is almost double than the rest of above 4 , and the rest of above 4 have similar execution time :: which shows that we have 4 threads for us , being used simultanously , and the 5th function only gets executed after any of the thread is available to resue 

  // also notice in the terminal while execution :: there is a little pause before showing result of this 5th function 
});

