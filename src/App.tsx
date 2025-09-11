import { useEffect, useRef, useState } from 'react'
import * as Collapsible from '@radix-ui/react-collapsible'

import { Chat, type ChatMessage } from './components/Chat'
import { Hero } from './components/Hero';

import './styles/global.css'
import { Sidebar } from './components/Sidebar';
import clsx from 'clsx';
import { Header } from './components/Header';
import { createChat, interactWithChat } from './lib/api';

export type Chat = {
  id: string;
  name: string;
}

function App() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [chats, setChats] = useState<Chat[]>([
    {id: "1", name: "Teclado"},
    {id: "2", name: "Mouse"}
  ]);
  const [inputMessage, setInputMessage] = useState("");
  const [query, setQuery] = useState("");
  
  const [isLoading, setIsLoading] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [heroVisible, setHeroVisible] = useState(true);
  const [showMessages, setShowMessages] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    
    if (messages.length === 0) {
      setHeroVisible(false);
      setTimeout(() => setShowMessages(true), 300);
      setQuery(inputMessage)
    }
    
    setMessages(state => [...state, { id: String(Date.now()), content: inputMessage, kind: 'USER' }])
    setInputMessage("")

    // const chatId = messages.length === 0 ? (await createChat()).id : ""

    setIsLoading(true)
    interactWithChat(
      "mock", 
      { 
        query: messages.length === 0 ? inputMessage : query, 
        specifications: messages.length === 0 ? undefined : inputMessage 
      }, 
      (msg) => {
        console.log({ msg, length: messages.length })
        if (!msg || !msg.content) return;

        if (["ASK_HUMAN","RESPONSE"].includes(msg.type)) {
          setMessages(state => [
            ...state, 
            { id: String(Date.now()), content: msg.content as string, kind: 'AI' }]
          )
          
        } else
        if (msg.type === "SEARCH") {
          setMessages(state => [
            ...state, 
            { id: String(Date.now()), content: msg.content.query, kind: 'SEARCH', sites: msg.content.sites }]
          )
        } else
        if (msg.type === "END_TIME") {
          setMessages(state => [
            ...state, 
            { id: String(Date.now()), content: msg.content, kind: 'END_TIME'}]
          )
        } else
        if (msg.type === "AGENT") {
          setMessages(state => [
            ...state, 
            { id: String(Date.now()), content: msg.content, kind: 'AGENT'}]
          )
        }
        
      }
    ).finally(() => setIsLoading(false))
  }


  return (
    <Collapsible.Root onOpenChange={setIsSidebarOpen} className='bg-aishop-900 text-aishop-100'>
      <Header isSidebarOpen={isSidebarOpen}/>
      
      <div className='flex h-screen w-screen'>
        <Sidebar chats={chats}/>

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
            />
          </section>

        </Chat.Root>
      </div>
    </Collapsible.Root>
  )
}

export default App
