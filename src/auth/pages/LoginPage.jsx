import { useNavigate } from 'react-router-dom';
import LoginForm from '../components/LoginForm.jsx';
import '../assets/css/login.css';

function LoginPage() {
  const navigate = useNavigate();

  const handleLoginSuccess = () => {
    navigate('/admin/dashboard');
  };

  return (
    <div className="login-page-wrapper">
      <LoginForm onSubmitSuccess={handleLoginSuccess} />
    </div>
  );
}

export default LoginPage;
