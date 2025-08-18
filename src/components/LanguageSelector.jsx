import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import '../assets/css/languageselector.css';
import { fetchWithAuth } from "./fetchjwt.js";

const TABS = {
  SOURCE: 'source',
  TARGET: 'target'
};

const LABELS = {
  SELECT_LANGUAGE: 'انتخاب زبان',
  SOURCE_LANGUAGE: 'زبان مبدا',
  TARGET_LANGUAGE: 'زبان مقصد',
  SELECT_SOURCE_FIRST: 'ابتدا زبان مبدا را انتخاب کنید'
};

const LanguageSelector = ({ 
  onLanguageSelect, 
  initialSource = null, 
  initialTarget = null, 
  disabled = false 
}) => {
  const [languages, setLanguages] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState(TABS.SOURCE);
  const [sourceLanguage, setSourceLanguage] = useState(initialSource);
  const [targetLanguage, setTargetLanguage] = useState(initialTarget);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const popupRef = useRef(null);

  const fetchLanguages = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await fetchWithAuth(`${import.meta.env.VITE_API_URL}/translate/languages/`);
      
      if (!response.ok) {
        throw new Error(`Failed to fetch languages: ${response.status}`);
      }
      
      const data = await response.json();
      setLanguages(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching languages:', error);
      setError(error.message);
      setLanguages([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleClickOutside = useCallback((event) => {
    if (popupRef.current && !popupRef.current.contains(event.target)) {
      setIsOpen(false);
    }
  }, []);

  const resetSelection = useCallback(() => {
    setSourceLanguage(null);
    setTargetLanguage(null);
    setActiveTab(TABS.SOURCE);
  }, []);

  const handleLanguageSelect = useCallback((language) => {
    if (activeTab === TABS.SOURCE) {
      setTargetLanguage(null);
      setSourceLanguage(language);
      setActiveTab(TABS.TARGET);
      onLanguageSelect({ source: language, target: null });
    } else if (activeTab === TABS.TARGET) {
      if (language.id === sourceLanguage?.id) {
        return; // Prevent selecting same language as source
      }
      setTargetLanguage(language);
      setIsOpen(false);
      onLanguageSelect({ source: sourceLanguage, target: language });
    }
  }, [activeTab, sourceLanguage, onLanguageSelect]);

  const handleTabClick = useCallback((tab, event) => {
    event.preventDefault();
    if (tab === TABS.TARGET && !sourceLanguage) {
      return; // Prevent switching to target if no source selected
    }
    setActiveTab(tab);
  }, [sourceLanguage]);

  const handleButtonClick = useCallback(() => {
    if (disabled) return;
    
    setIsOpen(prev => {
      if (!prev) { // Opening the popup
        resetSelection();
      }
      return !prev;
    });
  }, [disabled, resetSelection]);

  const displayText = useMemo(() => {
    if (!sourceLanguage && !targetLanguage) return LABELS.SELECT_LANGUAGE;
    if (sourceLanguage && !targetLanguage) return `${sourceLanguage.name} to `;
    return `${sourceLanguage.name} to ${targetLanguage.name}`;
  }, [sourceLanguage, targetLanguage]);

  const filteredLanguages = useMemo(() => {
    return languages.filter(language => 
      !(activeTab === TABS.TARGET && sourceLanguage?.id === language.id)
    );
  }, [languages, activeTab, sourceLanguage]);

  const isLanguageSelected = useCallback((language) => {
    return (activeTab === TABS.SOURCE && sourceLanguage?.id === language.id) ||
           (activeTab === TABS.TARGET && targetLanguage?.id === language.id);
  }, [activeTab, sourceLanguage, targetLanguage]);

  useEffect(() => {
    fetchLanguages();
  }, [fetchLanguages]);

  useEffect(() => {
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [handleClickOutside]);

  useEffect(() => {
    setSourceLanguage(initialSource);
    setTargetLanguage(initialTarget);
  }, [initialSource, initialTarget]);

  if (error) {
    return (
      <div className="language-selector error">
        <button className="language-button" disabled>
          خطا در بارگزاری زبان‌ها
        </button>
      </div>
    );
  }

  return (
    <div 
      className={`language-selector ${disabled ? 'disabled' : ''}`} 
      ref={popupRef}
    >
      <button 
        className="language-button" 
        onClick={handleButtonClick} 
        disabled={disabled || isLoading}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
      >
        {isLoading ? 'در حال بارگزاری...' : displayText}
      </button>
      
      {isOpen && !isLoading && (
        <div className="language-popup" role="dialog" aria-label="انتخاب زبان">
          <div className="language-tabs" data-active-tab={activeTab}>
            <button 
              className={`tab ${activeTab === TABS.SOURCE ? 'active' : ''}`}
              onClick={(e) => handleTabClick(TABS.SOURCE, e)}
              role="tab"
              aria-selected={activeTab === TABS.SOURCE}
            >
              {LABELS.SOURCE_LANGUAGE}
            </button>
            <button 
              className={`tab ${activeTab === TABS.TARGET ? 'active' : ''}`}
              onClick={(e) => handleTabClick(TABS.TARGET, e)}
              aria-disabled={!sourceLanguage}
              title={!sourceLanguage ? LABELS.SELECT_SOURCE_FIRST : ""}
              role="tab"
              aria-selected={activeTab === TABS.TARGET}
            >
              {LABELS.TARGET_LANGUAGE}
            </button>
          </div>
          
          <div className="languages-list" role="listbox">
            {filteredLanguages.length === 0 ? (
              <div className="no-languages">زبانی یافت نشد</div>
            ) : (
              filteredLanguages.map((language) => (
                <div
                  key={language.id}
                  className={`language-item ${isLanguageSelected(language) ? 'selected' : ''}`}
                  onClick={() => handleLanguageSelect(language)}
                  role="option"
                  aria-selected={isLanguageSelected(language)}
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleLanguageSelect(language);
                    }
                  }}
                >
                  <span className="name">{language.name}</span>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default LanguageSelector;