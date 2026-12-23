// merging some of the codes from :: 07async_pendingOsTasks.js and 01_multiTask.js 


process.env.UV_THREADPOOL_SIZE = 5 ; // In latest window OS , this might not work , we need to set $env:UV_THREADPOOL_SIZE = 2 ; in our terminal 
 
 // This is going to tell libUV , whenever it is creating it's threadpool , it should only create 2 threads.


const crypto = require('crypto') ;
const https = require('https') ;
const path = require('path') ;

const fs = require('fs') ; // file system module 

const startTime = Date.now() ; // starting time of our benchmark 

function doRequest(){

  https.request('https://www.google.com' , res =>{
    // here res is not axios or jquery response object , insted :: this is an object that emmits events as we receive data from google servers 

    res.on('data' , ()=>{}) ;

    res.on('end' , ()=>{
      console.log("http request :: " , Date.now() - startTime); 
    }) ;
  }).end();
}

function doHash(fxnCallNumber)
{
  crypto.pbkdf2('a' , 'b' , 100000 , 512 , 'sha512' , ()=>{
    console.log('call number :: ' , fxnCallNumber , ' -->HASH :: ', Date.now() - startTime , '\n'); 
    
  });
}


doRequest() ;


// using fs to read all the codes in 02_libUV_threadPool_vs_multithreading/00_threadPool_vs_multithreading.js 

fs.readFile(path.join(__dirname , '..' , '02_libUV_threadPool_vs_multithreading' , '00_threadPool_vs_multithreading.js' ) , 'UTF8' , (err , data)=>{
  console.log("fs :: ", Date.now() - startTime /*, data */);
  
});

callNumber = 1 ;
doHash(callNumber++) ;
doHash(callNumber++) ;
doHash(callNumber++) ;
doHash(callNumber++) ;




// CRAZY NODE BEHAVIOUR

/* predicted output sequence ::
  either of pbkdf2(doHash fxn) or http(dorequest fxn) will get executed first 

  the fs.readFile will be executed last because :: reading from the hard drive (memory) is a slow process 


  actual output sequence :: 
  one hash 
  fs fxn 
  another hash
  another hash 
  another hash 

  http request
  
  
  --> Why exactly we see one hash console log before the fs(file system)
  --> why do we see http request completed last 


  Both the http request and file system are asynchronous calls


  Node make use of threadpool for some very specific function calls :: in particular :: almost anything inside the fs module makes use of this threadpool 
  also , pbkdfs2(crypto fxn) makes use of this threadpool as well 

  However , the http module we are using does not make use of this threadPool , instead it reaches out directly to the Operating System :: and leverages operating system to do all that networking work for us  


  Why readFile is taking so long to complete , how does the readFile working internally?

--> When we first call readFile :: node does not just go directly to the hard drive and immediately start reading the file :: instead it looks at the file in the hard drive and it tries to gather some statistics about it :: like how lare the file is 
:: then the entire process revolves :: include "one round trip" to the hard drive , so we go to the hard drive , we get some statistics about the file and then the result comes back to our program 
:: after node has those stastics :: it knows how large it can expect that file to be and then it is now ready to actually go and read the file ,
:: so , then node actually goes back to the "hard drive" gets the file contents and returns them to our application :: and then eventually calls our callback and that's when we saw our console.log('fs')

so, the key thing to keep in mind here is that :: there were :: two distinct pauses that has occured 
--> we had one pause in this entire read file call where we were just waiting on the hard drive to return some stastics about this file and then we had a second big pause as node went back to the hard drive and started to actually read the contents out.


from the above tasks :: pbkdf2 and fs module functions gets executed in the threadPool 

and we called the pbkdf2 functin 4 times and fs.readFile for 1 time 
so , a total of 5 functions need to be executed inside the libUV threadPool 

as the calling of fs.readFile is in the first 4 calls assign to the threadPool 

so , the first 4 calls :: fs.readFile(on thread1) , pbkdf2()(on thread2) , pbkdf2()(on thread3) , pbkdf2()(on thread4) each got assigned to some thread 

Thread 2 , 3 , 4 are going to immediately start turning away at the hash calls and it's going to calculate those hashes as fast as they possibly can and meanwhile thread 1 will start working over the fileSystem(fs) calls 

The instant the fs module got loaded into thread 1 , thread1 will start to go on the following process 

--> we call fs.readFile 
--> Node gets some 'stats' on the file (requires HD access)
--> HD accessed , stats returned 
--> Node requests to read the file 
--> HD accessed , file contents streamed back to app 
--> Node returns file contents to us

During this phase :: thread1 will reach out to the hard drive and as soon as thread1 puts that request to the hard drive :: so instead of waiting on the hard drive to get the information back :: so till the time hard drive will send the information back to the thread 1 :: in the meantime , thread1 will not just sit idle and keep waiting for the hard drive to send the information , instead it will look for other tasks to complete them :: and here we have 4th pbkdf2() fxn call :: so pbkdf2() hash fxn() is assigned to thread 1 

so , thread1 temporarily forgets about the file system call and it starts calculating hash 4 , then eventually out of thread 2 , 3 , 4 , one of these is gonna finish , and let's say thread2 has been opened up(or available) , so thread2 sees there's is still the pending file system call that needs to be worked on right here , thread 2 looks to see if it got any information back from the hard drive :: like those stastics of the file size , if yes , those stastics will go to the thread 2 :: and then thread 2 starts continuing work on the file system call , it then makes another follow-Up requests to the "hard-drive" to get the actual file contents but this time , when it makes that follow up requests :: as soon as those file contents come back , then thread2 processes them and then we see the console.log() appear 

------>> so , that is why we will always see one hash getting completed before the fileSystem module functions , because to avoid idle time due to hard drive , the thread assign to fileSystem will jump to do another work of hash fxn , and only when any thread which has completed it's hash function work is free-up again , it is reassign to fileSystem to do the remaining work when the hard-drive responses.

------------>> so , we will always see , at least one hash fxn being executed before the fileSystem being executed completely because we queue up the file system calls that thread does some initial work


:: as http module does not work with the threadPool , the time taken for http module functions to get executed depends on the operating system



If we increase the threadPool size up to 5 and ran this file again , now we have an extra thread that can be 100% responsible for everything the fileSystem call needs , then there is no fix order of execution of fs.readFile() , pbkdf2() hash fxn  



why the http request is taking the longest time , even when it has direct access to the OS threads ?
Analyzed 01_multiTask.js:L1-100
Analyzed 01_multiTask.js:L101-136

Even though `https.request` bypasses the libuv threadpool for the socket I/O itself, it still takes the longest time for three main reasons:

### 1. "Direct OS access" ≠ faster than local CPU or disk
When Node delegates networking to the OS, it isn't using "faster OS threads" to speed up the work—it is using the **OS kernel's non-blocking network I/O** (like IOCP on Windows, `epoll` on Linux, or `kqueue` on macOS).  
That just means Node doesn't have to waste a libuv threadpool thread waiting for the network. The **actual wall-clock time** is still dictated by the physical network.

### 2. Real-world network & HTTPS overhead
Calling `https.request('https://www.google.com')` in [01_multiTask.js] has to complete multiple round trips over the internet before `'end'` fires:
1. **DNS resolution** (`www.google.com` → IP address)
2. **TCP 3-way handshake**
3. **TLS/SSL handshake** (encryption negotiation + certificate verification for `https`)
4. **HTTP request & response** (sending the request to Google's servers and waiting for all response chunks until `'end'`)

Each network round trip takes tens of milliseconds, so the whole HTTPS request typically takes **hundreds of milliseconds (e.g., 150–500+ ms)**, whereas:
- `fs.readFile` on a small local file from an SSD / OS cache takes **a few milliseconds** (plus whatever time it waits for a threadpool thread).
- `crypto.pbkdf2` takes **~30–100 ms** on a modern CPU.

### 3. Bonus hidden detail: `dns.lookup()` *does* use the threadpool
In Node.js, `https.request('https://www.google.com')` calls `dns.lookup()` under the hood to resolve the domain name—and `dns.lookup()` **runs on the libuv threadpool** just like `fs` and `crypto.pbkdf2`.  
Once the IP is resolved, the rest of the TCP/TLS/HTTP work is handled directly by the OS network stack, and that network round-trip latency is why it still finishes last.
*/