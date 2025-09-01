import { ShoppingCartIcon } from '@phosphor-icons/react'
import * as Collapsible from '@radix-ui/react-collapsible'
import clsx from 'clsx'

type LogoProps = {
  isSidebarOpen: boolean;
}

export function Header({ isSidebarOpen }: LogoProps) {
  return (
    <header className='w-full h-16 absolute top-0 z-10'>
      <Collapsible.Trigger className={clsx('w-56 h-16 flex items-center justify-center gap-2 text-2xl cursor-pointer transition-colors duration-200 hover-aishop-700', { "bg-aishop-800 rounded": isSidebarOpen })}>
        <ShoppingCartIcon />
        <h2 className='font-bold'>ShoppingGPT</h2>
      </Collapsible.Trigger>
    </header>
  )
}