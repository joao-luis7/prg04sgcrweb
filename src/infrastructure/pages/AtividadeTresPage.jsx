import Navbar from '../components/Navbar.jsx';
import Header from '../components/Header.jsx';
import Footer from '../components/Footer.jsx';
import fotoP from '../assets/midia/images/foto-p.png';
import fotoM from '../assets/midia/images/foto-m.png';
import fotoG from '../assets/midia/images/foto-g.png';

function AtividadeTresPage() {
  return (
    <>
      <Navbar />
      <main className="conteudo-principal">
        <div className="container-fluid">
          <Header
            title="Atividade 3"
            subtitle="Imagens dinâmicas e responsividade com HTML5."
            backTo="/"
            backLabel="Voltar para a página inicial"
          />

          <section className="mb-4">
            <h2>Conteúdos Praticados</h2>
            <ul>
              <li>Estruturação semântica com HTML5</li>
              <li>
                Imagens dinâmicas com <code>&lt;picture&gt;</code> e{' '}
                <code>&lt;source&gt;</code>
              </li>
              <li>Breakpoints responsivos (-p, -m, -g)</li>
            </ul>
          </section>

          <section className="secao-midia">
            <h2>Imagem Dinâmica</h2>
            <picture>
              <source media="(max-width: 750px)" srcSet={fotoP} type="image/png" />
              <source media="(max-width: 1050px)" srcSet={fotoM} type="image/png" />
              <img src={fotoG} alt="Foto de uma coruja" className="rounded shadow-sm" />
            </picture>
          </section>
        </div>

        <Footer />
      </main>
    </>
  );
}

export default AtividadeTresPage;
