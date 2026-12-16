# Kred

**Kred — Gestão de Vendas, Crediário e Contas a Receber**

🔗 **Deploy em Produção:** [https://sgcr-gamma.vercel.app/](https://sgcr-gamma.vercel.app/)

O **Kred** é o front-end web de um sistema financeiro e PDV voltado para o varejo, construído como uma **Single Page Application (SPA)** em **React + TypeScript + Vite**, seguindo uma **Arquitetura Modular (*Package by Feature*)** e layout **Mobile First**.

## Funcionalidades Principais
- **Dashboard Operacional:** Indicadores financeiros (KPIs), busca rápida de clientes na barra superior, ranking de maiores devedores, últimas movimentações e alertas de estoque crítico.
- **PDV e Gestão de Vendas:** Registro de vendas à vista e no crediário, com cálculo de totais e atualização de saldo.
- **Pagamentos e Amortização:** Registro de recebimentos com pré-seleção de clientes devedores, histórico recente e controle de quitação.
- **Gestão de Clientes e Lembretes:** Cadastro, acompanhamento de limites/saldos em aberto e disparo de lembretes de cobrança.
- **Produtos, Categorias e Relatórios:** Controle de estoque, categorização, gestão de funcionários e exportação de relatórios analíticos (acesso administrativo).

## Arquitetura e Estrutura do Projeto

O projeto adota uma **Arquitetura Modular (*Package by Feature*)** dentro de `src/`, organizando páginas, componentes, serviços, tipos e estilos por domínio:

```plaintext
prg04sgcrweb/
├── public/
│   ├── apple-touch-icon.png
│   ├── favicon-16.png
│   ├── favicon-32.png
│   ├── favicon-48.png
│   ├── favicon.ico
│   ├── favicon.svg
│   ├── icon-192.png
│   ├── icon-512.png
│   ├── maskable-512.png
│   └── site.webmanifest
├── src/
│   ├── App.tsx
│   ├── main.tsx
│   ├── assets/brand/          # Logos SVG da marca Kred (horizontal, stacked, symbol)
│   ├── auth/                  # Autenticação, sessão, perfil e tela de login
│   ├── categoria/             # Gestão de categorias de produtos
│   ├── cliente/               # Gestão de clientes e saldos devedores
│   ├── dashboard/             # Painel principal, busca rápida e indicadores
│   ├── funcionario/           # Gestão de funcionários (ADMIN)
│   ├── infrastructure/        # Layout shell (AppLayout, Navbar, Header, Footer, Modal), API client e CSS base
│   ├── lembrete/              # Lembretes de cobrança
│   ├── pagamento/             # Registro e listagem de pagamentos
│   ├── produto/               # Gestão de produtos e estoque
│   ├── relatorio/             # Relatórios analíticos e exportação CSV (ADMIN)
│   └── venda/                 # PDV e gestão de vendas
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.js
```

## Rotas SPA (React Router DOM)
- `/auth/login` (e `/login`) — Autenticação (`LoginPage`)
- `/dashboard` — Painel principal (`DashboardPage`)
- `/clientes` — Gestão de clientes (`ClientesPage`)
- `/pagamentos` — Gestão de pagamentos (`PagamentosPage`)
- `/vendas` — Gestão de vendas (`VendasPage`)
- `/pdv` — Ponto de venda (`PdvPage`)
- `/produtos` — Gestão de produtos (`ProdutosPage`)
- `/categorias` — Gestão de categorias (`CategoriasPage`)
- `/lembretes` — Lembretes de cobrança (`LembretesPage`)
- `/conta` — Minha conta (`ContaPage`)
- `/relatorios` — Relatórios analíticos (`RelatoriosPage`, somente `ADMIN`)
- `/funcionarios` — Gestão de funcionários (`FuncionariosPage`, somente `ADMIN`)

## Como Executar Localmente

```bash
npm install
npm run dev
```

Para validar TypeScript e gerar o build de produção:

```bash
npm run build
```
