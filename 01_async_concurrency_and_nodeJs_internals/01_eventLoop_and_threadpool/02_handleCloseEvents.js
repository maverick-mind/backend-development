
// Example of :: Handle any "close events"

/*
If we use something like a standard object in the node library that events a close , one particular object that does this is a "read stream"

*/



// we can register an event whenever this event is about to close and during that event trigger , we can do clean up work , we might do a console.log
readStream.on('close' , ()=>{ // we can listen to this close event anytime this event loop is about to finish , we can run some amount of clean up code that may be terminates any running servers or terminates any open files we have 
// cleaning up after ourselves and making sure we don't have any dangling loose ends inside our program
  console.log('Clean up code') ;
})