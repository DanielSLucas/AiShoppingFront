import ReactMarkdown from 'react-markdown';
import * as Collapsible from '@radix-ui/react-collapsible'
import clsx from "clsx";
import { CaretDownIcon, MagnifyingGlassIcon } from '@phosphor-icons/react';

export type ChatMessage = UserMessage | AIMessage | SearchMessage;

type BaseChatMessage = {
  id: string;
  content: string;
}

type UserMessage = BaseChatMessage & { kind: 'USER' }

type AIMessage = BaseChatMessage & {
  kind: 'AI';
  thinking?: string;
}

type SearchMessage = BaseChatMessage & {
  kind: 'SEARCH';
  sites: string[]
}

interface ChatMessageProps<T> {
  msg: T;
  isLoading?: boolean;
  isLast?: boolean
}

export function ChatMessageComponent(props: ChatMessageProps<ChatMessage>) {
  switch (props.msg.kind) {
    case "AI":
      return <AIMessage {...(props as ChatMessageProps<AIMessage>)} />;
    case "USER":
      return <UserMessage {...(props as ChatMessageProps<UserMessage>)} />;
    case "SEARCH":
      return <SearchMessage {...(props as ChatMessageProps<SearchMessage>)} />;
    default:
      return null;
  }
}

function UserMessage({ msg, isLast }: ChatMessageProps<UserMessage>) {
  return (
    <article className={clsx("w-full max-w-3xl flex justify-end", { "mb-4": isLast })}>
      <div className='bg-aishop-700 p-2 rounded-xl'>
        <p>{msg.content}</p>
      </div>
    </article>
  )
}

function AIMessage({ msg, isLoading, isLast }: ChatMessageProps<AIMessage>) {
  return (
    <article className='w-full max-w-3xl flex justify-start'>
      <div className='p-2 rounded-xl border-1 border-aishop-700'>
        {(isLoading && isLast && !msg.thinking) && <span className="text-xs text-aishop-300">Carregando...</span>}
          
        {msg.thinking && (
          <Collapsible.Root defaultOpen>
            <Collapsible.Trigger className={clsx('text-xs text-aishop-300 flex items-center p-1 pl-2 rounded hover:bg-aishop-600 hover:text-aishop-100 transition-colors duration-200', { "animate-pulse": isLoading })}>
              Pensamentos
              <CaretDownIcon className="ml-2 h-3 w-3"/>
            </Collapsible.Trigger>
            <Collapsible.Content className='bg-aishop-800 p-2 rounded-xl my-1'>
              <p>{msg.thinking}</p>
            </Collapsible.Content>
          </Collapsible.Root>
        )}

        <div className="prose prose-invert prose-headings:mt-0 w-full max-w-none">
          <ReactMarkdown>{msg.content}</ReactMarkdown>
        </div>
      </div>
    </article>
  )
}

function SearchMessage({ msg, isLoading, isLast }: ChatMessageProps<SearchMessage>) {
  return (
    <article className='w-full max-w-3xl flex justify-center'>
      <div className='p-2'>
        {(isLoading && isLast && !msg.sites.length) && <span className="text-xs text-aishop-300">Buscando...</span>}
          
        {!msg.sites.length && (
          <Collapsible.Root>
            <Collapsible.Trigger className={clsx('text-xs text-aishop-300 flex items-center p-1 pl-2 rounded hover:bg-aishop-600 hover:text-aishop-100 transition-colors duration-200', { "animate-pulse": isLoading })}>
              Buscando...
              <CaretDownIcon className="ml-2 h-3 w-3"/>
            </Collapsible.Trigger>
            <Collapsible.Content className='bg-aishop-800 p-2 rounded-xl my-1 overflow-auto'>
              <ul>{msg.sites.map(s => <li key={s}>{s}</li>)}</ul>
            </Collapsible.Content>
          </Collapsible.Root>
        )}

        <div className={clsx('flex items-center gap-2', { "animate-pulse": isLoading  })}>
          <MagnifyingGlassIcon />
          <p>
            Buscando por: '{msg.content}'
          </p>
        </div>
      </div>
    </article>
  )
}