# letra, archivo, inicio del tema
S=/tmp/claude-0/s/511176024709/scratchpad; P=/home/user/Edicion-animaciones-cloude/proyectos/waldorf-astoria
L=$(ffmpeg -hide_banner -ss $3 -t 39.4 -i "$S/mus/t/$2.mp3" -af ebur128 -f null - 2>&1 | grep "I:" | tail -1 | grep -oE "\-[0-9.]+")
G=$(python3 -c "print(-33.5-($L))")
ffmpeg -v error -y -i "$S/entrega/JohnRoa_Waldorf Astoria_29122026_RRSS_v4.mp4" -i $S/df/a26/voz.wav -i $P/medios/efectos.wav -ss $3 -t 39.4 -i "$S/mus/t/$2.mp3" -filter_complex "[1:a]atrim=start=0.025,asetpts=PTS-STARTPTS,aresample=48000,pan=stereo|c0=c0|c1=c0,apad=whole_dur=39.4,asplit[a][k];[2:a]aresample=48000,aformat=channel_layouts=stereo[b];[3:a]aresample=48000,aformat=channel_layouts=stereo,volume=${G}dB,volume=4dB,equalizer=f=2200:t=q:w=1:g=-3,afade=t=in:d=0.25,afade=t=out:st=37.6:d=1.7[c];[c][k]sidechaincompress=threshold=0.03:ratio=2.5:attack=30:release=450[d];[a][b][d]amix=inputs=3:normalize=0:duration=first,atrim=0:39.3333[o]" -map 0:v -map "[o]" -c:v copy -c:a pcm_s16le $S/crudo$1.mov
O="$S/entrega/JohnRoa_Waldorf Astoria_29122026_RRSS_v5_musica $1.mp4"
echo "$1 $2 tema $L LUFS · $(node $S/audio.mjs $S/crudo$1.mov "$O")"
ffmpeg -v error -y -i "$O" -ac 1 -ar 16000 $S/fin$1.wav
