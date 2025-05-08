import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Cookies from 'js-cookie';
import { useNavigate, Link } from 'react-router-dom';
import '../assets/css/dash.css';
import {fetchWithAuth} from './fetchjwt.js';
const Dashboard = () => {
  const [profileData, setProfileData] = useState(null);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const [chats, setChats] = useState([]);

  // you may ask why dashboard needs fetchlanguages,
  //  its cause verifying token's are valid or not
  useEffect(()=>{
  const fetchLanguages = async () => {

      try {
      const response = await fetchWithAuth(`${import.meta.env.VITE_API_URL}/translate/languages/`, {      });
      if (response.status === 401) {
        window.location.href = '/login';
        return;
      }
      
    } catch (error) {
      console.error('Error fetching languages:', error);
    }
  };
  fetchLanguages();
  fetchChats();
},[]);

const fetchChats = async () => {
  try {
    const response = await fetchWithAuth(`${import.meta.env.VITE_API_URL}/translate/items/`, {});
    const data = await response.json();
    
    // Transform the data to match our component's format
    const transformedChats = data
      .map(chat => {
        // const fromLanguage = languages.find(lang => lang.id === chat.from_language)?.name || 'Unknown';
        // const toLanguage = languages.find(lang => lang.id === chat.to_language)?.name || 'Unknown';
        
        return {
          id: chat.id,
          input_text: chat.input_text,
          created_at: formatDate(chat.created_at),
          page: chat.page,
          // lastMessage: `${fromLanguage} to ${toLanguage}`,
          // fromLanguage: chat.from_language,
          // toLanguage: chat.to_language
        };
      })
      .sort((a, b) => b.id - a.id); // Sort in descending order (newest first)
    
    // Limit to the last 15 items
    const limitedChats = transformedChats.slice(0, 15);
    setChats(limitedChats);
  } catch (error) {
    console.error('Error fetching chats:', error);
  }
};

const formatDate = (dateString) => {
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
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const day = date.getDate();
    const month = months[date.getMonth()];
    
    // Add ordinal suffix
    const ordinal = (d) => {
      if (d > 3 && d < 21) return 'th';
      switch (d % 10) {
        case 1: return 'st';
        case 2: return 'nd';
        case 3: return 'rd';
        default: return 'th';
      }
    };
    
    return `${month} ${day}${ordinal(day)}, ${time}`;
  }
};

  const RecentPageItem = ({ name, date, page }) => {
    // Generate a random height between 100px and 200px
    
    
    return (
      <Link to={`/translate/page/${page}`} className="page-item">
        <div className="page">
          <b className="ptitle">{name}</b>
          <i className="creat">{date}</i>
        </div>
      </Link>
    )
  }


  const handleLogout = () => {
    // Cookies.remove('access_token');
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    sessionStorage.removeItem("access_token");
    sessionStorage.removeItem("refresh_token");
    navigate('/login');
  };

  if (error) {
    return (
      <div className="dashboard-container">
        <p className="error-message">Error: {error}</p>
      </div>
    );
  }

  // if (!profileData) {
  //   return (
  //     <div className="dashboard-container">
  //       <p className="loading-message">Loading...</p>
  //     </div>
  //   );
  // }

  return (
    // <div className="dashboard-container">
    //   <div className="profile-card">
    //     <div className="profile-grid">
    //       <div className="profile-image-container">
    //         <img
    //           src={profileData.photo}
    //           alt={profileData.name}
    //           className="profile-image"
    //         />
    //       </div>
    //       <div className="profile-info">
    //         <h1 className="profile-name">{profileData.name}</h1>
    //         <p className="profile-detail">
    //           Personal Code: {profileData['personal code']}
    //         </p>
    //         <p className="profile-detail">
    //           Language: {profileData.language}
    //         </p>
    //         <p className="profile-detail">
    //           Last Login: {profileData['last login']}
    //         </p>
            
  <div className="dashboard">
    <div className="info-container">
      <div className="west">
        {/* https://img.freepik.com/premium-photo/picture-cheerful-young-man-dressed-black-t-shirt-standing-white-background-holding-laptop-computer-look-camera_171337-86478.jpg */}
        <img src="/assets/sampledude.avif" className="user-photo" alt="" />
      </div>
      <div className="east">
        <div className="rows row1">

          <span className='namefield even'>نام: </span> 
          <span className="namearea odd">کیومرث شهبازی</span>

        </div>
        <div className="rows row2">
          <span className="positionfield even">نقش: </span>
          <span className="positionarea odd">کاربر ویژه</span>
        </div>
        <div className="rows row3">
          <span className="personalfield even">کد پرسنلی: </span>
          <span className="personalarea odd">1369***10</span>
        </div>

        <div className="rows row4">
          <span className="lastloginfield even">اخرین ورود: </span>
          <span className="lastloginarea odd">سه شنبه 25 بهمن</span>
        </div>
        <div className="butts">

        <Link to="/translate">
          <button>
            بخش ترجمه
          </button>
        </Link>
        <Link to="/files">
          <button>
            فایل ها
          </button>
        </Link>
        <Link to="/" onClick={handleLogout}>
          <button>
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
      
      {chats.map((item, index) => (
        <RecentPageItem key={index} name={item.input_text} date={item.created_at} page={item.page} />
      ))}
      {/* {chats.toString()} */}
    </div>
  </div>
    </div>
    
    
    
    // <div className='simple-dash'>
            //   <Link to="/translate" className="translate-link">
            //     Go to Translation Chat
            //   </Link>
            //   <button className='logout-btn' onClick={handleLogout}>
            //     Logout
            //   </button>
            // </div>
    //         <button onClick={handleLogout} className="logout-button">
    //           Logout
    //         </button>
    //       </div>
    //     </div>
    //   </div>
    // </div>
  );
};

export default Dashboard;