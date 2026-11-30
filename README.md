# Quem está com o quê? (app)

Aplicativo mobile para controlar itens que você emprestou a amigos e familiares: o que foi emprestado, para quem, até quando e se já foi devolvido.

Desenvolvido em **React Native (Expo)**. Os dados ficam salvos em uma API própria, disponível em outro repositório:

> **Backend:** [emprestimos-api](https://github.com/SEU_USUARIO/emprestimos-api)

## Funcionalidades (CRUD completo)

| Operação | Como usar no app |
|---|---|
| **Cadastrar** | Botão **+ Novo**, preencher item, pessoa, data limite (opcional) e observação |
| **Listar** | Tela inicial, com abas **Pendentes** e **Devolvidos**. Puxe a lista para baixo para atualizar |
| **Editar** | Toque no cartão do item para abrir o formulário preenchido |
| **Excluir** | Botão **Excluir** no cartão, com confirmação |

Extras: o botão **Devolveu / Reabrir** alterna o status do item, e itens com data vencida e ainda não devolvidos aparecem destacados como **atrasados**.

## Tecnologias

- React Native com Expo
- `fetch` para consumir a API REST (sem bibliotecas extras de requisição)
- Componentes nativos do React Native (`FlatList`, `Modal`, `TextInput`, `Alert`)

## Estrutura

```
.
├── App.js          # Telas e lógica da interface
└── src/
    ├── api.js      # Chamadas à API (listar, criar, atualizar, excluir)
    ├── config.js   # Endereço da API
    └── datas.js    # Conversão e validação de datas (DD/MM/AAAA <-> ISO)
```

## Pré-requisitos

- [Node.js](https://nodejs.org) (versão LTS)
- App **Expo Go** instalado no celular (ou um emulador Android/iOS)
- A **API em execução** (veja o README do repositório `emprestimos-api`). Sem ela, o app abre, mas exibe "Não foi possível conectar à API"

## Como rodar

1. Clone o repositório e instale as dependências:

   ```bash
   git clone https://github.com/SEU_USUARIO/emprestimos-app.git
   cd emprestimos-app
   npm install
   ```

2. Suba a API (no outro repositório) e confirme que ela responde.

3. Configure o endereço da API em `src/config.js`:

   ```js
   export const API_URL = 'http://SEU_ENDERECO:3000';
   ```

4. Inicie o app:

   ```bash
   npx expo start
   ```

   Escaneie o QR code com o Expo Go (Android) ou com a câmera (iOS).

## Qual endereço usar em `API_URL`

O valor depende de onde a API e o app estão rodando:

| Cenário | Endereço |
|---|---|
| Celular físico (Expo Go) com API no seu computador | `http://IP_DO_COMPUTADOR:3000` |
| Emulador Android | `http://10.0.2.2:3000` |
| Simulador iOS ou navegador | `http://localhost:3000` |
| API publicada na internet | `https://url-da-sua-api` |

No caso do celular físico, o aparelho e o computador precisam estar **na mesma rede Wi-Fi**. Para descobrir o IP do computador:

- **Windows:** `ipconfig` (campo "Endereço IPv4" do adaptador Wi-Fi)
- **Mac:** `ipconfig getifaddr en0`
- **Linux:** `hostname -I`

Antes de abrir o app, teste no navegador do celular: acessar `http://IP_DO_COMPUTADOR:3000` deve mostrar `{"status":"ok"}`.

## Problemas comuns

- **"Não foi possível conectar à API":** a API não está rodando, o IP em `config.js` está errado ou celular e computador estão em redes diferentes.
- **O navegador do celular também não abre o endereço:** costuma ser o firewall do Windows ou a rede Wi-Fi marcada como "Pública". Marque a rede como "Privada" e libere o Node.js no firewall.
- **iPhone:** em Ajustes > Expo Go, confirme que a permissão de **Rede Local** está ativada.
- **IP mudou:** o roteador pode atribuir outro IP ao computador depois de reiniciar. Confira de novo e atualize o `config.js`.
- **Alterações não aparecem:** reinicie com `npx expo start -c` para limpar o cache.

## Limitações conhecidas

- Não há autenticação: quem tiver o endereço da API acessa todos os registros.
- A lista não tem paginação nem busca.
- A data limite é digitada manualmente no formato DD/MM/AAAA.
- O endereço da API é fixo em `src/config.js`, sem variáveis de ambiente.
