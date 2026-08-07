import type { Plugin } from 'vite'
import { readFileSync, writeFileSync } from 'fs'
import { resolve } from 'path'

interface Contact {
  id: number
  name: string
  email: string
  phone: string
}

function readDb(): { contacts: Contact[] } {
  const raw = readFileSync(resolve(process.cwd(), 'db.json'), 'utf-8')
  return JSON.parse(raw)
}

function writeDb(data: { contacts: Contact[] }) {
  writeFileSync(resolve(process.cwd(), 'db.json'), JSON.stringify(data, null, 2))
}

export function jsonServerPlugin(): Plugin {
  return {
    name: 'json-server-mock',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = req.url || ''
        if (!url.startsWith('/api/contacts')) return next()

        const db = readDb()
        const contacts = db.contacts
        const idMatch = url.match(/^\/api\/contacts\/(\d+)$/)
        const id = idMatch ? Number(idMatch[1]) : null

        let body: any = undefined
        if (req.method !== 'GET' && req.method !== 'DELETE') {
          const chunks: Buffer[] = []
          for await (const chunk of req) chunks.push(chunk as Buffer)
          body = JSON.parse(Buffer.concat(chunks).toString())
        }

        if (req.method === 'GET' && url === '/api/contacts') {
          res.writeHead(200, { 'Content-Type': 'application/json' })
          res.end(JSON.stringify(contacts))
          return
        }

        if (req.method === 'POST' && url === '/api/contacts') {
          const newId = contacts.length ? Math.max(...contacts.map((c) => c.id)) + 1 : 1
          const newContact = { id: newId, ...body }
          contacts.push(newContact)
          writeDb(db)
          res.writeHead(201, { 'Content-Type': 'application/json' })
          res.end(JSON.stringify(newContact))
          return
        }

        if (req.method === 'PATCH' && id !== null) {
          const idx = contacts.findIndex((c) => c.id === id)
          if (idx === -1) {
            res.writeHead(404, { 'Content-Type': 'application/json' })
            res.end(JSON.stringify({ error: 'Contact not found' }))
            return
          }
          contacts[idx] = { ...contacts[idx], ...body, id }
          writeDb(db)
          res.writeHead(200, { 'Content-Type': 'application/json' })
          res.end(JSON.stringify(contacts[idx]))
          return
        }

        if (req.method === 'DELETE' && id !== null) {
          const idx = contacts.findIndex((c) => c.id === id)
          if (idx === -1) {
            res.writeHead(404, { 'Content-Type': 'application/json' })
            res.end(JSON.stringify({ error: 'Contact not found' }))
            return
          }
          contacts.splice(idx, 1)
          writeDb(db)
          res.writeHead(200, { 'Content-Type': 'application/json' })
          res.end(JSON.stringify({}))
          return
        }

        next()
      })
    },
  }
}
