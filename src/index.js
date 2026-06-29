import 'dotenv/config'
import Anthropic from '@anthropic-ai/sdk'
import { getGmailClient, listUnreadThreads, getMessage, createDraftReply } from './gmail.js'

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

const SYSTEM_PROMPT = `Eres un asistente que redacta borradores de respuesta a correos en nombre del usuario.
Tono: profesional, claro, breve. Responde en el mismo idioma del correo original.
No inventes información que no esté en el correo. Si falta contexto para responder, indica
en el borrador qué dato necesitas confirmar antes de enviar.`

async function draftReplyFor(email) {
  const message = await anthropic.messages.create({
    model: 'claude-sonnet-4-5',
    max_tokens: 500,
    system: SYSTEM_PROMPT,
    messages: [
      {
        role: 'user',
        content: `Correo recibido de: ${email.from}\nAsunto: ${email.subject}\n\n${email.body}\n\nRedacta un borrador de respuesta.`,
      },
    ],
  })
  return message.content[0].text
}

async function main() {
  const gmail = getGmailClient()
  const threads = await listUnreadThreads(gmail, 10)

  if (threads.length === 0) {
    console.log('No hay correos sin leer.')
    return
  }

  console.log(`Procesando ${threads.length} correo(s) sin leer...\n`)

  for (const { id } of threads) {
    const email = await getMessage(gmail, id)
    console.log(`→ ${email.subject} (de ${email.from})`)

    const draft = await draftReplyFor(email)
    await createDraftReply(gmail, {
      threadId: email.threadId,
      to: email.from,
      subject: email.subject,
      body: draft,
    })

    console.log('  Borrador creado en Gmail.\n')
  }
}

main().catch((err) => {
  console.error('Error:', err.message)
  process.exit(1)
})
