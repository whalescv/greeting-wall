import ctypes as C, numpy as np, wave, subprocess, os
from pathlib import Path
lib=C.CDLL('libfluidsynth.so.3')
def fn(n,args,ret=C.c_int):
 f=getattr(lib,n);f.argtypes=args;f.restype=ret;return f
P=C.c_void_p; I=C.c_int; D=C.c_double
newset=fn('new_fluid_settings',[],P); setnum=fn('fluid_settings_setnum',[P,C.c_char_p,D]); new=fn('new_fluid_synth',[P],P); load=fn('fluid_synth_sfload',[P,C.c_char_p,I,I]); prog=fn('fluid_synth_program_select',[P,I,I,I,I]); on=fn('fluid_synth_noteon',[P,I,I,I]); off=fn('fluid_synth_noteoff',[P,I,I]); write=fn('fluid_synth_write_s16',[P,I,P,I,I,P,I,I]); cc=fn('fluid_synth_cc',[P,I,I,I]); dele=fn('delete_fluid_synth',[P],None); dels=fn('delete_fluid_settings',[P],None)
root=Path(__file__).resolve().parent.parent/'files/public/music'; root.mkdir(parents=True,exist_ok=True); sr=44100
# Notes are traditional public-domain melodies. Original simple accompaniment, rendered with GM soundfont.
# A pitch of 0 represents a rest. Each pair gives MIDI pitch and duration in beats.
tracks={
'silent-night':(78,[(67,1.5),(69,.5),(67,1),(64,3),(67,1.5),(69,.5),(67,1),(64,3),(74,2),(74,1),(71,3),(72,2),(72,1),(67,3),(69,2),(69,1),(72,1.5),(71,.5),(69,1),(67,1.5),(69,.5),(67,1),(64,3),(69,2),(69,1),(72,1.5),(71,.5),(69,1),(67,1.5),(69,.5),(67,1),(64,3),(74,2),(74,1),(77,1.5),(74,.5),(71,1),(72,3),(76,3),(72,1),(67,1),(64,1),(67,1.5),(65,.5),(62,1),(60,6)],3,[(48,52,55),(48,52,55),(48,52,55),(48,52,55),(43,47,50),(43,47,50),(48,52,55),(48,52,55),(53,57,60),(53,57,60),(48,52,55),(48,52,55),(53,57,60),(53,57,60),(48,52,55),(48,52,55),(43,47,50),(43,47,50),(48,52,55),(48,52,55),(48,52,55),(43,47,50),(48,52,55),(48,52,55)]),
'joy-to-the-world':(104,[(72,1.5),(71,.5),(69,1),(67,1),(65,1),(64,1),(62,1),(60,2),(67,1.5),(69,.5),(69,1.5),(71,.5),(71,1.5),(72,.5),(72,2),(72,1),(72,1),(71,1),(69,1),(67,2),(72,1),(72,1),(71,1),(69,1),(67,2),(67,1),(67,1),(67,1),(67,.5),(69,.5),(71,1),(72,1),(71,.5),(69,.5),(67,.5),(65,.5),(64,1),(67,1),(67,.5),(65,.5),(64,.5),(62,.5),(60,2)],4,[(48,52,55),(48,52,55),(48,52,55),(43,47,50),(43,47,50),(48,52,55),(48,52,55),(53,57,60),(48,52,55),(43,47,50),(48,52,55),(43,47,50),(48,52,55)]),
'deck-the-halls':(108,[(67,1.5),(65,.5),(64,1),(62,1),(60,1),(62,1),(64,1),(60,1),(62,.5),(64,.5),(65,.5),(62,.5),(64,1.5),(62,.5),(60,2),(67,1.5),(65,.5),(64,1),(62,1),(60,1),(62,1),(64,1),(60,1),(62,.5),(64,.5),(65,.5),(62,.5),(64,1.5),(62,.5),(60,2),(62,1.5),(64,.5),(65,1),(62,1),(64,1.5),(65,.5),(67,1),(62,1),(64,.5),(66,.5),(67,1),(69,.5),(71,.5),(72,1),(71,1),(69,1),(67,2),(67,1.5),(65,.5),(64,1),(62,1),(60,1),(62,1),(64,1),(60,1),(69,.5),(69,.5),(69,.5),(69,.5),(67,1.5),(65,.5),(64,1),(62,1),(60,2)],4,[(48,52,55),(48,52,55),(43,47,50),(48,52,55),(48,52,55),(48,52,55),(43,47,50),(48,52,55),(43,47,50),(48,52,55),(50,54,57),(43,47,50),(48,52,55),(48,52,55),(53,57,60),(43,47,50),(48,52,55)]),
'jingle-bells':(112,[(64,1),(64,1),(64,2),(64,1),(64,1),(64,2),(64,1),(67,1),(60,1),(62,1),(64,3),(0,1),(65,1),(65,1),(65,1.5),(65,.5),(65,1),(64,1),(64,1),(64,.5),(64,.5),(64,1),(62,1),(62,1),(64,1),(62,2),(67,2),(64,1),(64,1),(64,2),(64,1),(64,1),(64,2),(64,1),(67,1),(60,1),(62,1),(64,3),(0,1),(65,1),(65,1),(65,1.5),(65,.5),(65,1),(64,1),(64,1),(64,.5),(64,.5),(67,1),(67,1),(65,1),(62,1),(60,3),(0,1)],4,[(48,52,55)]*4+[(53,57,60),(48,52,55),(43,47,50),(43,47,50)]+[(48,52,55)]*4+[(53,57,60),(48,52,55),(43,47,50),(48,52,55)])}
for name,(bpm,mel,bar,chords) in tracks.items():
 st=newset();setnum(st,b'synth.sample-rate',float(sr));setnum(st,b'synth.gain',.55);s=new(st);sf=load(s,b'/usr/share/sounds/sf2/TimGM6mb.sf2',1,0);assert sf>=0
 # Piano melody, bell double, soft string harmony, plucked accompaniment and bass.
 for ch,pr,vol,pan in [(0,0,100,62),(1,10,63,77),(2,48,52,46),(3,0,73,45),(4,42,61,61)]:
  prog(s,ch,sf,0,pr);cc(s,ch,7,vol);cc(s,ch,10,pan);cc(s,ch,91,55)
 beat=60/bpm; duration=sum(d for _,d in mel); events=[]
 def note(ch,p,t,d,v):
  if p: events.extend([(round(t*beat*sr),1,ch,p,v),(round((t+d)*beat*sr),0,ch,p,0)])
 for repeat in range(2):
  offset=repeat*(duration+bar); t=offset
  for j,(p,d) in enumerate(mel):
   note(0,p,t,d*.94,79+(j%3)*3)
   if repeat or j%3==0:note(1,p+12,t,min(d*.85,1.5),45 if repeat else 36)
   t+=d
  for b in range(int(np.ceil(duration/bar))):
   t=offset+b*bar; chord=chords[min(b,len(chords)-1)]
   for p in chord:note(2,p+12,t,min(bar*.92,duration-b*bar),36)
   for j in range(bar*2):
    if b*bar+j*.5>=duration:break
    note(3,chord[j%3]+(12 if j%2 else 0),t+j*.5,.42,48+(j%2)*5)
   note(4,chord[0]-12,t,min(bar*.7,duration-b*bar),54)
 events.sort(); end=round((2*duration+bar)*beat*sr)+sr*3; buf=np.zeros((end,2),dtype=np.int16);last=0
 for frame,typ,ch,p,v in events:
  if frame>last:
   ptr=C.c_void_p(buf.ctypes.data+last*4);write(s,frame-last,ptr,0,2,ptr,1,2);last=frame
  if typ:on(s,ch,p,v)
  else:off(s,ch,p)
 if end>last:
  ptr=C.c_void_p(buf.ctypes.data+last*4);write(s,end-last,ptr,0,2,ptr,1,2)
 dele(s);dels(st)
 out=Path('/tmp')/(name+'.wav'); f=wave.open(str(out),'wb');f.setparams((2,2,sr,0,'NONE','not compressed'));f.writeframes(buf.tobytes());f.close()
 subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',str(out),'-af','loudnorm=I=-20:TP=-2:LRA=9,afade=t=in:d=0.35,afade=t=out:st='+str(end/sr-1.5)+':d=1.5','-codec:a','libmp3lame','-b:a','96k',str(root/(name+'.mp3'))],check=True);out.unlink();print(name,round(end/sr,1))
