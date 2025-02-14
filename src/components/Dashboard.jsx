import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Cookies from 'js-cookie';
import { useNavigate, Link } from 'react-router-dom';
import '../assets/css/dashboard.css';
import {fetchWithAuth} from './fetchjwt.js';
const Dashboard = () => {
  const [profileData, setProfileData] = useState(null);
  const [error, setError] = useState(null);
  const navigate = useNavigate();


  // you may ask why dashboard needs fetchlanguages,
  //  its cause verifying token's are valid or not
  useEffect(()=>{
  const fetchLanguages = async () => {

      try {
        // const accessToken = document.cookie
        // .split('; ')
        // .find(row => row.startsWith('access_token='))
        // ?.split('=')[1];

      const response = await fetchWithAuth(`${import.meta.env.VITE_API_URL}/translate/languages/`, {
        // headers: {
        //   'Authorization': `Bearer ${accessToken}`
        // }
      });
      if (response.status === 401) {
        window.location.href = '/login';
        return;
      }
      
    } catch (error) {
      console.error('Error fetching languages:', error);
    }
  };
  fetchLanguages();
},[]);

  // useEffect(() => {
  //   const fetchProfileData = async () => {
  //     try {
  //       const accessToken = Cookies.get('access_token');
  //       if (!accessToken) {
  //         navigate('/login');
  //         return;
  //       }

  //       const response = await axios.get(`${import.meta.env.VITE_API_URL}/profile`, {
  //         headers: {
  //           'Authorization': `Bearer ${accessToken}`
  //         }
  //       });

  //       setProfileData(response.data);
  //     } catch (err) {
  //       setError(err.message);
  //       if (err.response?.status === 401) {
  //         navigate('/login');
  //       }
  //     }
  //   };

  //   fetchProfileData();
  // }, [navigate]);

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
            <div className='simple-dash'>
              <Link to="/translate" className="translate-link">
                Go to Translation Chat
              </Link>
              <button className='logout-btn' onClick={handleLogout}>
                Logout
              </button>
            </div>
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