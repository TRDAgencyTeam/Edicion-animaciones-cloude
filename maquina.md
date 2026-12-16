# La máquina

- Nube (contenedor de Claude Code): el navegador del render de Remotion se lanza con `--proxy-server=direct://`, así que
  no pasa por el proxy del contenedor y las letras de Google Fonts fallan con ERR_CERT_AUTHORITY_INVALID. Arreglo:
  `motor/src/letras.ts` ya no tumba el render si Figtree no baja; las letras de cada vídeo van en local, en `medios/`.
- Sin créditos de ElevenLabs para voz a texto: la transcripción de las entrevistas se hizo en local con faster-whisper
  (`pip install faster-whisper`, modelo medium).
