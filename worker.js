importScripts('./scanner.js');
self.onmessage=e=>{let result=[];try{result=scanCard(e.data.img,'all')}catch{}self.postMessage({id:e.data.id,result})};
