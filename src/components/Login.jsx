import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import "../assets/css/login.css";
import "../assets/css/mdc-styles.scss";
import '../assets/fonts/vazir.css';
import {MDCTextField} from '@material/textfield';
import { useEffect } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEye, faEyeSlash } from '@fortawesome/free-solid-svg-icons';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username: email, password }),
      });

      if (response.ok) {
        const data = await response.json();
        // Set the access token as a cookie
        document.cookie = `access_token=${data.access_token}; path=/`;
        // Navigate to dashboard or home page after successful login
        navigate('/dashboard');
      } else {
        // Handle login error
        console.error('Login failed');
      }
    } catch (error) {
      console.error('Error during login:', error);
    }
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  useEffect(() => {
    const textFields = document.querySelectorAll('.mdc-text-field');
    textFields.forEach(textField => {
      new MDCTextField(textField);
    });
  }, []);

  return (
    <div className="login-container" dir="rtl">
      {/* <h2>Login</h2> */}
      <div className="not-yet-container">

      <div className="not-yet">
        <p>تا کنون ثبت نام نکرده اید ؟</p>
        <button>ثبت نام کنید</button>
      </div>
      </div>
      <form onSubmit={handleSubmit} className="loginForm">
        <div className="formStuff">

      <div className="form-group">
        
      <label className="mdc-text-field mdc-text-field--outlined">
        <span className="mdc-notched-outline">
          <span className="mdc-notched-outline__leading"></span>
          <span className="mdc-notched-outline__notch">
            <span className="mdc-floating-label" id="username">نام کاربری</span>
          </span>
          <span className="mdc-notched-outline__trailing"></span>
        </span>
        <input dir="ltr" type="text" style={{ fontFamily: 'VazirMatn UI' }} className="mdc-text-field__input" aria-labelledby="username" value={email} onChange={(e) => setEmail(e.target.value)}/>
      </label>
      </div>

      <div className="form-group">
        <label className="mdc-text-field mdc-text-field--outlined">
          <span className="mdc-notched-outline">
            <span className="mdc-notched-outline__leading"></span>
            <span className="mdc-notched-outline__notch">
              <span className="mdc-floating-label" id="password">رمز عبور</span>
            </span>
            <span className="mdc-notched-outline__trailing"></span>
          </span>
          <input dir="ltr" type={showPassword ? 'text' : 'password'} style={{ fontFamily: 'VazirMatn UI' }} className="mdc-text-field__input" aria-labelledby="password" value={password} onChange={(e) => setPassword(e.target.value)} />
          {password && (
            <span className="eye-icon" onClick={togglePasswordVisibility}>
              <FontAwesomeIcon icon={showPassword ? faEye : faEyeSlash} />
            </span>
          )}
        </label>
      </div>
      {/* <div className="remember-me">
        <input type="checkbox" id="remember-me" style={{ fontFamily: 'VazirMatn UI' }} />
        <label htmlFor="remember-me" style={{ fontFamily: 'VazirMatn UI' }}>مرا به خاطر بسپار</label>
      </div> */}

      <div id="inputPreview" dir="ltr">
        <span className='vazir checkboxText'>مرا به خاطر بسپار</span>
        <input name="rememberMe" id="demo_opt_1" type="checkbox" className="css-checkbox" />
        <label className='csshide' for="demo_opt_1">Option 1</label>
      </div>
        <button className="loginButton">
          ورود
        </button>
        </div>

      </form>
    </div>
  );
}

export default Login;