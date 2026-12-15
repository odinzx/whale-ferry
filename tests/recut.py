"""Theatres: picture packet identity, AAC speech clock and polarity."""
import json,sys,hashlib,subprocess
import numpy as np
def packets(fname):
 data=json.loads(subprocess.check_output(['ffprobe','-v','error','-select_streams','v','-show_streams','-show_packets','-show_data_hash','sha256','-of','json',fname]))
 v=data['streams'][0]
 assert v['color_transfer']=='iec61966-2-1' and v['color_primaries']==v['color_space']=='bt709'
 assert int(v['nb_frames'])==2304 and abs(float(v['duration'])-96)<1e-5
 seq=[(round(float(p['pts_time'])*24),round(float(p['dts_time'])*24),p['data_hash']) for p in data['packets']]
 assert sorted(t[0] for t in seq)==list(range(2304)) and len(seq)==2304
 print(fname,'\n ',len(seq),hashlib.sha256(str(seq).encode('ascii')).hexdigest())
 return seq
def track(fname):
 digital=subprocess.check_output(['ffmpeg','-v','error','-nostdin','-i',fname,'-vn','-map','0:a:0','-ac','2','-ar','48000','-f','f32le','-'])
 a=np.frombuffer(digital,np.float32).reshape(-1,2)
 print(fname,len(a),len(a)/48000,'s',np.round(np.amax(abs(a),axis=0),4))
 assert abs(len(a)-96*48000)<4097
 return a[:96*48000]
def clock(old,new):
 n=32768
 for c in range(2):
  lag=[];score=[]
  for t in np.arange(1,96,4):
   k=48000*t;x=old[k:k+n,c].astype('float64');y=new[k:k+n,c].astype('float64')
   a=np.fft.irfft(np.fft.rfft(x)*np.conj(np.fft.rfft(y)))
   if np.mean(x*x)<1.e-8:continue
   key=np.argmax(a);lag.append(int(key if key<n/2 else key-n))
   score.append(a[key]/np.sqrt(np.sum(x*x)*np.sum(y*y)))
  print('Channel',c+1,'cross-corr',len(lag),'windows; minimum',round(min(score),6),'offset range',min(lag),max(lag),'samples')
  assert min(score)>.93 and max(abs(a) for a in lag)<=64
if __name__=='__main__':
 src,movie,wav=sys.argv[1:]
 if src!='-':assert packets(src)==packets(movie)
 clock(track(wav),track(movie))
