export function partSwatch(key){
 if(key==='crystal')return 5;
 if(key==='letter'||key==='chart'||key==='dial')return 2;
 if(key==='skin'||key==='horn')return 1;
 if(key==='walnut')return 3;
 if(key==='window')return 4;
 return 0;
}
