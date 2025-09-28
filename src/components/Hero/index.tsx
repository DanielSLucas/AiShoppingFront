import { Logo } from "../Logo";

export function Hero() {
  return (
    <div className='flex flex-col items-center gap-2 text-5xl'>
      <div className="flex items-center justify-center mb-4">
        <Logo className='w-20 stroke-aishop-300 mr-4'/>
        <h1 className="text-4xl sm:text-6xl font-bold text-aishop-100">AI Shopping</h1>
      </div>
      
      <p className="text-lg text-aishop-300 mb-4">
        Seu assistente inteligente para encontrar os melhores produtos
      </p>
    </div>
  );
}