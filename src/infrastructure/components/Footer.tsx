export interface FooterProps {
  author?: string;
  year?: number | string | null;
  className?: string;
}

function Footer({
  author = 'João Luis',
  year = null,
  className = '',
}: FooterProps) {
  return (
    <footer className={`app-footer ${className}`.trim()}>
      <p className="mb-0">
        SGCR Web — Criado por {author}
        {year ? ` — ${year}` : ''}
      </p>
    </footer>
  );
}

export default Footer;
