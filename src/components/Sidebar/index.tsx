import * as Collapsible from '@radix-ui/react-collapsible'
import type { Chat } from "../../App"
import { NotePencilIcon } from '@phosphor-icons/react';

type SidebarProps = {
  chats: Chat[]
  onNewChat: () => void
  onSelectChat: (chatId: string) => void
}

export function Sidebar({ chats, onNewChat, onSelectChat }: SidebarProps) {
  return (
    <Collapsible.Content className='w-56 pt-16 flex flex-col flex-shrink-0 bg-aishop-800 data-[state=open]:px-4 data-[state=closed]:px-0 group data-[state=open]:animate-slide-in data-[state=closed]:animate-slide-out'>
      
      <div className='w-full group-data-[state=open]:opacity-100 group-data-[state=closed]:opacity-0 transition-opacity duration-150'>
        <button 
          className='w-full flex items-center gap-2 p-2 rounded cursor-pointer transition-colors duration-200 hover-aishop-700'
          onClick={onNewChat}
        >
          <NotePencilIcon />
          Novo Chat
        </button>
        
        <div className='p-2 flex flex-col gap-4'>
          <h3 className='text-aishop-300'>Chats</h3>

          <ul className='flex flex-col gap-2'>
            {chats.map(c => (
              <li key={c.id}>
                <button 
                  className='w-full rounded text-start px-2 py-0.5 transition-colors duration-200 hover-aishop-600 truncate'
                  onClick={() => onSelectChat(c.id)}
                >
                  {c.name}
                </button>
              </li>
            ))}
          </ul>
        </div>  
      </div>
    </Collapsible.Content>
  );
}