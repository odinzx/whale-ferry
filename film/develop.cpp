#include "sky.hpp"
#include "print.hpp"
#include "stroke.hpp"
#include "atmosphere.hpp"
#include "refrain.hpp"
#include "wash.hpp"
#include <iomanip>
using namespace dawn;
int main(int argc,char**argv){
 try{
  auto get=[&](string key,string def){for(int i=1;i<argc-1;i++)if(string(argv[i])==key)return string(argv[i+1]);return def;};
  string root=get("-in","film/plates"),target=get("-out","film/dailies");
  string tag=get("-track","feature"),frames=get("-frames","all"),output=get("-format","png"),prefix=get("-name","pic");
  bool fade=get("-fade","on")=="on",strict=get("-strict","0")=="1";
  int threads=stoi(get("-t","5"));
  int lo=stoi(get("-a","0")),hi=stoi(get("-b","2303")),step=stoi(get("-stride","1"));
  if(output!="raw")fs::create_directories(target);
  Film movie("film/track-"+tag+".dat");Clock wall;
  Night set;Air air;Lettering type;Fable action;Correspondence writing;
  int count=0;
  for(int i=lo;i<=hi;i+=step){
   if(frames!="all"&&(","+frames+",").find(","+to_string(i)+",")==string::npos)continue;
   string input=root+"/neg"+pad(i)+".png";
   if(!fs::exists(input)){
    if(strict)throw runtime_error("Unavailable "+input);
    continue;
   }
   Clock time;
   const Layer plate(input);Stage stage(movie,i,plate,threads);
   set.paint(stage);writing.apply(stage);air.apply(stage);action.apply(stage);type.title(stage);
   auto pic=photograph(stage,fade);
   if(output=="raw"){
    if(!fwrite(pic.data.data(),pic.data.size(),1,stdout))throw runtime_error("Failed to write");
   }else{
    string path=target+"/"+prefix+pad(i)+".png";
    if(!pic.save(path))throw runtime_error("Save "+path);
   }
   count++;
   if(output!="raw"||count%24==0)fprintf(stderr,"%4d  %4d/%d  %.3fs   total %.3fs\n",i,count,hi-lo+1,time.elapsed(),wall.elapsed());
  }
  if(!count)throw runtime_error("No plates found");
  fprintf(stderr,"DONE %d  %.2f s\n",count,wall.elapsed());
 }catch(exception&e){fprintf(stderr,"ERROR %s\n",e.what());return 1;}
}
