const BASE_URL = 'http://localhost:3000/api';

export type ChatId = string;

export interface CreateChatResponse {
  id: ChatId;
}

export interface ListChatsResponse {
  [id: string]: string;
}

export interface GetChatResponse {
  id: string;
  name: string;
  messages: SSEMessage[]
}

export interface ChatQueryRequest {
  query: string;
  specifications?: string;
}

export type SSEMessage = { id: string } & ({ type: "ASK_HUMAN" | "RESPONSE" | "AGENT" | "END" | "CANCELLED" | "ERROR" | "USER"; content: string; } 
  | { type: "END_TIME"; content: number; }
  | { type: "SEARCH"; content: { query: string; sites: string[] } }
  | { type: "SITE"; content: { id: string; start_time: number; end_time: number; site: string; icon: string; title: string; } }
  | { type: "PRODUCTS"; content: object; })

export async function createChat(): Promise<CreateChatResponse> {
  return fetch(`${BASE_URL}/chats`, { method: 'POST' }).then(res => res.json())
}

export function listChats(): Promise<ListChatsResponse> {
  return fetch(`${BASE_URL}/chats`).then(res => res.json())
}

export function getChat(chatId: string): Promise<GetChatResponse> {
  return fetch(`${BASE_URL}/chats/${chatId}`).then(res => res.json())
}


/**
 * Interage com o chat via SSE.
 * @param chatId ID da sessão de chat
 * @param body Consulta e especificações
 * @param onMessage Callback para cada mensagem SSE recebida
 * @returns Função para cancelar a conexão
 */
export async function interactWithChat(
  chatId: ChatId,
  body: ChatQueryRequest,
  onMessage: (msg: SSEMessage) => void,
  abortController: AbortController
): Promise<void> {
  const res = await fetch(`${BASE_URL}/chats/${chatId}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Accept": "text/event-stream"
    },
    body: JSON.stringify(body),
    signal: abortController.signal
  })

  const stream = res.body!.getReader();
  const decoder = new TextDecoder('utf-8');

  while (true) {
    const { done, value } = await stream.read()

    if (done) break;

    if (value) {
      const event = decoder.decode(value);
      
      for await (const match of event.matchAll(/^data:\s([\s\S]+?)(?=\n{2}|$(?![\s|S]))/gm)) {
        onMessage(JSON.parse(match[1]));
      }
    }
  }
}
