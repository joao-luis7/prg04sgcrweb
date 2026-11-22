import Navbar from '../components/Navbar.jsx';
import Header from '../components/Header.jsx';
import Footer from '../components/Footer.jsx';
import ColorSwatch from '../components/ColorSwatch.jsx';
import ColorReferenceTable from '../components/ColorReferenceTable.jsx';
import '../assets/css/paleta.css';

const SWATCH_GROUPS = [
  {
    label: 'Primárias (Verde Institucional)',
    colors: [
      {
        name: 'Verde Principal',
        hex: '#2E7D32',
        role: 'Ações principais, cabeçalhos de tabela e destaques.',
        isHighlight: true,
      },
      {
        name: 'Verde Escuro',
        hex: '#1B5E20',
        role: 'Estados hover, badges e códigos de destaque.',
      },
      {
        name: 'Verde CTA Login',
        hex: '#1C7B07',
        role: 'Botão de ação principal de autenticação.',
      },
      {
        name: 'Verde Suave',
        hex: '#E8F5E9',
        role: 'Fundo de tags, blocos de código e alertas positivos.',
      },
    ],
  },
  {
    label: 'Neutros e Superfícies',
    colors: [
      {
        name: 'Fundo Geral',
        hex: '#EBEBEB',
        role: 'Plano de fundo base das páginas.',
        hasBorder: true,
      },
      {
        name: 'Superfície Card',
        hex: '#FFFFFF',
        role: 'Fundo de cartões, formulários e tabelas.',
        hasBorder: true,
      },
      {
        name: 'Borda Sutil',
        hex: '#D0D0D0',
        role: 'Divisórias, contornos e menu lateral.',
      },
      {
        name: 'Texto Principal',
        hex: '#1A1A1A',
        role: 'Títulos e leitura de alto contraste.',
      },
      {
        name: 'Texto Secundário',
        hex: '#7A7A7A',
        role: 'Subtítulos, legendas e metadados.',
      },
    ],
  },
];

const REFERENCE_ITEMS = [
  { name: 'Verde Principal', hex: '#2E7D32', usage: 'Botões primários, cabeçalhos e indicadores ativos' },
  { name: 'Verde Escuro', hex: '#1B5E20', usage: 'Hover de botões e badges de categoria' },
  { name: 'Verde CTA Login', hex: '#1C7B07', usage: 'Botão de Login no menu lateral e cards da Home' },
  { name: 'Verde Suave', hex: '#E8F5E9', usage: 'Fundo de tags e trechos de código' },
  { name: 'Fundo Geral', hex: '#EBEBEB', usage: 'Fundo estrutural das páginas', hasBorder: true },
  { name: 'Superfície Card', hex: '#FFFFFF', usage: 'Cards, tabelas e containers de formulário', hasBorder: true },
  { name: 'Texto Principal', hex: '#1A1A1A', usage: 'Títulos e conteúdo principal' },
  { name: 'Texto Secundário', hex: '#7A7A7A', usage: 'Subtítulos, breadcrumbs e textos de apoio' },
];

const DIAGRAM_SEGMENTS = [
  { hex: '#1B5E20', label: '1B5E20' },
  { hex: '#2E7D32', label: '2E7D32' },
  { hex: '#1C7B07', label: '1C7B07' },
  { hex: '#D0D0D0', label: 'D0D0D0' },
  { hex: '#EBEBEB', label: 'EBEBEB' },
];

function PaletaPage() {
  return (
    <>
      <Navbar />
      <main className="conteudo-principal">
        <div className="page-wrapper">
          <Header
            title="Paleta de Cores do Projeto"
            subtitle="Definição visual do Sistema de Gestão de Clientes, com as cores adotadas e onde aplicá-las na interface."
            backTo="/"
            backLabel="Voltar ao sistema"
            className="page-header"
          />

          <section className="section">
            <div className="section-label">01. Identidade</div>
            <h2 className="section-title">Por que o verde?</h2>
            <p className="section-desc">
              A escolha cromática traduz confiança financeira, clareza operacional e foco em adimplência.
            </p>
            <div className="justification-card">
              <div className="color-hero" />
              <div className="justification-text">
                <h3>Verde Institucional (#2E7D32)</h3>
                <p>
                  Em sistemas de gestão de contas a receber, o verde comunica saldo positivo,
                  estabilidade e ações concluídas sem gerar fadiga visual durante uso prolongado,
                  apoiado por uma escala neutra de cinzas para leitura confortável.
                </p>
              </div>
            </div>
          </section>

          <section className="section">
            <div className="section-label">02. Tipo de paleta</div>
            <h2 className="section-title">Monocromática com neutros</h2>
            <p className="section-desc">
              Combinação de tons de verde com superfícies neutras para manter hierarquia limpa.
            </p>
            <span className="palette-type-badge">Escala Verde + Neutros</span>
            <div className="palette-diagram">
              {DIAGRAM_SEGMENTS.map((seg) => (
                <div
                  key={seg.label}
                  className="seg"
                  style={{ backgroundColor: seg.hex }}
                >
                  <span>{seg.label}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="section">
            <div className="section-label">03. Paleta completa</div>
            <h2 className="section-title">Amostras e papéis</h2>
            <p className="section-desc">
              Todas as cores oficiais do SGCR Web com seus respectivos códigos hexadecimais.
            </p>
            <div className="swatch-grid">
              {SWATCH_GROUPS.map((group) => (
                <div key={group.label} style={{ display: 'contents' }}>
                  <div className="group-label">{group.label}</div>
                  {group.colors.map((color) => (
                    <ColorSwatch
                      key={`${color.name}-${color.hex}`}
                      name={color.name}
                      hex={color.hex}
                      role={color.role}
                      isHighlight={color.isHighlight}
                      hasBorder={color.hasBorder}
                    />
                  ))}
                </div>
              ))}
            </div>
          </section>

          <section className="section">
            <div className="section-label">04. Referência de cores</div>
            <h2 className="section-title">Guia rápido de aplicação</h2>
            <p className="section-desc">
              Mapeamento direto de cada cor para os componentes da interface.
            </p>
            <ColorReferenceTable items={REFERENCE_ITEMS} />
          </section>
        </div>

        <Footer />
      </main>
    </>
  );
}

export default PaletaPage;
