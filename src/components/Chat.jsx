import { useEffect, useRef, useState } from 'react'
import Markdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { CareHeading } from './tracking/CareView'
import WorkspaceIcon from './WorkspaceIcon'
import { useChat } from '../hooks/useChat'
import { useLanguage } from '../hooks/useLanguage'
import { recordText } from '../lib/recordLanguage'

export default function Chat({ pet }) {
  const [input, setInput] = useState('')
  const messagesRef = useRef(null)
  const followMessages = useRef(true)
  const { language } = useLanguage()
  const t = (key, parameters) => recordText(language, key, parameters)
  const { messages, loading, error, sendMessage, clearChat } = useChat()

  useEffect(() => {
    const container = messagesRef.current
    if (container && followMessages.current) container.scrollTop = container.scrollHeight
  }, [messages, loading])

  function submit(event) {
    event.preventDefault()
    if (!input.trim() || loading) return
    followMessages.current = true
    sendMessage(input, pet.id)
    setInput('')
  }

  return (
    <section className="v2-care">
      <CareHeading icon="spark" title={t('chatTitle')} description={t('chatDescription')}>
        {messages.length > 0 && <button type="button" className="v2-action text-sm" onClick={clearChat} disabled={loading}>{t('clearChat')}</button>}
      </CareHeading>
      <p className="flex flex-wrap items-center gap-x-2 rounded-xl bg-v2-honey px-3 py-2 text-sm text-v2-ink">
        <WorkspaceIcon name="pets" className="size-4 shrink-0 text-v2-accent" />
        <bdi className="font-semibold wrap-anywhere">{pet.name}</bdi>
        <span className="text-v2-muted">{t(pet.species)}</span>
      </p>
      <div className="min-w-0 rounded-2xl border border-v2-line bg-v2-surface">
        <div ref={messagesRef} role="log" aria-label={t('AI Chat')} aria-relevant="additions"
          tabIndex={messages.length ? 0 : undefined}
          onScroll={event => {
            const { scrollHeight, scrollTop, clientHeight } = event.currentTarget
            followMessages.current = scrollHeight - scrollTop - clientHeight < 40
          }}
          className="flex max-h-[48dvh] min-h-24 flex-col gap-4 overflow-auto px-3 py-4 sm:max-h-[52dvh] sm:px-5 sm:py-5">
        {messages.length === 0 ? (
          <div className="grid min-w-0 justify-items-center gap-3 py-2 text-center sm:py-5">
            <span className="grid size-12 place-items-center rounded-xl bg-v2-lavender text-v2-lavender-ink"><WorkspaceIcon name="spark" /></span>
            <h3 className="v2-heading wrap-anywhere">{t('chatEmpty', { name: pet.name })}</h3>
            <div className="grid w-full max-w-2xl gap-2 sm:grid-cols-2">
              {['chatRecords', 'chatUncertain'].map(key => (
                <button type="button" key={key} className="v2-action justify-start text-start text-sm wrap-anywhere"
                  onClick={() => {
                    followMessages.current = true
                    sendMessage(t(key, { name: pet.name }), pet.id)
                  }} disabled={loading}>
                  <WorkspaceIcon name="records" className="size-4 shrink-0 text-v2-accent" />{t(key, { name: pet.name })}
                </button>
              ))}
            </div>
          </div>
        ) : messages.map((message, index) => (
          <div key={index} className={`min-w-0 text-[15px] leading-[1.75] wrap-anywhere max-md:text-[14px] ${message.role === 'assistant' ? 'v2-assistant-message' : ''} ${message.role === 'user'
            ? 'self-end max-w-[min(90%,70ch)] rounded-2xl bg-v2-selected px-4 py-3 text-v2-selected-ink whitespace-pre-wrap'
            : 'self-start w-full max-w-[70ch] rounded-2xl bg-v2-canvas px-4 py-3 text-v2-ink'}`} dir="auto">
            {message.role === 'user' ? <p>{message.content}</p> : (
              <div className="[&>:first-child]:mt-0 [&_:is(p,ul,ol,blockquote,pre,table)]:my-3 [&_:is(h1,h2,h3,h4,h5,h6)]:mt-5
              [&_:is(h1,h2,h3,h4,h5,h6)]:mb-2 [&_:is(h1,h2,h3,h4,h5,h6)]:text-[17px] [&_:is(h1,h2,h3,h4,h5,h6)]:font-[650]
              [&_:is(ul,ol)]:ps-6 [&_ul]:list-disc [&_ol]:list-decimal [&_li+li]:mt-1.5 [&_a]:text-v2-accent [&_a]:underline
              [&_blockquote]:ps-4 [&_blockquote]:border-s-[3px] [&_blockquote]:border-v2-line [&_blockquote]:text-v2-muted
              [&_pre]:overflow-auto [&_pre]:p-3.5 [&_pre]:rounded-[10px] [&_pre]:bg-v2-canvas [&_pre]:text-[13px]
              [&_:not(pre)>code]:py-0.5 [&_:not(pre)>code]:px-1 [&_:not(pre)>code]:rounded-sm [&_:not(pre)>code]:bg-v2-canvas
              [&_:not(pre)>code]:text-[0.9em] [&_table]:w-full [&_table]:border-collapse [&_table]:text-[13px]
              [&_:is(th,td)]:min-w-27.5 [&_:is(th,td)]:p-2.5 [&_:is(th,td)]:text-start [&_:is(th,td)]:align-top
              [&_:is(th,td)]:border [&_:is(th,td)]:border-v2-line [&_th]:bg-v2-canvas">
                <Markdown remarkPlugins={[remarkGfm]} skipHtml disallowedElements={['img']} components={{
                  table: ({ children }) => (
                    <div className="max-w-full overflow-x-auto [scrollbar-width:thin]" role="region" tabIndex={0} aria-label={t('tableContent')}>
                      <table>{children}</table>
                    </div>
                  ),
                }}>{message.content}</Markdown>
              </div>
            )}
          </div>
        ))}
        </div>
        {loading && <p role="status" className="border-t border-v2-line px-4 py-2 text-sm text-v2-muted">{t('thinking')}</p>}
        {error && <p role="alert" className="v2-feedback m-3">{error}</p>}
        <form onSubmit={submit} aria-busy={loading} className="grid gap-2 border-t border-v2-line p-3 sm:p-4">
          <label htmlFor="chat-input" className="text-sm font-semibold">{t('chatInput')}</label>
          <div className="flex flex-wrap items-start gap-2">
            <input id="chat-input" className="v2-field min-w-[min(10rem,100%)] flex-1" value={input}
              onChange={event => setInput(event.target.value)} placeholder={t('chatPrompt', { name: pet.name })}
              disabled={loading} autoComplete="off" />
            <button type="submit" disabled={loading || !input.trim()} className="v2-primary text-sm">
              <WorkspaceIcon name="arrow" className="size-4 shrink-0 rtl:rotate-180" />{t('send')}
            </button>
          </div>
        </form>
      </div>
      <p className="rounded-xl bg-v2-lavender px-3 py-2 text-sm text-v2-lavender-ink">{t('chatVetBoundary')}</p>
    </section>
  )
}
