import React, { useState, useEffect, useRef } from 'react';
import '../assets/css/languageselector.css';
import {fetchWithAuth} from "./fetchjwt.js";
const LanguageSelector = ({ onLanguageSelect, initialSource, initialTarget, disabled }) => {
  const [languages, setLanguages] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('source');
  const [sourceLanguage, setSourceLanguage] = useState(initialSource);
  const [targetLanguage, setTargetLanguage] = useState(initialTarget);
  const popupRef = useRef(null);

  useEffect(() => {
    const fetchLanguages = async () => {
      try {
        // const accessToken = document.cookie
        //   .split('; ')
        //   .find(row => row.startsWith('access_token='))
        //   ?.split('=')[1];

        const response = await fetchWithAuth(`${import.meta.env.VITE_API_URL}/translate/languages/`, {
          // headers: {
          //   'Authorization': `Bearer ${accessToken}`
          // }
        });
        const data = await response.json();
        setLanguages(data);
      } catch (error) {
        console.error('Error fetching languages:', error);
      }
    };

    fetchLanguages();
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (popupRef.current && !popupRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    setSourceLanguage(initialSource);
    setTargetLanguage(initialTarget);
  }, [initialSource, initialTarget]);

  const handleLanguageSelect = (language) => {
    console.log('Selecting language:', language);
    console.log('Current tab:', activeTab);
    console.log('Source language:', sourceLanguage);
    console.log('Target language:', targetLanguage);

    if (activeTab === 'source') {
      // Clear both languages when selecting source
      setTargetLanguage(null);
      setSourceLanguage(language);
      setActiveTab('target');
      onLanguageSelect({ source: language, target: null });
    } else if (activeTab === 'target') {
      if (language.id === sourceLanguage?.id) {
        return; // Prevent selecting same language as source
      }
      setTargetLanguage(language);
      setIsOpen(false);
      onLanguageSelect({ source: sourceLanguage, target: language });
    }
  };

  const getDisplayText = () => {
    if (!sourceLanguage && !targetLanguage) return 'انتخاب زبان';
    if (sourceLanguage && !targetLanguage) return `${sourceLanguage.name} to `;
    return `${sourceLanguage.name} to ${targetLanguage.name}`;
  };

  const handleButtonClick = () => {
    setIsOpen(!isOpen);
    if (!isOpen) {  // Only clear when opening
      setSourceLanguage(null);
      setTargetLanguage(null);
      setActiveTab('source');
    }
  };

  return (
    <div className={`language-selector ${disabled ? 'disabled' : ''}`} ref={popupRef} disabled={disabled}>
      <button className="language-button" onClick={handleButtonClick} disabled={disabled}>
        {getDisplayText()}
      </button>
      {isOpen && (
        <div className="language-popup">
          <div className="language-tabs" data-active-tab={activeTab}>
            <button 
              className={`tab ${activeTab === 'source' ? 'active' : ''}`}
              onClick={(e) => {
                e.preventDefault();
                setActiveTab('source');
              }}
            >
              زبان مبدا
            </button>
            <button 
              className={`tab ${activeTab === 'target' ? 'active' : ''}`}
              onClick={(e) => {
                e.preventDefault();
                if (sourceLanguage) {
                  setActiveTab('target');
                }
              }}
              aria-disabled={!sourceLanguage}
              title={!sourceLanguage ? "ابتدا زبان مبدا را انتخاب کنید" : ""}
            >
              زبان مقصد
            </button>
          </div>
          <div className="languages-list">
            {languages
              .filter(language => 
                // When in target tab, hide the selected source language
                !(activeTab === 'target' && sourceLanguage?.id === language.id)
              )
              .map((language) => (
                <div
                  key={language.id}
                  className={`language-item ${
                    (activeTab === 'source' && sourceLanguage?.id === language.id) ||
                    (activeTab === 'target' && targetLanguage?.id === language.id)
                      ? 'selected'
                      : ''
                  }`}
                  onClick={() => handleLanguageSelect(language)}
                >
                  <span className="name">{language.name}</span>
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default LanguageSelector;
