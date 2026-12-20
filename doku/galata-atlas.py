"""Proje kökünden python3 doku/galata-atlas.py ile üret."""
import subprocess as sp
from pathlib import Path
import statistics

def ff(*args, data=None):
    return sp.run(['ffmpeg','-loglevel','error',*args],input=data,
                  stdout=sp.PIPE,check=True).stdout

# Sıva, kule taşı, ahşap kapı ve kepenk. Parlaklık farkını gider,
# iki eksende aynala, her kanalı bağımsız döşenebilir tut.
kanal=[]
for kaynak,kirp in [('ara-sokak','104:194:16:1376'),
                    ('kopru-eminonu','38:46:738:1678'),
                    ('ara-sokak','112:172:1116:1442'),
                    ('ara-sokak','120:236:202:462')]:
    piksel=ff('-i',f'referans/{kaynak}.jpg','-vf',
              f'crop={kirp},scale=256:256,format=gray,split[a][b];[b]hflip[c];[a][c]hstack,split[d][e];[e]vflip[f];[d][f]vstack',
              '-frames:v','1','-f','rawvideo','-')
    ort=statistics.mean(piksel)
    k=40/max(5,statistics.pstdev(piksel))
    kanal.append(bytes(max(0,min(255,round(128+(v-ort)*k))) for v in piksel))
atlas=bytes(v for p in zip(*kanal) for v in p)
ff('-y','-f','rawvideo','-pixel_format','rgba','-video_size','512x512',
   '-i','-','-frames:v','1',str(Path(__file__).with_suffix('.png')),data=atlas)

# Normal XY, yükseklik ve pürüz. Sarımlı merkezi fark, iki kenarda aynı eğim.
yuzey=bytearray()
for i in range(512**2):
    x,y=i%512,i//512
    def h(a,b):
        j=((y+b)%512)*512+(x+a)%512
        return (kanal[0][j]*3+kanal[1][j]*2)//5
    dx,dy=h(-1,0)-h(1,0),h(0,1)-h(0,-1)
    k=127/(dx*dx+dy*dy+48**2)**.5
    yuzey.extend((round(128+k*dx),round(128+k*dy),h(0,0),
                  min(255,115+abs(dx)+abs(dy)+h(0,0)//3)))
ff('-y','-f','rawvideo','-pixel_format','rgba','-video_size','512x512',
   '-i','-','-frames:v','1',str(Path(__file__).with_name('galata-yuzey.png')),data=yuzey)
