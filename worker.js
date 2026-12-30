importScripts('./scanner.js','./sani-scan.js');
self.onmessage=({data})=>{
 let result;
 try{result=data.illustrated?scanSani(data.img):scanCard(data.img,'all')}catch{result=null}
 self.postMessage({id:data.id,result});
};
