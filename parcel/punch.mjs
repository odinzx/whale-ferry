import {printTune} from './bell.mjs';
self.onmessage=e=>{
 const {key,score}=e.data;
 const data=printTune(score);
 self.postMessage({key,data},[data.L.buffer,data.R.buffer])
};
