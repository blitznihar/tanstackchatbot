export type ChatRole = 'user' | 'assistant'

export type ChatMessage = {
  id: string
  role: ChatRole
  content: string
}

type CompletionMessage = Pick<ChatMessage, 'role' | 'content'>

export type ChatCompletionRequest = {
  messages: CompletionMessage[]
  model: string
}

export async function askAssistant({ messages, model }: ChatCompletionRequest) {
  const response = await fetch('/api/chat', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ messages, model }),
  })

  if (!response.ok) {
    const detail = await response.text()
    throw new Error(detail || 'The assistant request failed.')
  }

  const data = (await response.json()) as { content?: string }

  return data.content?.trim() || 'I did not receive a response.'
}
