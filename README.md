# CiberSeg Oriximiná — Plataforma de Conscientização Digital

Plataforma educacional *Full-Stack* desenvolvida para capacitar cidadãos contra ameaças cibernéticas. O sistema une a entrega de conteúdo em vídeo, validação de conhecimento via questionários e emissão automatizada de certificados, além de um painel administrativo (Backoffice) completo para gestão de banco de dados.

## 🏗 Arquitetura e Stack Tecnológica

O projeto segue um rigoroso padrão de separação de responsabilidades, isolando a interface gráfica das regras de negócio e infraestrutura.

**Frontend (Client SPA):**
- **React 19** + **Vite**: Componentização reativa e motor de *build* otimizado.
- **Tailwind CSS v4**: Estilização utilitária com integração direta (*Zero Config*) e suporte nativo a *Dark Mode*.
- **CSS Print API**: Engenharia de renderização nativa para geração de certificados em PDF com altíssima fidelidade.

**Backend (API RESTful):**
- **Node.js** + **Express**: Roteamento enxuto e processamento assíncrono.
- **Prisma ORM (v7)**: Modelagem orientada a domínios (*Schema-driven*), cliente fortemente tipado gerado estaticamente e adaptador de driver seguro.
- **PostgreSQL**: Persistência relacional isolada rodando via **Docker**.

## ⚙️ Funcionalidades Principais

- **Módulo Cidadão:** Trilhas de aprendizado em cibersegurança com visualização modular de vídeos (parser customizado para incorporação segura do YouTube).
- **Motor de Avaliação:** Quiz interativo dinâmico, com mecânica de persistência temporária (uso estratégico de `localStorage` para evitar perda de estado do usuário).
- **Certificação Automatizada:** Documento digital desenhado em CSS, exigência de nota mínima estrita, injeção de selos e hash de validação gerado de forma pseudoaleatória.
- **Painel Admin (Backoffice):** Controle de acesso RBAC (*Role-Based Access Control*) com integração ponta a ponta. Realiza operações CRUD (Criar, Ler, Atualizar, Deletar) diretamente no PostgreSQL através da API REST, sem necessidade de *deploy* manual para atualizações de conteúdo.

## 🚀 Como Executar o Projeto Localmente

Certifique-se de ter o **Node.js** e o **Docker** instalados em seu ambiente.

### 1. Subindo a Infraestrutura de Dados
Na raiz do projeto, inicialize o contêiner do banco de dados em segundo plano:

    docker compose up -d

### 2. Configurando o Backend (API)
Abra um terminal, navegue até a pasta do servidor e instale as dependências:

    cd backend
    npm install

Crie o arquivo de variáveis de ambiente a partir do modelo de segurança:

    cp .env.example .env

Sincronize as tabelas no banco físico, compile os tipos do ORM e popule a estrutura com os vídeos e perguntas base:

    npx prisma db push
    npx prisma generate
    npm run seed

Inicie o servidor de desenvolvimento:

    npm run dev

*A API estará ouvindo requisições na porta `3333`.*

### 3. Iniciando a Interface (Frontend)
Abra uma nova aba no terminal, volte para a raiz do projeto e acesse o cliente:

    cd ..
    cd frontend
    npm install
    npm run dev

*Acesse a plataforma em `http://localhost:5173`.*

> **🔐 Credenciais de Teste (Backoffice):**  
> Para testar as operações no banco de dados, clique em **Dev Login** no cabeçalho e utilize a senha: `admin2026`.

---
*Projeto desenvolvido com foco em código limpo, segurança de dados e aplicação de boas práticas da engenharia de software.*