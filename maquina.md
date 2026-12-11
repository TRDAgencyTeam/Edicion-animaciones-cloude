# La máquina

- **Nube (Claude Code en la web):** el Chrome del render (Remotion) conecta directo, sin proxy, y la salida le presenta
  certificados de «Anthropic Egress Gateway». Las letras de Google fallaban con ERR_CERT_AUTHORITY_INVALID y el render
  se caía. Arreglo: importar en `~/.pki/nssdb` (certutil) los CA de Anthropic que vienen en `/root/.ccr/ca-bundle.crt`.
  Las letras de cada vídeo, mejor en local (`medios/fuentes`).
