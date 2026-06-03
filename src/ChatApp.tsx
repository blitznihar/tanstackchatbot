import { useMemo, useRef, useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { Bot, CornerDownLeft, Loader2, Plus, UserRound } from 'lucide-react'
import { askAssistant, type ChatMessage } from './lib/chat'

const localModels = [
  { id: 'ai/gpt-oss:latest', label: 'GPT OSS' },
  { id: 'docker.io/ai/ministral3:14B', label: 'Ministral 3 14B' },
  { id: 'docker.io/ai/qwen3-vl:latest', label: 'Qwen3 VL' },
  { id: 'docker.io/ai/gemma4:latest', label: 'Gemma 4' },
]

const welcomeMessage: ChatMessage = {
  id: crypto.randomUUID(),
  role: 'assistant',
  content:
    'Hi. I am your TanStack chatbot starter, connected to your local Docker model runner on port 12434.',
}

export function ChatApp() {
  const [messages, setMessages] = useState<ChatMessage[]>([welcomeMessage])
  const [draft, setDraft] = useState('')
  const [selectedModel, setSelectedModel] = useState(localModels[0].id)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  const completionMessages = useMemo(
    () => messages.map(({ role, content }) => ({ role, content })),
    [messages],
  )

  const chatMutation = useMutation({
    mutationFn: askAssistant,
    onSuccess: (content) => {
      setMessages((current) => [
        ...current,
        { id: crypto.randomUUID(), role: 'assistant', content },
      ])
    },
    onError: (error) => {
      setMessages((current) => [
        ...current,
        {
          id: crypto.randomUUID(),
          role: 'assistant',
          content:
            error instanceof Error
              ? `I hit an error while answering: ${error.message}`
              : 'I hit an error while answering.',
        },
      ])
    },
  })

  const submitMessage = () => {
    const content = draft.trim()

    if (!content || chatMutation.isPending) {
      return
    }

    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content,
    }

    const nextMessages = [...completionMessages, { role: 'user' as const, content }]
    setMessages((current) => [...current, userMessage])
    setDraft('')
    chatMutation.mutate({ messages: nextMessages, model: selectedModel })
  }

  const resetChat = () => {
    setMessages([welcomeMessage])
    setDraft('')
    inputRef.current?.focus()
  }

  return (
    <main className="chat-shell">
      <aside className="sidebar">
        <div>
          <p className="eyebrow">TanStack</p>
          <h1>Chatbot</h1>
        </div>
        <div className="sidebar-actions">
          <label className="model-picker">
            <span>Model</span>
            <select
              value={selectedModel}
              onChange={(event) => setSelectedModel(event.target.value)}
              disabled={chatMutation.isPending}
            >
              {localModels.map((model) => (
                <option key={model.id} value={model.id}>
                  {model.label}
                </option>
              ))}
            </select>
          </label>
          <button className="new-chat" type="button" onClick={resetChat}>
            <Plus size={18} aria-hidden="true" />
            New chat
          </button>
        </div>
      </aside>

      <section className="chat-panel" aria-label="Chat conversation">
        <div className="messages">
          {messages.map((message) => (
            <article className={`message ${message.role}`} key={message.id}>
              <div className="avatar" aria-hidden="true">
                {message.role === 'assistant' ? <Bot size={18} /> : <UserRound size={18} />}
              </div>
              <p>{message.content}</p>
            </article>
          ))}
          {chatMutation.isPending ? (
            <article className="message assistant">
              <div className="avatar" aria-hidden="true">
                <Loader2 className="spin" size={18} />
              </div>
              <p>Thinking...</p>
            </article>
          ) : null}
        </div>

        <form
          className="composer"
          onSubmit={(event) => {
            event.preventDefault()
            submitMessage()
          }}
        >
          <textarea
            ref={inputRef}
            value={draft}
            rows={1}
            placeholder="Message the assistant"
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && !event.shiftKey) {
                event.preventDefault()
                submitMessage()
              }
            }}
          />
          <button type="submit" disabled={!draft.trim() || chatMutation.isPending}>
            <CornerDownLeft size={18} aria-hidden="true" />
            Send
          </button>
        </form>
      </section>
    </main>
  )
}
