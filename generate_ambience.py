"""Loopable highland pasture with distant machinery.
Rebuild with Python, NumPy, SciPy and FFmpeg. No recorded sound sources.
"""
from pathlib import Path
import subprocess as sp
import numpy as np
from scipy import signal

here = Path(__file__).resolve().parent
rate = 44100
duration = 48
ns = duration*rate
rng = np.random.default_rng(148)
tau = 2*np.pi
air = np.zeros((ns,2))
world = np.zeros_like(air)
window = lambda length: np.arange(round(rate*length))/rate
def filt(t,lo,hi,cyclic=False):
    # Filter preroll for a smooth circular boundary on all continuous layers.
    n = len(t)
    a = rng.normal(size=n)
    if cyclic: a = np.concatenate((a[-rate:],a))
    b = signal.sosfilt(signal.butter(3, [lo,hi], 'bandpass', fs=rate, output='sos'),a)[-n:]
    return b/b.std()
def decay(t, attack, release):
    return (1-np.exp(-t/attack))*np.exp(-t/release)*np.minimum(1,(t[-1]-t)*110)
def add(dst,start,x,pan):
    pos=round(rate*start)
    dst[pos:pos+len(x)] += x[:,None]*np.sqrt([1-pan,1+pan])
def drift(t,speed):
    n=round(duration*speed)
    x=rng.uniform(-1,1,n)
    return np.interp(t,np.arange(n+1)*duration/n,np.r_[x,x[0]])

# Broadening in the wind is due to independent gusts at three distances.
t=window(duration)
gust=.83+.209*drift(t,.32)+.127*np.sin(5*tau*t/duration+2.21)
add(air,0,.39*filt(t,58,147,True)*gust,0)
for pan in (-.86,.86):
    breeze=.68*filt(t,136,474,True)+.35*filt(t,490,1130,True)
    breeze*=gust*(.95+.19*drift(t,.66)+.08*drift(t,4))
    leaves=.172*filt(t,1200,5480,True)+.074*filt(t,3810,7490,True)
    leaves*=gust*(.86+.31*drift(t,.75)+.18*drift(t,8.8)+.09*drift(t,35))
    add(air,0,breeze+leaves,pan)
    for k in range(33):
        u=window(rng.uniform(.17,.73))
        shiver=filt(u,1786,rng.uniform(3970,7830))*np.sin(np.pi*u/u[-1])**2
        add(world,rng.uniform(.3,46.8),rng.uniform(.048,.139)*shiver,pan)

# Small duets in four loose groups. Each call bends independently.
for cue,pan,f0,count in [(1.43,-.57,2220,3),(6.47,.59,2850,2),(13.8,-.26,1810,4),
                         (24.4,.66,2145,3),(32.3,-.58,2655,2),(34.2,.54,1820,3),(43.32,.07,2020,3)]:
    u=cue
    for j in range(count):
        t=window(rng.uniform(.13,.29))
        p=t/t[-1]
        f=f0+rng.uniform(-95,95)+rng.uniform(230,662)*np.sin((p-.09)*rng.uniform(3,5.3))
        f+=54*np.sin(22*tau*t+.51*j)+161*p*(-1)**j
        ph=tau*np.cumsum(f)/rate
        y=(np.sin(ph)+.078*np.sin(ph*2)+.041*filt(t,1970,4180))*np.sin(np.pi*p)**1.63
        level=rng.uniform(.35,.745)*(1-.08*j)
        add(world,u,y*level,pan)
        add(world,u+.073,y*level*.19,-.55*pan)
        u+=t[-1]+rng.uniform(.031,.14)

# Steam through a distant pressure valve, occasional paired gear clicks.
for cue,pan in [(4.37,.36),(18.29,-.46),(29.6,.09),(40.48,.45)]:
    t=window(2.43)
    gate=decay(t,.117,.508)*(.95+.076*np.sin(67*t))
    steam=(.62*filt(t,215,577)+.43*filt(t,850,1910)+.273*filt(t,1820,6040))*gate
    add(world,cue,steam,pan)
    for i in range(6):
        t=window(.661)
        speed=rng.uniform(.91,1.09)
        ring=sum(a*np.sin(tau*f*speed*t)*decay(t,.004,d) for f,a,d in
                 [(125,.77,.104),(234,.39,.08),(565,.21,.118),(731,.13,.087),(1296,.08,.07)])
        click=.76*filt(t,261,1558)*decay(t,.002,.022)
        add(world,cue-.443+.248*i+.043*(i%2),(ring+click)*(.78 if i<2 else .413),pan*.84)

# Hearth on a terrace: timber shifting softly, a handful of embers.
for cue,pan in [(8.31,-.42),(21.2,.3),(36.69,-.23)]:
    t=window(2.58)
    add(world,cue,.47*filt(t,74,226)*np.sin(np.pi*t/t[-1])**2,pan)
    for i in range(21):
        t=window(.13)
        crack=filt(t,385,4030)*decay(t,.002,.012)
        add(world,cue+rng.uniform(.22,2.1),rng.uniform(.08,.23)*crack,pan)
    t=window(.87)
    ph=tau*np.cumsum(162+56*np.sin(5.1*t)+9*np.sin(tau*37*t))/rate
    y=(np.sin(ph)+.29*np.sin(2.03*ph)+.11*np.sin(ph*3.07))*.43*decay(t,.071,.193)
    add(world,cue+.811,y,pan)

# Early reflections from the far side of the pasture. The late tail wraps.
for i in [0,1]:
    u=window(.95)
    ir=filt(u,240,2810)*decay(u,.045,.193)
    ir*=.315/np.linalg.norm(ir)
    tail=signal.fftconvolve(world[:,i],ir)
    air[:,i]+=tail[:ns]+world[:,i]
    air[:len(tail)-ns,i]+=tail[ns:]

air*=.0180/np.sqrt(np.mean(air**2))
assert np.max(np.abs(air)) < .226
target=here/'assets'/'ambience.mp3'
sp.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-f','f32le','-ac','2','-ar',str(rate),
        '-i','pipe:0','-vn','-map_metadata','-1','-c:a','libmp3lame','-compression_level','0',
        '-b:a','128k','-id3v2_version','0','-write_xing','1',str(target)],
       input=air.astype('<f4').tobytes(),check=True)
print(target)
