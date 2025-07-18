import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import "../assets/css/login.css";
import "../assets/css/mdc-styles.scss";
import '../assets/fonts/vazir.css';
import '../assets/css/sweet-alert-custom.css';
import {MDCTextField} from '@material/textfield';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEye, faEyeSlash } from '@fortawesome/free-solid-svg-icons';
import "../assets/css/login-responsive.css";

import {BeatLoader} from "react-spinners";

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const rememberMe = useRef();
    const [loginStateDisabled, setLoginStateDisabled] = useState(false);

  useEffect(() => {
    const checkAuthStatus = async () => {
      try {
        const response = await fetch(`${import.meta.env.VITE_API_URL}/translate/languages/`, {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('access_token') || sessionStorage.getItem('access_token')}`
          }
        });
        if (response.status === 200) {
          navigate('/dashboard');
        }
      } catch (error) {
        // console.error('Error checking auth status:', error);
      }
    };
    checkAuthStatus();
  }, [navigate]);

  const handleSubmit = async (e) => {
    setLoginStateDisabled(true);
    e.preventDefault();
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/auth/token/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username: email, password }),
      });

      if (response.ok) {
        const data = await response.json();
        // Set the access token as a cookie
        // document.cookie = `access_token=${data.access}; path=/`;
        localStorage.removeItem("access_token");
        localStorage.removeItem("refresh_token");
        sessionStorage.removeItem("access_token");
        sessionStorage.removeItem("refresh_token");
    
        setLoginStateDisabled(false );

        if (rememberMe.current.checked) {
          localStorage.setItem('access_token', data.access);
          localStorage.setItem('refresh_token', data.refresh);
        } else {
          sessionStorage.setItem('access_token', data.access);
          sessionStorage.setItem('refresh_token', data.refresh);
        }
        // Show success message
        await Swal.fire({
          toast: true,
          position: 'top-end',
          icon: 'success',
          title: 'ورود موفق',
          text: 'در حال انتقال به داشبورد...',
          timer: 3000,
          timerProgressBar: true,
          showConfirmButton: false,
          customClass: {
            title: 'swal-persian',
            content: 'swal-persian',
            popup: 'swal-persian'
          }
        });
        // Navigate to dashboard after showing the message
        navigate('/dashboard');
      } else {
        // Show error message
        Swal.fire({
          toast: true,
          position: 'top-end',
          icon: 'error',
          title: 'خطا در ورود',
          text: 'نام کاربری یا رمز عبور اشتباه است',
          timer: 3000,
          timerProgressBar: true,
          showConfirmButton: false,
          customClass: {
            title: 'swal-persian',
            content: 'swal-persian',
            popup: 'swal-persian'
          }
        });
        setLoginStateDisabled(false);
      }
    } catch (error) {
      setLoginStateDisabled(false);
      Swal.fire({
        toast: true,
        position: 'top-end',
        icon: 'error',
        title: 'خطا در ارتباط',
        text: 'لطفا اتصال اینترنت خود را بررسی کنید',
        timer: 3000,
        timerProgressBar: true,
        showConfirmButton: false,
        customClass: {
          title: 'swal-persian',
          content: 'swal-persian',
          popup: 'swal-persian'
        }
      });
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
        <input name="rememberMe" id="demo_opt_1" type="checkbox" className="css-checkbox" ref={rememberMe} />
        <label className='csshide' for="demo_opt_1">Option 1</label>
      </div>
        <button className="loginButton" disabled={loginStateDisabled} >
          {loginStateDisabled ?       (<BeatLoader
        color={"#ffffff"}
        loading={loginStateDisabled}
        // cssOverride={override}
        size={14}
        aria-label="Loading Spinner"
        data-testid="loader"
        className="loaderbeat"
      />):

'ورود'
}

        </button>
        </div>

      </form>
    </div>
  );
}

export default Login;