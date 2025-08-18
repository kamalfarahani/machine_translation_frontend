import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faLanguage, faFile, faArrowRightFromBracket } from '@fortawesome/free-solid-svg-icons';
import '../assets/css/dash.css';
import { fetchWithAuth } from './fetchjwt.js';
const RECENT_CHATS_LIMIT = 15;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const Dashboard = () => {
  const [error, setError] = useState(null);
  const [chats, setChats] = useState([]);
  const [itemsLimit, setItemsLimit] = useState(9); // Default to 9 items (3 columns)
  const navigate = useNavigate();

  const formatDate = useCallback((dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);
    
    const isToday = date.toDateString() === now.toDateString();
    const isYesterday = date.toDateString() === yesterday.toDateString();
    
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    const time = `${hours}:${minutes}`;
    
    if (isToday) {
      return `Today, ${time}`;
    } else if (isYesterday) {
      return `Yesterday, ${time}`;
    } else {
      const day = date.getDate();
      const month = MONTHS[date.getMonth()];
      
      const getOrdinalSuffix = (d) => {
        if (d > 3 && d < 21) return 'th';
        switch (d % 10) {
          case 1: return 'st';
          case 2: return 'nd';
          case 3: return 'rd';
          default: return 'th';
        }
      };
      
      return `${month} ${day}${getOrdinalSuffix(day)}, ${time}`;
    }
  }, []);

  const validateToken = useCallback(async () => {
    try {
      const response = await fetchWithAuth(`${import.meta.env.VITE_API_URL}/translate/languages/`);
      if (response.status === 401) {
        navigate('/login');
      }
    } catch (error) {
      console.error('Error validating token:', error);
    }
  }, [navigate]);

  const fetchChats = useCallback(async () => {
    try {
      const response = await fetchWithAuth(`${import.meta.env.VITE_API_URL}/translate/items/`);
      const data = await response.json();
      
      const transformedChats = data
        .map(chat => ({
          id: chat.id,
          input_text: chat.input_text,
          created_at: formatDate(chat.created_at),
          page: chat.page
        }))
        .sort((a, b) => b.id - a.id)
        .slice(0, RECENT_CHATS_LIMIT);
      
      setChats(transformedChats);
    } catch (error) {
      console.error('Error fetching chats:', error);
      setError('Failed to load recent translations');
    }
  }, [formatDate]);

  const handleLogout = useCallback(() => {
    const removeTokens = () => {
      ['access_token', 'refresh_token'].forEach(token => {
        localStorage.removeItem(token);
        sessionStorage.removeItem(token);
      });
    };
    
    removeTokens();
    navigate('/login');
  }, [navigate]);

  useEffect(() => {
    validateToken();
    fetchChats();
  }, [validateToken, fetchChats]);

  // Update items limit based on screen size
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 1000) {
        // 2 columns layout
        setItemsLimit(6);
      } else {
        // 3 columns layout
        setItemsLimit(9);
      }
    };

    // Set initial value
    handleResize();

    // Add event listener
    window.addEventListener('resize', handleResize);

    // Cleanup
    return () => window.removeEventListener('resize', handleResize);
  }, []);

const RecentPageItem = ({ name, date, page }) => (
    <Link to={`/translate/page/${page}`} className="page-item">
      <div className="page">
        <b className="ptitle">{name}</b>
        <i className="creat">{date}</i>
      </div>
    </Link>
  );

  if (error) {
    return (
      <div className="dashboard-container">
        <p className="error-message">Error: {error}</p>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <div className="info-container">
        <div className="west">
          <img src="/assets/user.png" className="user-photo" alt="User avatar" />
        </div>
        <div className="east">
          <div className="rows row1">
            <span className='namefield even'>نام: </span> 
            <span className="namearea odd">مترجم</span>
          </div>
          <div className="rows row2">
            <span className="positionfield even">نقش: </span>
            <span className="positionarea odd">کاربر ویژه</span>
          </div>
          <div className="rows row3">
            <span className="personalfield even">کد پرسنلی: </span>
            <span className="personalarea odd">1369***10</span>
          </div>
          {/* <div className="rows row4">
            <span className="lastloginfield even">اخرین ورود: </span>
            <span className="lastloginarea odd">سه شنبه 25 بهمن</span>
          </div> */}
          <div className="butts">
            <Link to="/translate">
              <button>
                <FontAwesomeIcon icon={faLanguage} />
                بخش ترجمه
              </button>
            </Link>
            <Link to="/files">
              <button>
                <FontAwesomeIcon icon={faFile} />
                فایل ها
              </button>
            </Link>
            <Link to="/" onClick={handleLogout}>
              <button>
                <FontAwesomeIcon icon={faArrowRightFromBracket} />
                خروج از حساب
              </button>
            </Link>
          </div>
        </div>
      </div>
      <div className="wrapper">
        <div className="latestData">
          آخرین ترجمه ها: 
        </div>
        <div className="data-container">
          {chats.length > 0 ? (
            chats.slice(0, itemsLimit).map((item) => (
              <RecentPageItem 
                key={item.id} 
                name={item.input_text} 
                date={item.created_at} 
                page={item.page} 
              />
            ))
          ) : (
            <div className="no-translations">
              <p>هنوز ترجمه‌ای انجام نشده است</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;