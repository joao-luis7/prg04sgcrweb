# prg04sgcrweb

**SGCR - Sistema de Gestão de Contas a Receber**

🔗 **Deploy em Produção:** [https://sgcr-gamma.vercel.app/](https://sgcr-gamma.vercel.app/)

O SGCR é um sistema financeiro e ERP de vendas voltado para o varejo. Este repositório contém o front-end Web refatorado para uma **Single Page Application (SPA)** em **React + Vite**, preservando a **Arquitetura Modular (*Package by Feature*)** e o layout **Mobile First**.

## Funcionalidades Principais
- **Gestão de Vendas a Prazo:** Controle de transações baseadas em crédito da loja, com atribuição de dívidas diretamente ao perfil do cliente.
- **Monitoramento de Inadimplência:** Painel gerencial para visualização de clientes em atraso, montantes em aberto e relatórios de vencimento.
- **Operações de ERP Padrão:** Registro de vendas, fluxo de caixa e controle de saída de produtos.
- **Gestão de Clientes:** Cadastro e rastreamento completo do histórico de compras, limites de crédito e liquidações.

## Arquitetura e Estrutura do Projeto

O projeto adota uma **Arquitetura Modular (*Package by Feature*)** dentro de `src/`, organizando páginas, componentes e assets por contexto de domínio:

```plaintext
prg04sgcrweb/
├── public/
│   ├── favicon.ico
│   └── icon-atvd03.ico
├── src/
│   ├── main.jsx
│   ├── App.jsx
│   ├── admin/
│   │   ├── assets/css/dashboard.css
│   │   ├── components/UserTable.jsx
│   │   └── pages/DashboardPage.jsx
│   ├── auth/
│   │   ├── assets/css/login.css
│   │   ├── components/LoginForm.jsx
│   │   └── pages/LoginPage.jsx
│   └── infrastructure/
│       ├── assets/
│       │   ├── css/ (styles.css, paleta.css)
│       │   └── midia/ (audio/, icon/, images/)
│       ├── components/
│       │   ├── ColorReferenceTable.jsx
│       │   ├── ColorSwatch.jsx
│       │   ├── FeatureCard.jsx
│       │   ├── Footer.jsx
│       │   ├── Header.jsx
│       │   ├── MediaSection.jsx
│       │   └── Navbar.jsx
│       └── pages/
│           ├── AtividadeTresPage.jsx
│           ├── HomePage.jsx
│           ├── PaletaPage.jsx
│           └── SandboxPage.jsx
├── index.html
├── package.json
└── vite.config.js
```

## Componentes Reutilizáveis
- **Globais (`src/infrastructure/components/`):** `<Header />`, `<Navbar />`, `<Footer />`, `<FeatureCard />`, `<MediaSection />`, `<ColorSwatch />`, `<ColorReferenceTable />`.
- **Autenticação (`src/auth/components/`):** `<LoginForm />`.
- **Administrativo (`src/admin/components/`):** `<UserTable />`.

## Rotas SPA (React Router DOM)
- `/` — Página Inicial (`HomePage`)
- `/atividade-3` — Imagens Dinâmicas (`AtividadeTresPage`)
- `/sandbox` — Testes de Áudio e Vídeo (`SandboxPage`)
- `/paleta` — Paleta de Cores (`PaletaPage`)
- `/auth/login` — Autenticação (`LoginPage`)
- `/admin/dashboard` — Painel Administrativo (`DashboardPage`)


## Como Executar Localmente

```bash
npm install
npm run dev
```

Para gerar o build de produção:

```bash
npm run build
```
