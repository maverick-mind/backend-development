
// PENDING OS TASKS :: understanding OS async behaviour 

// writing some code that will benchmark a function inside the node standard library 


// benchmark is to fetch google home page :: going to make request over to google :: we are going to get the home page :: and we will calculate how long it takes :: do that multiple times :: to figure out what is happening behind the scenes 


// We are trying to see some evidence that some of the functions in the node standard library don't seem to use the same kind of threadPool like the hashing function (pbkdf2) did previously 

const https = require('https') ;

const startTime = Date.now() ; // starting time of our benchmark 

function doRequest(){

  https.request('https://www.google.com' , res =>{
    // here res is not axios or jquery response object , insted :: this is an object that emmits events as we receive data from google servers 

    res.on('data' , ()=>{}) ;

    res.on('end' , ()=>{
      console.log(Date.now() - startTime); 
    }) ;
  }).end();
}


doRequest() ; // call 1
doRequest() ; // call 2
doRequest() ; // call 3
doRequest() ; // call 3
doRequest() ; // call 4
doRequest() ; // call 5
doRequest() ; // call 6

// -----> all these 6 calls appear to be completed in the terminal nearly at the same time. This is distinctly different behavious , what we have seen in our libUV threadPool during pbkdf2() function 

// Here we have 6 tasks and all completed symultanously.



// We have some node.js functions that make use of lib UV's threadpool 
// It also have some functions that make use of code :: that is built into the underlying operating system through lib UV :: so , in this case , lib UV sees that we are attempting to make an HTTP request , :: neither libUV nor node has any code to handle all of the super low level operations that are involved with a "network request" instead libUV delegates the request making to the underlying "operating system"

// So , it's actually an operating system that does the real HTTP request , libUV is used to :: "issue the request" and then it just waits on the "operating system" to emit a signal that some response has come back to the request ,

// so because libUV is delegating the work done to the "operating system" , the operating system itself decides :: "whether to make a new thread or not" or generally how to handle the entire process of making the requests , so because the operating system is making the request , there is no blocking of our javascript inside of our event loop or anything else inside of our application , everything or all the work is being done by the operating system itself , and we are not touching the libUV threadpool at all in this 






// delegation (in CS) :: handing off a task , reference , or authority to another entity -- most notably either a type-safe function pointer (in lang like C#/.NET) or an object-oriented delegation pattern where one object forwards work to another. 




// ------------------------------------------------
// What functions in the node standard library uses the OS's async feature ?
// ----->>>> Almost everything around networking(making requests or receiving requests or setting up a listener on some port almost all that stuff is handled by the OS) for all OS's. Some other stuff is OS specific.

// How does this OS async stuff fit into the the event Loop ?
// ------>>>> Tasks using the underlying OS are reflected in our "pendingOSTasks" array of event loop 

// PendingOSTasks[] array in the event Loop :: We can kind of imagine that when node runs it creates some type of data structure that represents the pending all the pending requests or networking or whatever else tied to to the underlying OS.
// As long as there is some active request or some active operation inside that array :: node is going to continue running and it is going to always return truthy on the ShouldContinue() function :: which means we are going to continue iterations through our event Loop and as soon as all the underlying OS calls are complete :: then the event loop has nothing else to do and we exit back over to our terminal 

//--------------->>>> so , that is why , when we start-up a server and say app.listen on any port(ex. 3000) , that is exactly why our application continue running in the terminal and does not immediately exit back to the command line. 



// Some functions that are being executed directly on operating system :: can show async behaviour because there is no limit of thread on the OS , OS can use multiple threads based on requirement and availability 


// Other functions that are being executed on the libUV threadPool get executed with a default threadPool size of 4 :: we can change this libUV threadpol size.