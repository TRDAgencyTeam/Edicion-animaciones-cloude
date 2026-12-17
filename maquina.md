# La máquina

- Entorno en la nube con proxy HTTPS: el Chrome de Remotion no confiaba en el certificado del proxy y no podía bajar
  Figtree de Google Fonts (ERR_CERT_AUTHORITY_INVALID). Arreglo: `motor/src/letras.ts` carga Figtree desde el paquete
  `@fontsource/figtree` (instalado con npm), sin red.
- Voces gratis, locales y sin créditos (en ~/.venvs/tts, Python 3.13; se pierde si la máquina se renueva):
  `apt-get install -y espeak-ng`; `python3 -m venv ~/.venvs/tts`; `~/.venvs/tts/bin/pip install kokoro-onnx piper-tts soundfile faster-whisper`.
  Kokoro (Apache-2.0): modelos en ~/.cache/kokoro, de github.com/thewh1teagle/kokoro-onnx (releases model-files-v1.0);
  el paquete `kokoro` de PyPI no instala en Python 3.13, por eso kokoro-onnx. Voces en español: ef_dora, em_alex, em_santa.
  Piper: voces en ~/.cache/piper, de huggingface.co/rhasspy/piper-voices (es_MX-claude-high, es_MX-ald-medium, es_AR-daniela-high).
  faster-whisper: pasar el audio decodificado con ffmpeg (su lector de archivos choca con la versión de av).
