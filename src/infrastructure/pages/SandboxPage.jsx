import Navbar from '../components/Navbar.jsx';
import Header from '../components/Header.jsx';
import Footer from '../components/Footer.jsx';
import MediaSection from '../components/MediaSection.jsx';
import audioFile from '../assets/midia/audio/audio.mp3';

function SandboxPage() {
  return (
    <>
      <Navbar />
      <main className="conteudo-principal">
        <div className="container-fluid">
          <Header
            title="Página Sandbox"
            subtitle="Ambiente prático de testes para recursos de áudio, vídeo e estilização CSS externa."
            backTo="/"
            backLabel="Voltar para a página inicial"
          />

          <MediaSection
            title="Áudio Local"
            description={
              <>
                Reprodução nativa com <code>&lt;audio controls preload=&quot;metadata&quot;&gt;</code> e fallback para download.
              </>
            }
          >
            <audio preload="metadata" controls>
              <source src={audioFile} type="audio/mpeg" />
              Seu navegador não suporta a reprodução de áudio HTML5.
            </audio>
            <p className="mt-2 small text-muted">
              Caso não consiga reproduzir,{' '}
              <a href={audioFile} download>
                baixe o arquivo de áudio (MP3)
              </a>
              .
            </p>
          </MediaSection>

          <MediaSection
            title="Vídeo Externo Incorporado (YouTube)"
            description={
              <>
                Incorporação via <code>&lt;iframe&gt;</code> utilizando a rota{' '}
                <code>/embed/</code>.
              </>
            }
          >
            <div className="ratio ratio-16x9" style={{ maxWidth: '560px' }}>
              <iframe
                width="560"
                height="315"
                src="https://www.youtube.com/embed/JTbwTm8yGMs?si=oDPPRvgZ38sXMJz6"
                title="Vídeo incorporado do YouTube"
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
            </div>
          </MediaSection>
        </div>

        <Footer />
      </main>
    </>
  );
}

export default SandboxPage;
