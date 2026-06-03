import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { loadEnv, type Plugin } from 'vite'

type ChatRequest = {
  messages?: Array<{ role: 'user' | 'assistant'; content: string }>
  model?: string
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  return {
    plugins: [react(), chatApiPlugin(env.LOCAL_LLM_BASE_URL, env.LOCAL_LLM_MODEL)],
  }
})

function chatApiPlugin(
  baseUrl = 'http://localhost:12434/engines/v1',
  model = 'ai/gpt-oss:latest',
): Plugin {
  return {
    name: 'local-chat-api',
    configureServer(server) {
      server.middlewares.use('/api/chat', async (request, response) => {
        if (request.method !== 'POST') {
          response.statusCode = 405
          response.end('Method not allowed')
          return
        }

        let messages: NonNullable<ChatRequest['messages']> = []

        try {
          const body = JSON.parse(await readBody(request)) as ChatRequest
          messages = body.messages ?? []
          const selectedModel = body.model || model

          const assistantResponse = await fetch(`${baseUrl}/chat/completions`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              model: selectedModel,
              messages: [
                {
                  role: 'system',
                  content:
                    'You are a concise, practical coding assistant helping with TanStack and React projects.',
                },
                ...messages,
              ],
              temperature: 0.7,
            }),
          })

          if (!assistantResponse.ok) {
            response.statusCode = assistantResponse.status
            response.end(await assistantResponse.text())
            return
          }

          const data = (await assistantResponse.json()) as {
            choices?: Array<{ message?: { content?: string } }>
          }

          response.setHeader('Content-Type', 'application/json')
          response.end(
            JSON.stringify({
              content: data.choices?.[0]?.message?.content?.trim() || 'I did not receive a response.',
            }),
          )
        } catch {
          response.setHeader('Content-Type', 'application/json')
          response.end(JSON.stringify({ content: mockAssistant(messages) }))
        }
      })
    },
  }
}

function readBody(request: NodeJS.ReadableStream) {
  return new Promise<string>((resolve, reject) => {
    let body = ''

    request.on('data', (chunk) => {
      body += chunk
    })

    request.on('end', () => resolve(body))
    request.on('error', reject)
  })
}

function mockAssistant(messages: NonNullable<ChatRequest['messages']>) {
  const latest = messages.at(-1)?.content.trim()

  if (!latest) {
    return 'Ask me about TanStack Router, Query, React patterns, or how to connect this UI to an LLM.'
  }

  return [
    'I could not reach your local Docker model runner, so I am using mock mode.',
    `You said: "${latest}"`,
    'Make sure Docker is running and the model API is available at LOCAL_LLM_BASE_URL.',
  ].join('\n\n')
}
