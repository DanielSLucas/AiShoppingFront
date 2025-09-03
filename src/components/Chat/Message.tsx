import ReactMarkdown from 'react-markdown';
import * as Collapsible from '@radix-ui/react-collapsible'
import clsx from "clsx";
import { CaretDownIcon } from '@phosphor-icons/react';

export type ChatMessage = {
  id: string;
  kind: 'AI' | 'USER' | 'SEARCH';
  content: string;
  thinking?: string;
}

interface Props {
  msg: ChatMessage;
  isLoading?: boolean;
  isLast?: boolean
}

export function ChatMessageComponent({ msg, isLoading, isLast }: Props) {
  
  if (msg.kind === "USER") {
    return (
      <article className={clsx("max-w-full self-end bg-aishop-700 p-2 rounded-xl", { "mb-4": isLast })}>
        <p>{msg.content}</p>
      </article>
    );
  }

  if (msg.kind === "AI") {
    return (
      <div className='max-w-full self-start p-2 rounded-xl border-1 border-aishop-700'>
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

        <article className="prose prose-invert prose-headings:mt-0 w-full max-w-none">
          <ReactMarkdown>{msg.content}</ReactMarkdown>
        </article>
      </div>
    )
  }

  if (msg.kind === "SEARCH") {
    return (
      <article className='max-w-full self-center p-2 rounded-xl border-1 border-aishop-700'>
        {(isLoading && isLast && !msg.thinking) && <span className="text-xs text-aishop-300">Buscando...</span>}
          
        {msg.thinking && (
          <Collapsible.Root>
            <Collapsible.Trigger className={clsx('text-xs text-aishop-300 flex items-center p-1 pl-2 rounded hover:bg-aishop-600 hover:text-aishop-100 transition-colors duration-200', { "animate-pulse": isLoading })}>
              Buscando...
              <CaretDownIcon className="ml-2 h-3 w-3"/>
            </Collapsible.Trigger>
            <Collapsible.Content className='bg-aishop-800 p-2 rounded-xl my-1 overflow-auto'>
              <p>{msg.thinking}</p>
            </Collapsible.Content>
          </Collapsible.Root>
        )}

        <p>
          Buscando por: '{msg.content}'
        </p>
      </article>
    )
  }
}
