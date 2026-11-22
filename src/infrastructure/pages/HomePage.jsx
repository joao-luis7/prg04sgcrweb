import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import Header from '../components/Header.jsx';
import Footer from '../components/Footer.jsx';
import FeatureCard from '../components/FeatureCard.jsx';

function HomePage() {
  return (
    <>
      <Navbar />
      <main className="conteudo-principal">
        <div className="container-fluid">
          <Header
            title="Bem vindo ao Gerenciamento de Vendas"
            subtitle="Sistema de Gestão e Controle de Recursos."
          />

          <section className="row g-4 mb-4">
            <FeatureCard
              title="Autenticação"
              description="Acesso com formulário Bootstrap e validações HTML5."
            >
              <Link
                to="/auth/login"
                className="btn mt-3 text-white fw-bold"
                style={{ backgroundColor: '#1C7B07' }}
              >
                Ir para Login
              </Link>
            </FeatureCard>

            <FeatureCard
              title="Recursos"
              description="Teste de áudio/vídeo responsivo e documentação de paleta de cores."
              colClassName="col-12 col-md-12 col-xl-4"
            >
              <div className="d-flex flex-wrap gap-2 mt-3">
                <Link
                  to="/sandbox"
                  className="btn btn-outline-secondary btn-sm flex-fill"
                >
                  Sandbox
                </Link>
                <Link
                  to="/paleta"
                  className="btn btn-outline-secondary btn-sm flex-fill"
                >
                  Paleta
                </Link>
                <Link
                  to="/atividade-3"
                  className="btn btn-outline-secondary btn-sm flex-fill"
                >
                  Ativ. 3
                </Link>
              </div>
            </FeatureCard>
          </section>
        </div>

        <Footer />
      </main>
    </>
  );
}

export default HomePage;
