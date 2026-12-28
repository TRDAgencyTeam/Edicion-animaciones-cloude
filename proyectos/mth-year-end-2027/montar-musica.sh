#!/bin/bash
# Escribe medios/efectos.wav. Segunda mitad de la estrofa (7,97-14,00 s) y, a compás, la estrofa entera desde 1,90 s:
# el 7 del cierre (16,2 s) cae en un golpe y la nota final (13,06 s de la canción) suena en 17,2 s. No usar el final
# original de la canción: se frena y casi calla justo en el cierre. Baja con la voz y sube cuando ella acaba.
cd "$(dirname "$0")"
M=medios/sonidos/musica-navidad.mp3
ffmpeg -v error -y -i $M -i $M -filter_complex "[0:a]aresample=48000,atrim=7.97:14.06,asetpts=PTS-STARTPTS[a];[1:a]aresample=48000,atrim=1.90:14.05,asetpts=PTS-STARTPTS[b];[a][b]acrossfade=d=0.06:c1=qsin:c2=qsin,volume='if(lt(t,15.1),0.30,if(lt(t,15.4),0.30+(t-15.1)*3.6,1.38))':eval=frame,afade=t=in:d=0.08,afade=t=out:st=17.75:d=0.35,apad,atrim=0:18.1" -ac 2 -c:a pcm_s16le medios/efectos.wav
