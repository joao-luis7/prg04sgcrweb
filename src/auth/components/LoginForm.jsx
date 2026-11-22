import { useState } from 'react';
import PropTypes from 'prop-types';
import { Link, useNavigate } from 'react-router-dom';

function LoginForm({ title, submitLabel, backTo, onSubmitSuccess }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const handleSubmit = (event) => {
    event.preventDefault();

    if (onSubmitSuccess) {
      onSubmitSuccess({ email });
      return;
    }

    navigate('/admin/dashboard');
  };

  return (
    <form id="form-login" onSubmit={handleSubmit}>
      <h1>{title}</h1>

      <div className="mb-3">
        <label htmlFor="email" className="form-label">
          E-mail ou Nome de Usuário:
        </label>
        <input
          type="email"
          className="form-control"
          id="email"
          name="email"
          required
          placeholder="Digite seu e-mail"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>

      <div className="mb-4">
        <label htmlFor="password" className="form-label">
          Senha:
        </label>
        <input
          type="password"
          className="form-control"
          id="password"
          name="password"
          required
          placeholder="Digite sua senha"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </div>

      <button type="submit" className="btn btn-submit w-100 mb-3">
        {submitLabel}
      </button>

      <div className="text-center">
        <Link to={backTo} className="voltar-link">
          Voltar para a Página Inicial
        </Link>
      </div>
    </form>
  );
}

LoginForm.propTypes = {
  title: PropTypes.string,
  submitLabel: PropTypes.string,
  backTo: PropTypes.string,
  onSubmitSuccess: PropTypes.func,
};

LoginForm.defaultProps = {
  title: 'Login',
  submitLabel: 'Entrar',
  backTo: '/',
  onSubmitSuccess: null,
};

export default LoginForm;
