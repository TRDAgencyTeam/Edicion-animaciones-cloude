# Una tarjeta u hoja que se apoya: el golpe suave de un libro real (CC0). python asienta.py <libros.wav> <salida.wav>
import sys,subprocess
subprocess.run(["ffmpeg","-v","error","-y","-i",sys.argv[1],"-af","atrim=1.985:2.35,asetpts=PTS-STARTPTS,lowpass=f=5200,afade=t=out:st=0.12:d=0.24,volume=14dB,alimiter=limit=0.7",sys.argv[2]],check=True)
