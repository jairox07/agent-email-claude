# agent-email-claude

Agente que revisa los correos sin leer de tu inbox de Gmail y crea borradores de respuesta con Claude, listos para revisar y enviar.

Parte de [jairoromo.ai](https://jairoromo.ai) — Bóveda IA.

## Qué hace

1. Se conecta a Gmail vía OAuth2
2. Lee los últimos correos sin leer del inbox
3. Le pasa cada correo a Claude con un prompt de redacción de respuesta
4. Crea un **borrador** (no envía nada automáticamente) en el hilo correspondiente

## Instalación

```bash
npm install
cp .env.example .env
```

Completa `.env` con:
- `ANTHROPIC_API_KEY` — desde [console.anthropic.com](https://console.anthropic.com)
- Credenciales de Gmail OAuth2 (`GMAIL_CLIENT_ID`, `GMAIL_CLIENT_SECRET`, `GMAIL_REFRESH_TOKEN`) — crea un proyecto en [Google Cloud Console](https://console.cloud.google.com), habilita la Gmail API y genera un refresh token con scope `https://www.googleapis.com/auth/gmail.modify`

## Uso

```bash
npm start
```

Revisa tu carpeta de Borradores en Gmail — ahí aparecerán las respuestas generadas.

## Estructura

```
src/
  gmail.js   — cliente Gmail (leer correos, crear borradores)
  index.js   — loop principal: lee correos → Claude redacta → crea borrador
```

## Personalización

Edita `SYSTEM_PROMPT` en `src/index.js` para ajustar tono, idioma o reglas de redacción según tu marca.
