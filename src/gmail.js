import { google } from 'googleapis'

export function getGmailClient() {
  const auth = new google.auth.OAuth2(
    process.env.GMAIL_CLIENT_ID,
    process.env.GMAIL_CLIENT_SECRET,
    process.env.GMAIL_REDIRECT_URI
  )
  auth.setCredentials({ refresh_token: process.env.GMAIL_REFRESH_TOKEN })
  return google.gmail({ version: 'v1', auth })
}

function decodeBody(payload) {
  if (payload.body?.data) {
    return Buffer.from(payload.body.data, 'base64').toString('utf-8')
  }
  const part = payload.parts?.find((p) => p.mimeType === 'text/plain')
  if (part?.body?.data) {
    return Buffer.from(part.body.data, 'base64').toString('utf-8')
  }
  return ''
}

export async function listUnreadThreads(gmail, maxResults = 10) {
  const res = await gmail.users.messages.list({
    userId: 'me',
    q: 'is:unread in:inbox',
    maxResults,
  })
  return res.data.messages || []
}

export async function getMessage(gmail, id) {
  const res = await gmail.users.messages.get({ userId: 'me', id, format: 'full' })
  const headers = res.data.payload.headers
  const subject = headers.find((h) => h.name === 'Subject')?.value || '(sin asunto)'
  const from = headers.find((h) => h.name === 'From')?.value || ''
  const body = decodeBody(res.data.payload)
  return { id, threadId: res.data.threadId, subject, from, body }
}

export async function createDraftReply(gmail, { threadId, to, subject, body }) {
  const raw = Buffer.from(
    `To: ${to}\r\nSubject: Re: ${subject}\r\nContent-Type: text/plain; charset=utf-8\r\n\r\n${body}`
  ).toString('base64url')

  return gmail.users.drafts.create({
    userId: 'me',
    requestBody: { message: { raw, threadId } },
  })
}
