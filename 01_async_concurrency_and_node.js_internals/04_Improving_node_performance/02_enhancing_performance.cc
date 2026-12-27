// 2 different ways to mitigate the performance impact this has on our application 

 In particular , we are going to learn how we can set up node to run inside of "cluster mode" and make use of "worker threads"

 "Cluster Mode" is used to start up multiple copies of node that are all running the server inside them 

 We cannot trick node into running with multiple threads , ut by starting up multiple copies , we get multiple "instances" of the event loop :: so it can make the node multi-thread in other sense


 "Worker Threads" :: worker threads use the threadPool , that is set up by libUV whenever we startup our node application 



 to handle heavy duty performance relevant calculations  ::
  Starting up node in "cluster mode" is "recommended" approach over "worker thread" to improve the performance of the application  