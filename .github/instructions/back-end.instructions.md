# AiShopping API Documentation

## Visão Geral

A AiShopping API é um serviço de recomendação de produtos que utiliza agentes de IA para pesquisar, analisar e recomendar produtos com base nas necessidades do usuário. A API funciona através de streaming de eventos (Server-Sent Events) para fornecer atualizações em tempo real do processo de pesquisa.

## Base URL

```
http://localhost:3000
```

## Endpoints

### 1. Criar Chat

Cria uma nova sessão de chat para interação com o agente de compras.

```http
POST /chats
```

**Response:**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000"
}
```

### 2. Iniciar Pesquisa de Produto

Inicia uma pesquisa de produto utilizando o agente de IA.

```http
POST /chats/{chat_id}
Content-Type: application/json
```

**Request Body:**
```json
{
  "query": "celular barato para ligações e WhatsApp",
  "specifications": ""
}
```

**Parameters:**
- `chat_id` (path): ID do chat criado anteriormente
- `query` (body, required): Descrição do produto desejado
- `specifications` (body, optional): Especificações adicionais ou preferências

## Fluxo de Interação

### Cenário 1: Query Específica (Com Especificações)
Se o usuário fornecer especificações detalhadas, o agente procederá diretamente com a pesquisa.

### Cenário 2: Query Genérica (Sem Especificações)
Se as especificações não forem informadas ou forem vagas, o agente retornará uma pergunta de follow-up solicitando mais detalhes.

**Exemplo de resposta com pergunta:**
```
data: [ASK_HUMAN] Entendi que você está procurando por um celular. Para fazer a melhor recomendação, preciso de mais informações:

• Qual sua faixa de preço?
• Para que você vai usar principalmente? (jogos, trabalho, redes sociais, etc.)
• Tem preferência de marca?
• Tamanho de tela desejado?
• Alguma característica específica importante? (câmera, bateria, etc.)
```

**Segunda Request (Com Especificações):**
```json
{
  "query": "celular barato para ligações e WhatsApp",
  "specifications": "Quero algo básico, até R$ 800, só para WhatsApp e ligações, marca não importa"
}
```

## Formato de Resposta (Server-Sent Events)

A API retorna dados em formato de Server-Sent Events (SSE), permitindo acompanhar o progresso da pesquisa em tempo real.

### Headers de Resposta
```
Content-Type: text/event-stream
Cache-Control: no-cache
Connection: keep-alive
Access-Control-Allow-Origin: *
```

### Tipos de Eventos

#### 1. Logs de Processo (INFO)
```
data: {"time": "2025-08-24_18-11-39", "id": "3bf73d41-84ec-4ecc-a24c-7f1df64ad8f6", "type": "INFO", "content": "\nRECEPTIONIST 🤖 -> Entendi que você está procurando por:\n• Celular barato\n• Uso básico: apenas para ligações e WhatsApp\n\nVou pesquisar as melhores opções para você com base nesses critérios."}
```

#### 2. Status de Pesquisa
```
data: {"time": "2025-08-24_18-11-41", "id": "3bf73d41-84ec-4ecc-a24c-7f1df64ad8f6", "type": "INFO", "content": "Searching: celular barato para chamadas e whatsapp 2024"}
```

#### 3. Extração de Dados
```
data: {"time": "2025-08-24_18-11-42", "id": "3bf73d41-84ec-4ecc-a24c-7f1df64ad8f6", "type": "INFO", "content": "Extracting data from: ['https://guiamobile.com/melhores-celulares-ate-1200', 'https://www.buscape.com.br/celular/conteudo/celulares-baratos']"}
```

#### 4. Salvamento de Produtos
```
data: {"time": "2025-08-24_18-14-04", "id": "3bf73d41-84ec-4ecc-a24c-7f1df64ad8f6", "type": "INFO", "content": "\nSaving to memory: Xiaomi Redmi 12C -> **Especificações**:\n- Tela: IPS 6,71\" HD+\n- Processador: Helio G85\n- RAM: 4 GB\n- Preço: a partir de R$ 749"}
```

#### 5. Pergunta para o Usuário (Follow-up)
```
data: [ASK_HUMAN] Preciso de mais informações sobre suas preferências para fazer a melhor recomendação...
```

#### 6. Tempo de Execução
```
data: Execution time: 186.46s
```

#### 7. Resposta Final (Análise Completa)
```
data: [RESPONSE] # Análise Comparativa: Celulares Básicos para Ligações e WhatsApp
[Conteúdo completo da análise em Markdown]
```

#### 8. Finalização
```
data: [DONE]
```

#### 9. Estados de Erro/Cancelamento
```
data: [CANCELLED]
data: Error: [Mensagem de erro]
```

## Estados da Aplicação

### 1. **Idle**
- Chat criado, aguardando consulta inicial

### 2. **Searching** 
- Pesquisa em andamento
- Exibir logs em tempo real
- Mostrar progresso dos agentes

### 3. **Waiting for Input**
- Agente fez pergunta de follow-up
- Aguardando especificações do usuário
- Exibir formulário de resposta

### 4. **Completed**
- Análise finalizada
- Exibir recomendações completas
- Permitir nova consulta

### 5. **Error/Cancelled**
- Tratar erros de conexão
- Permitir nova tentativa

## Fluxo Típico de Interação

```mermaid
graph TD
    A[Usuário faz query inicial] --> B[API analisa especificidade]
    B --> C{Query específica?}
    C -->|Sim| D[Inicia pesquisa completa]
    C -->|Não| E[Retorna pergunta follow-up]
    E --> F[Usuário responde com especificações]
    F --> D
    D --> G[Pesquisa web + análise]
    G --> H[Retorna análise completa]
    H --> I[Processo concluído]
```

## Considerações Importantes

### Performance
- Tempo médio: 2-4 minutos para pesquisa completa
- Follow-up adiciona ~30s ao processo total
- Suporte a cancelamento em qualquer momento

### UX Recomendada
- Sempre mostrar progresso em tempo real
- Deixar claro quando aguardando input do usuário
- Permitir edição da query inicial após follow-up
- Oferecer sugestões de especificações comuns

### Tratamento de Erros
- Timeout de conexão: reconectar automaticamente
- Erro de processamento: exibir mensagem clara
- Conexão perdida durante follow-up: manter estado da pergunta