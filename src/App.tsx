import { useEffect, useRef, useState } from 'react'
import * as Collapsible from '@radix-ui/react-collapsible'

import { Chat, type ChatMessage } from './components/Chat'
import { Hero } from './components/Hero';

import './styles/global.css'
import { Sidebar } from './components/Sidebar';
import clsx from 'clsx';
import { Header } from './components/Header';
import { createChat, getChat, interactWithChat, listChats } from './lib/api';

export type Chat = {
  id: string;
  name: string;
}

const isLastMsgAPlaceholder = (s: ChatMessage[]) => s.length && s[s.length-1].kind === 'AI' && s[s.length-1].content === '...'
const abortController = new AbortController()

function App() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [chats, setChats] = useState<Chat[]>([]);
  const [inputMessage, setInputMessage] = useState("");
  const [query, setQuery] = useState("");
  const [chatId, setChatId] = useState("");

  const [isLoading, setIsLoading] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [heroVisible, setHeroVisible] = useState(true);
  const [showMessages, setShowMessages] = useState(false);
  const [aborted, setAborted] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);
  
  useEffect(() => {
    listChats()
      .then(chats => setChats(Object.entries(chats).map(([k, v]) => ({id: k, name: v}))))
  }, [])

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    
    if (aborted) return;

    if (messages.length === 0) {
      setHeroVisible(false);
      setTimeout(() => setShowMessages(true), 300);
      setQuery(inputMessage)
    }
    
    setMessages(state => [
      ...state, 
      { id: String(Date.now()), content: inputMessage, kind: 'USER' },
      { id: String(Date.now()+1), content: "...", kind: 'AI' } as ChatMessage
    ])
    setInputMessage("")

    const chat = chatId || (await createChat().then(c => {
      setChats(state => [...state, { id: c.id, name: inputMessage }])
      return c;
    })).id
    setChatId(chat);


    setIsLoading(true);
    interactWithChat(
      chat, 
      { 
        query: messages.length === 0 ? inputMessage : query, 
        specifications: messages.length === 0 ? undefined : inputMessage 
      }, 
      (msg) => {
        if (!msg || !msg.content) return;

        const newMsg = {
          id: msg.id,
          ...(["ASK_HUMAN","RESPONSE"].includes(msg.type) && { content: msg.content as string, kind: 'AI' }),
          ...(msg.type === "SEARCH" && { content: msg.content.query, kind: 'SEARCH', sites: msg.content.sites }),
          ...(msg.type === "END_TIME" && { content: msg.content.toFixed(2), kind: 'END_TIME' }),
          ...(msg.type === "AGENT" && { content: msg.content, kind: 'AGENT' })
        } as ChatMessage

        if (newMsg.content) {
          setMessages(state => [
            ...(isLastMsgAPlaceholder(state) ? state.slice(0, -1): state), 
            newMsg
          ]);
        }
      },
      abortController
    ).finally(() => setIsLoading(false))
  }

  function handleNewChat() {
    setChatId("");
    setMessages([]);
    setInputMessage("");
    setHeroVisible(true);
    setShowMessages(false);
    setAborted(false)
  }

  function handleAbort() {
    abortController.abort();
    setAborted(true)
    setMessages(state => [
      ...(isLastMsgAPlaceholder(state) ? state.slice(0, -1): state), 
      {id: "cancel", "content": "Cancelado", kind: 'AI'}
    ]);
  }

  async function handleSelectChat(chatId: string) {
    
    const chat = await getChat(chatId);
    
    setChatId(chat.id);
    
    const parsedMessages = chat.messages.filter(msg => msg && msg.content).map(msg => {
      return {
        id: msg.id,
        ...(["ASK_HUMAN","RESPONSE"].includes(msg.type) && { content: msg.content as string, kind: 'AI' }),
        ...(msg.type === "SEARCH" && { content: msg.content.query, kind: 'SEARCH', sites: msg.content.sites }),
        ...(msg.type === "END_TIME" && { content: msg.content.toFixed(2), kind: 'END_TIME' }),
        ...(msg.type === "AGENT" && { content: msg.content, kind: 'AGENT' }),
        ...(msg.type === "USER" && { content: msg.content, kind: 'USER' })
      } as ChatMessage
    })
    
    setMessages(parsedMessages)
    setShowMessages(true)
  }

  return (
    <Collapsible.Root onOpenChange={setIsSidebarOpen} className='bg-aishop-900 text-aishop-100'>
      <Header isSidebarOpen={isSidebarOpen}/>
      
      <div className='flex h-screen w-screen'>
        <Sidebar chats={chats} onNewChat={handleNewChat} onSelectChat={handleSelectChat}/>

        <Chat.Root>
          <section className='w-full flex flex-1 flex-col items-center justify-center min-h-0'>
            {!showMessages && (
              <div className={clsx("transition-opacity duration-300 ease-out", { 'opacity-100': heroVisible, 'opacity-0': !heroVisible })}>
                <Hero />
              </div>
            )}
            
            {showMessages && (
              <Chat.MessagesContainer>
                {messages.map((msg, idx) => (
                  <Chat.Message
                    key={msg.id}
                    msg={msg}
                    isLoading={isLoading}
                    isLast={idx === messages.length - 1}
                  />
                ))}
                <div ref={messagesEndRef} />
              </Chat.MessagesContainer>
            )}

            <Chat.Input 
              value={inputMessage}
              loading={isLoading}
              placeholder="O que deseja comprar?"
              onChange={(e) => setInputMessage(e.target.value)}
              onSubmit={handleSubmit}
              disabled={messages.length > 3}
              onAbort={handleAbort}
            />
          </section>

        </Chat.Root>
      </div>
    </Collapsible.Root>
  )
}

export default App
