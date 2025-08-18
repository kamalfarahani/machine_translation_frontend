import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEye, faEyeSlash } from '@fortawesome/free-solid-svg-icons';
import { MDCTextField } from '@material/textfield';
import { BeatLoader } from "react-spinners";
import Swal from 'sweetalert2';

import "../assets/css/login.css";
import "../assets/css/mdc-styles.scss";
import '../assets/fonts/vazir.css';
import '../assets/css/sweet-alert-custom.css';
import "../assets/css/login-responsive.css";

const STORAGE_KEYS = {
  ACCESS_TOKEN: 'access_token',
  REFRESH_TOKEN: 'refresh_token'
};

const SWAL_CONFIGS = {
  success: {
    toast: true,
    position: 'top-end',
    icon: 'success',
    timer: 3000,
    timerProgressBar: true,
    showConfirmButton: false,
    customClass: {
      title: 'swal-persian',
      content: 'swal-persian',
      popup: 'swal-persian'
    }
  },
  error: {
    toast: true,
    position: 'top-end',
    icon: 'error',
    timer: 3000,
    timerProgressBar: true,
    showConfirmButton: false,
    customClass: {
      title: 'swal-persian',
      content: 'swal-persian',
      popup: 'swal-persian'
    }
  }
};

const MESSAGES = {
  LOGIN_SUCCESS: 'ورود موفق',
  REDIRECT_MESSAGE: 'در حال انتقال به داشبورد...',
  LOGIN_ERROR: 'خطا در ورود',
  INVALID_CREDENTIALS: 'نام کاربری یا رمز عبور اشتباه است',
  CONNECTION_ERROR: 'خطا در ارتباط',
  CHECK_INTERNET: 'لطفا اتصال اینترنت خود را بررسی کنید',
  LOGIN_BUTTON: 'ورود',
  REMEMBER_ME: 'مرا به خاطر بسپار',
  REGISTER_PROMPT: 'تا کنون ثبت نام نکرده اید ؟',
  REGISTER_BUTTON: 'ثبت نام کنید',
  USERNAME_LABEL: 'نام کاربری',
  PASSWORD_LABEL: 'رمز عبور'
};

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const navigate = useNavigate();
  const rememberMeRef = useRef();

  const clearTokens = useCallback(() => {
    [STORAGE_KEYS.ACCESS_TOKEN, STORAGE_KEYS.REFRESH_TOKEN].forEach(key => {
      localStorage.removeItem(key);
      sessionStorage.removeItem(key);
    });
  }, []);

  const storeTokens = useCallback((tokens, rememberMe) => {
    clearTokens();
    const storage = rememberMe ? localStorage : sessionStorage;
    storage.setItem(STORAGE_KEYS.ACCESS_TOKEN, tokens.access);
    storage.setItem(STORAGE_KEYS.REFRESH_TOKEN, tokens.refresh);
  }, [clearTokens]);

  const showAlert = useCallback((config) => {
    return Swal.fire(config);
  }, []);

  const checkAuthStatus = useCallback(async () => {
    try {
      const token = localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN) || 
                   sessionStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
      
      if (!token) {
        setIsCheckingAuth(false);
        return;
      }

      const response = await fetch(`${import.meta.env.VITE_API_URL}/translate/languages/`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.status === 200) {
        navigate('/dashboard');
      } else {
        clearTokens();
        setIsCheckingAuth(false);
      }
    } catch (error) {
      console.error('Error checking auth status:', error);
      setIsCheckingAuth(false);
    }
  }, [navigate, clearTokens]);

  const handleSubmit = useCallback(async (e) => {
    e.preventDefault();
    
    if (!email.trim() || !password.trim()) {
      showAlert({
        ...SWAL_CONFIGS.error,
        title: MESSAGES.LOGIN_ERROR,
        text: 'لطفا تمام فیلدها را پر کنید'
      });
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/auth/token/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username: email.trim(), password }),
      });

      if (response.ok) {
        const data = await response.json();
        const rememberMe = rememberMeRef.current?.checked || false;
        
        storeTokens(data, rememberMe);

        await showAlert({
          ...SWAL_CONFIGS.success,
          title: MESSAGES.LOGIN_SUCCESS,
          text: MESSAGES.REDIRECT_MESSAGE
        });

        navigate('/dashboard');
      } else {
        const errorData = await response.json().catch(() => ({}));
        showAlert({
          ...SWAL_CONFIGS.error,
          title: MESSAGES.LOGIN_ERROR,
          text: errorData.detail || MESSAGES.INVALID_CREDENTIALS
        });
      }
    } catch (error) {
      console.error('Login error:', error);
      showAlert({
        ...SWAL_CONFIGS.error,
        title: MESSAGES.CONNECTION_ERROR,
        text: MESSAGES.CHECK_INTERNET
      });
    } finally {
      setIsLoading(false);
    }
  }, [email, password, storeTokens, navigate, showAlert]);

  const togglePasswordVisibility = useCallback(() => {
    setShowPassword(prev => !prev);
  }, []);

  const handleEmailChange = useCallback((e) => {
    setEmail(e.target.value);
  }, []);

  const handlePasswordChange = useCallback((e) => {
    setPassword(e.target.value);
  }, []);

  useEffect(() => {
    checkAuthStatus();
  }, [checkAuthStatus]);

  useEffect(() => {
    // Add a small delay to ensure DOM is fully rendered before initializing MDC components
    const initMDC = setTimeout(() => {
      const textFields = document.querySelectorAll('.mdc-text-field');
      const mdcInstances = [];

      textFields.forEach(textField => {
        try {
          // Ensure the element exists and hasn't been initialized already
          if (textField && !textField.mdcInstance) {
            const instance = new MDCTextField(textField);
            textField.mdcInstance = instance; // Store reference to prevent re-initialization
            mdcInstances.push(instance);
          }
        } catch (error) {
          console.warn('Error initializing MDC TextField:', error);
        }
      });

      // Clean up function
      return () => {
        mdcInstances.forEach(instance => {
          try {
            instance.destroy();
          } catch (error) {
            console.warn('Error destroying MDC TextField:', error);
          }
        });
      };
    }, 100); // Small delay to ensure DOM is ready

    return () => clearTimeout(initMDC);
  }, []);

  if (isCheckingAuth) {
    return (
      <div className="login-container loading" dir="rtl">
        <div className="loading-spinner">
          <BeatLoader color="#007bff" size={15} />
        </div>
      </div>
    );
  }

  return (
    <div className="login-container" dir="rtl">
      <div className="not-yet-container">
        <div className="not-yet">
          <p>{MESSAGES.REGISTER_PROMPT}</p>
          <button type="button">{MESSAGES.REGISTER_BUTTON}</button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="loginForm">
        <div className="formStuff">
          <div className="form-group">
            <label className="mdc-text-field mdc-text-field--outlined">
              <span className="mdc-notched-outline">
                <span className="mdc-notched-outline__leading"></span>
                <span className="mdc-notched-outline__notch">
                  <span className="mdc-floating-label" id="username">
                    {MESSAGES.USERNAME_LABEL}
                  </span>
                </span>
                <span className="mdc-notched-outline__trailing"></span>
              </span>
              <input 
                dir="ltr" 
                type="text" 
                style={{ fontFamily: 'VazirMatn UI' }} 
                className="mdc-text-field__input" 
                aria-labelledby="username" 
                value={email} 
                onChange={handleEmailChange}
                disabled={isLoading}
                autoComplete="username"
                required
              />
            </label>
          </div>

          <div className="form-group">
            <label className="mdc-text-field mdc-text-field--outlined">
              <span className="mdc-notched-outline">
                <span className="mdc-notched-outline__leading"></span>
                <span className="mdc-notched-outline__notch">
                  <span className="mdc-floating-label" id="password">
                    {MESSAGES.PASSWORD_LABEL}
                  </span>
                </span>
                <span className="mdc-notched-outline__trailing"></span>
              </span>
              <input 
                dir="ltr" 
                id="password"
                type={showPassword ? 'text' : 'password'} 
                style={{ fontFamily: 'VazirMatn UI' }} 
                className="mdc-text-field__input" 
                aria-labelledby="password" 
                value={password} 
                onChange={handlePasswordChange}
                disabled={isLoading}
                autoComplete="current-password"
                required
              />
              {password && (
                <button
                  type="button"
                  className="eye-icon"
                  onClick={togglePasswordVisibility}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  disabled={isLoading}
                >
                  <FontAwesomeIcon icon={showPassword ? faEye : faEyeSlash} />
                </button>
              )}
            </label>
          </div>

          <div id="inputPreview" dir="ltr">
            <span className='vazir checkboxText'>{MESSAGES.REMEMBER_ME}</span>
            <input 
              name="rememberMe" 
              id="demo_opt_1" 
              type="checkbox" 
              className="css-checkbox" 
              ref={rememberMeRef}
              disabled={isLoading}
            />
            <label className='csshide' htmlFor="demo_opt_1">Remember Me</label>
          </div>

          <button 
            className="loginButton" 
            disabled={isLoading || !email.trim() || !password.trim()}
            type="submit"
          >
            {isLoading ? (
              <BeatLoader
                color="#ffffff"
                loading={isLoading}
                size={14}
                aria-label="Loading Spinner"
                data-testid="loader"
                className="loaderbeat"
              />
            ) : (
              MESSAGES.LOGIN_BUTTON
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default Login;