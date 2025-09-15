import { useEffect, useState } from "react";
import ReactMarkdown from 'react-markdown';
import * as Collapsible from '@radix-ui/react-collapsible'
import clsx from "clsx";
import { CaretDownIcon, MagnifyingGlassIcon, RobotIcon, TimerIcon } from '@phosphor-icons/react';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw'

export type ChatMessage = UserMessage 
  | AIMessage | SearchMessage | EndTimeMessage | AgentMessage;

type BaseChatMessage = {
  id: string;
  content: string;
}

type UserMessage = BaseChatMessage & { kind: 'USER' }
type EndTimeMessage = BaseChatMessage & { kind: 'END_TIME' }
type AgentMessage = BaseChatMessage & { kind: 'AGENT' }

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
    case "END_TIME":
      return <EndTimeMessage {...(props as ChatMessageProps<EndTimeMessage>)} />;
    case "AGENT":
      return <AgentMessage {...(props as ChatMessageProps<AgentMessage>)} />;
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
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Trigger the animation after component mounts
    const timer = setTimeout(() => {
      setIsVisible(true);
    }, 50);

    return () => clearTimeout(timer);
  }, []);

  return (
    <article className={clsx(
      'w-full max-w-3xl flex justify-start transition-all duration-700 ease-out opacity-0',
      {
        'opacity-100': isVisible
      }
    )}>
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
          <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw]}>
            {msg.content}
          </ReactMarkdown>
        </div>
      </div>
    </article>
  )
}

function SearchMessage({ msg, isLoading }: ChatMessageProps<SearchMessage>) {
  return (
    <article className='w-full max-w-3xl flex justify-center'>
      <div className='p-2'>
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

function EndTimeMessage({ msg }: ChatMessageProps<EndTimeMessage>) {
  return (
    <article className='w-full max-w-3xl flex justify-center'>
      <div className='p-2'>
        <div className='flex items-center gap-2'>
          <TimerIcon />
          <p>
            {msg.content}s
          </p>
        </div>
      </div>
    </article>
  )
}

function AgentMessage({ msg }: ChatMessageProps<AgentMessage>) {
  const TRUNCATE_LENGTH = 100;
  const isTruncated = msg.content.length > TRUNCATE_LENGTH;
  const truncatedText = isTruncated
    ? msg.content.slice(0, TRUNCATE_LENGTH) + '...'
    : msg.content;

  return (
    <article className='w-full max-w-3xl flex justify-start'>
      <div className='w-full p-2 rounded-xl border-1 border-aishop-700'>
        <Collapsible.Root defaultOpen={!isTruncated}>
          <Collapsible.Trigger className={clsx('w-full text-sm text-aishop-300 flex items-center justify-between p-1 pl-2 rounded hover:bg-aishop-600 hover:text-aishop-100 transition-colors duration-200')}>
            <RobotIcon className="mr-2 text-xl" />
            {truncatedText}
            {isTruncated && <CaretDownIcon className="ml-2 h-3 w-3" />}
          </Collapsible.Trigger>
          {isTruncated && (
            <Collapsible.Content className='p-2 my-1'>
              <div className="prose prose-invert prose-headings:mt-0 w-full max-w-none">
                <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw]}>{msg.content}</ReactMarkdown>
              </div>
            </Collapsible.Content>
          )}
        </Collapsible.Root>
      </div>
    </article>
  );
}