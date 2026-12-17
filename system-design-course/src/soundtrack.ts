/** A quiet, original, deterministic bed. One source spans the entire film. */
export const AMBIENT_SOURCE = 'aevalsrc=0.006*sin(2*PI*110*t)+0.004*sin(2*PI*164.81378*t)*(0.65+0.35*sin(2*PI*0.027*t))+0.003*sin(2*PI*220*t)+0.002*sin(2*PI*329.62756*t)*(0.65+0.35*sin(2*PI*0.019*t)):s=24000';
export const AMBIENT_MIX = '[1:a]loudnorm=I=-16:TP=-3.5:LRA=11[voice];[voice][4:a]amix=inputs=2:duration=first,volume=2,alimiter=limit=0.95[a]';
