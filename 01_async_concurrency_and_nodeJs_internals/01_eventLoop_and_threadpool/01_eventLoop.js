/*
Fake code(pseudo code) will sort of emulate the event loop nd how it works to make node work 

The code will be walk through the series of operations that occur anytime we start up a node on our machine 

*/


/*
whenever we startup a node file or run node or feed in some file , the event loop does not actually immediately gets executed ,
Instead at the very start , when we first invoke node and feed in a file :: node takes the content of the file :: myFile.js and it executes all the code inside of it 
*/



const pendingTimers = [] ;
const pendingOSTasks = [] ;
const pendingOperations = [] ; 


// new timers , tasks , operations are recorded (internlly by node.js) from myFile running 

// node myFile.js


// symbolically , indicates the content of myFile.js get executed by node 

myFile.runContents() ;

// representing the event loop with while loop 



function shouldContinue(){

  // inside of this shouldContinue() , node.js does "3 seperate checks"
  // 3 checks to decide whether or not the event loop should continue for another iteration (or whether or not it should continue running our program or exit)

  // check 1 :: check if any function that have been registered with setTimeout() , setInterval() or setImmediate() and still need to be executed , if any of these still needed to be executed then our program does not exit , it continues running for another tick 

  // check 2 :: Any pending Operating System tasks ? (like listening to port)  
  // check 2 :: If there are any "pending operating system tasks" , Ex. of a pending operating system task :: A HTTP server listening to requests on some port 



  // check 3 :: Any pending long running operations ? (liek fs module)

  // long running operations Ex. :: something like a function call inside the fs module to read some file off the hard drive  



  // these 3 checks occur anytime node decides whether or not the event loop needs to run for another pass 


  return pendingTimers.length || pendingOSTasks.length || pendingOperations.length ; // if any of the array has any pending tasks , our shouldContinue function should return true , if none of the array has any pending tasks , the shouldContinue will return false and we will exit from this function 
}

// Entire body executes in "one-tick"
// Event loop Ticks 
while(shouldContinue())
{
  // in the event loop world , we refer to the execution of the body as a tick   , so every single time the event loop runs inside our node application , we refer to that as :: one "tick"


  // every single time the event loop is about to execute , node first does a quick check whether or not it should allow the loop to proceed for another iteraiton 




  // body of the event loop :: below series of comments that explain what occurs every single tick , so these steps are occuring very very quickly again and again 


  // steps of the occuring of the event loop ::

  // STEP 1 :: Node looks at the pendingTimers (different functions passed to either of setTimeout() , setTimer()) and sees if any functions are ready to be called out , If any of those timers are expired , the node calls the relevant callbacks associated with each one 

  // STEP 2 :: Node looks at pendingOSTasks and pendingOperations and call relevant callbacks associated (for ex. :: If some requests comes into some port that a server is listening on or if some file is successfully retrieved off of our computer's hard drive , then during the stage , node will detect that those things have been completed and will call the relevant callbacks :: like callbacks to receive a file that's been fetched or callback to handle an incoming requests )

  // STEP 3 :: Pauses execution temporarily :: during this pause :: node just waits for new event to occur :: will continue whenever.... soem number of events occur :: for ex. 
  // -- A new pendingOSTasks is done.
  // -- A new pendingOperations is done. 
  // -- A timer is about to complete.


  // STEP 4 :: Node looks at pendingTimers :: Call any setImmediate
  // (but in this case node does not care about setTimeout() or setInterval() fxn calls , it only looks at function that have been registered with set immediate )


  // STEP 5 :: Handle any "CLOSE" events 
}


// exit back to terminal 