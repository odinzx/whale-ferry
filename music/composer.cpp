#include "seven.hpp"
#include "console.hpp"
using namespace muse;
int main(int argc,char**argv){
 string tag=argc>1?argv[1]:"work";F trim=argc>2?atof(argv[2]):2.381f;
 int N=at(96);Desk mix(N);
 Meter meter;
 {
  Seven score;
  score.music();meter.lap("orchestra");
  focus(score.metal.buf,1.13f,26.3,26.94,29.57,30.3);
  focus(score.harp.buf,1.53f,27,29,37.8,39);
  focus(score.viola.buf,.74f,52,56,60.1,61.531);
  focus(score.metal.buf,1.26f,78.11,78.36,84.5,85.667);
  score.mix(mix,false);
 }
 {
  Landscape sound(N);sound.noises();meter.lap("effects");sound.mix(mix);
 }
 stats("dry",mix.dry,true);
 mix.fold(3.696,1.094,.417,1.429,true);
 meter.lap("hall");
 Track&x=mix.dry;
 tuneForFilm(x);
 fade(x,0,.269,94.437,95.962);
 glue(x,trim,false,-1.769);
 stats("print",x,true);
 writeWav("music/"+tag+".wav",x);
 meter.lap("print");
}

