#!/bin/bash
# Escribe medios/efectos.wav: «Oh, Christmas Tree» desde 22,7 s, para que su final caiga con el del vídeo.
# Baja con la voz (0,19) y sube en el cierre (1,06): 3 dB menos que en la opción 3, a petición del creador.
cd "$(dirname "$0")"
ffmpeg -v error -y -ss 22.7 -t 18.1 -i medios/sonidos/oh-christmas-tree.mp3 -af "aresample=48000,volume='if(lt(t,15.1),0.19,if(lt(t,15.4),0.19+(t-15.1)*2.9,1.06))':eval=frame,afade=t=in:d=0.08,afade=t=out:st=17.8:d=0.3,alimiter=limit=0.85:level=0,apad,atrim=0:18.1" -ac 2 -c:a pcm_s16le medios/efectos.wav
