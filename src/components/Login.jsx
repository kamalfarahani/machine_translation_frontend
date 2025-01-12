import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import "../assets/css/login.css";

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    // Add your login logic here
    console.log('Login attempt with:', { email, password });
    // After successful login, you can navigate to another route
    // navigate('/dashboard');
  };
// TODO: make container way more flexible on smaller screens
// TODO: fix the font

  return (
    <div className="login-container" dir="rtl">
      {/* <h2>Login</h2> */}
      <div className="not-yet">
        <p>تا کنون ثبت نام نکرده اید ؟</p>
        <button>ثبت نام کنید</button>
      </div>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <input
            type="email"
            id="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <label htmlFor="email">ایمیل</label>
        </div>
        <div className="form-group">
          <input
            type="password"
            id="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <label htmlFor="password">رمز عبور</label>
        </div>
        <button type="submit">Login</button>
      </form>
    </div>
  );
}

export default Login;
