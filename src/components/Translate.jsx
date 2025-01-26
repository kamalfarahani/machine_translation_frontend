import React, { useState, useEffect, useRef } from 'react';
import '../assets/css/translate.css';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faAnglesLeft, faAnglesRight, faRotate, faBars, faXmark, faHome } from '@fortawesome/free-solid-svg-icons';
import MessageCard from './MessageCard';
import TranslateSplash from './TranslateSplash';
import LanguageSelector from './LanguageSelector';
import { transformTranslationResponse, formatMessagesForDisplay } from '../adapters/TranslationAdapter';

const RecentChatItem = ({ name, lastMessage, timestamp, onClick }) => {
  return (
    <div className="recent-chat-item" onClick={onClick}>
      <div className="topBar">

       <div className="chatName">{name}</div>
      </div>

      <div className="buttBar">

       <div className="chatTime">{timestamp}</div>
       <div className="chatLang" dir="auto">{lastMessage}</div>
      </div>
    </div>
  );
};

const Translate = () => {
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [inputMessage, setInputMessage] = useState('');
  const [isMenuCollapsed, setIsMenuCollapsed] = useState(false);
  const [recentChats, setRecentChats] = useState([]);
  const [selectedChat, setSelectedChat] = useState(null);
  const [sourceLanguage, setSourceLanguage] = useState(null);
  const [targetLanguage, setTargetLanguage] = useState(null);
  const [languages, setLanguages] = useState([]);
  const [pendingId, setPendingId] = useState(null);
  const chatContainerRef = useRef(null);

  const scrollToBottom = () => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const fetchChatMessages = async (pageId) => {
    setIsLoading(true);
    setError(null);
    try {
      const accessToken = document.cookie
        .split('; ')
        .find(row => row.startsWith('access_token='))
        ?.split('=')[1];

      const response = await fetch(`${import.meta.env.VITE_API_URL}/translate/pages/${pageId}/items/`, {
        headers: {
          'Authorization': `Bearer ${accessToken}`
        }
      });
      const data = await response.json();
      
      if (response.ok) {
        const transformedData = transformTranslationResponse(data);
        console.log(transformedData);
        const displayMessages = formatMessagesForDisplay(transformedData);
        // Sort messages by ID
        const sortedMessages = displayMessages.sort((a, b) => a.id - b.id);
        setMessages(sortedMessages);
      } else {
        setError('Failed to load translations');
      }
    } catch (err) {
      setError('Error fetching translations');
      console.error('Error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleChatClick = (chat) => {
    setSelectedChat(chat);
    fetchChatMessages(chat.chat_id);
  };

  const fetchLanguages = async () => {
    try {
      const accessToken = document.cookie
        .split('; ')
        .find(row => row.startsWith('access_token='))
        ?.split('=')[1];

      const response = await fetch(`${import.meta.env.VITE_API_URL}/translate/languages/`, {
        headers: {
          'Authorization': `Bearer ${accessToken}`
        }
      });
      const data = await response.json();
      setLanguages(data);
    } catch (error) {
      console.error('Error fetching languages:', error);
    }
  };

  useEffect(() => {
    fetchLanguages();
  }, []);

  useEffect(() => {
    const fetchChats = async () => {
      try {
        const accessToken = document.cookie
          .split('; ')
          .find(row => row.startsWith('access_token='))
          ?.split('=')[1];

        const response = await fetch(`${import.meta.env.VITE_API_URL}/translate/pages/`, {
          headers: {
            'Authorization': `Bearer ${accessToken}`
          }
        });
        const data = await response.json();
        
        // Transform the data to match our component's format
        const transformedChats = data.map(chat => {
          const fromLanguage = languages.find(lang => lang.id === chat.from_language)?.name || 'Unknown';
          const toLanguage = languages.find(lang => lang.id === chat.to_language)?.name || 'Unknown';
          
          return {
            id: chat.id,
            chat_id: chat.id,
            name: chat.title,
            lastMessage: `${fromLanguage} to ${toLanguage}`,
            timestamp: formatDate(chat.created_at)
          };
        });
        
        setRecentChats(transformedChats);
      } catch (error) {
        console.error('Error fetching chats:', error);
      }
    };

    // Only fetch chats if we have languages loaded
    if (languages.length > 0) {
      fetchChats();
    }
  }, [languages]); 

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

  const requestTranslation = async (text) => {
    try {
      const accessToken = document.cookie
        .split('; ')
        .find(row => row.startsWith('access_token='))
        ?.split('=')[1];

      const response = await fetch(`${import.meta.env.VITE_API_URL}/translate/items/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`
        },
        body: JSON.stringify({
          input_text: text,
          page: selectedChat.id
        }),
      });

      if (!response.ok) {
        throw new Error('Translation request failed');
      }

      const data = await response.json();
      setPendingId(data.id);
    } catch (error) {
      setError('Failed to send translation request');
      console.error('Translation request error:', error);
    }
  };

  useEffect(() => {
    let intervalId;

    if (pendingId) {
      let attempts = 0;
      const maxAttempts = 50;
      
      intervalId = setInterval(async () => {
        attempts++;
        if (attempts >= maxAttempts) {
          clearInterval(intervalId);
          setPendingId(null);
          setMessages(prevMessages => {
            // Check if we already have this message
            if (prevMessages.some(m => m.id === pendingId * 2)) {
              return prevMessages;
            }
            return [
              ...prevMessages,
              {
                id: pendingId * 2, // Consistent with TranslationAdapter scheme
                sender: 'Assistant',
                message: "زمان درخواست به پایان رسید. لطفا دوباره تلاش کنید."
              }
            ];
          });
          return;
        }

        try {
          const accessToken = document.cookie
            .split('; ')
            .find(row => row.startsWith('access_token='))
            ?.split('=')[1];

          const response = await fetch(`${import.meta.env.VITE_API_URL}/translate/items/${pendingId}`, {
            headers: {
              'Authorization': `Bearer ${accessToken}`
            }
          });
          if (!response.ok) {
            throw new Error('Failed to fetch translation status');
          }

          const data = await response.json();
          if (data.status === 'SUCCESS' ) {
            clearInterval(intervalId);
            setMessages(prevMessages => {
              // Check if we already have this message
              if (prevMessages.some(m => m.id === pendingId * 2)) {
                return prevMessages;
              }
              return [
                ...prevMessages,
                {
                  id: pendingId * 2, // Consistent with TranslationAdapter scheme
                  sender: 'Assistant',
                  message: data.output_text
                }
              ];
            });
            setPendingId(null);
          } else if(data.status === 'FAILED') {
            clearInterval(intervalId);
            setMessages(prevMessages => {
              // Check if we already have this message
              if (prevMessages.some(m => m.id === pendingId * 2)) {
                return prevMessages;
              }
              return [
                ...prevMessages,
                {
                  id: pendingId * 2, // Consistent with TranslationAdapter scheme
                  sender: 'Assistant',
                  message: "ترجمه با شکست مواجه شد."
                }
              ];
            });
            setPendingId(null);
          }
        } catch (error) {
          console.error('Translation polling error:', error);
          clearInterval(intervalId);
          setPendingId(null);
        }
      }, 1000);
    }

    return () => {
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, [pendingId]);

  const handleSendMessage = async () => {
    if (inputMessage.trim()) {
      const lastMessageId = messages.length > 0 
        ? Math.ceil(Math.max(...messages.map(m => m.id)) / 2)
        : 0;
      const newMessageId = lastMessageId + 1;
      
      setMessages([
        ...messages,
        {
          id: newMessageId * 2 - 1, // Consistent with TranslationAdapter scheme
          sender: 'you',
          message: inputMessage
        },
      ]);
      await requestTranslation(inputMessage.trim());
      setInputMessage('');
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSendMessage();
    }
  };

  const handleLanguageSelect = ({ source, target }) => {
    setSourceLanguage(source);
    setTargetLanguage(target);
  };

  const handleLanguageSwap = () => {
    if (sourceLanguage && targetLanguage) {
      const temp = sourceLanguage;
      setSourceLanguage(targetLanguage);
      setTargetLanguage(temp);
      // console.log("src: "+sourceLanguage.name + " t: "+targetLanguage.name);
    }
  };

  return (
    <div className="translate-page">

    <div className="translate-container">
      <div className="chat-section">
        <div className="chat-messages" ref={chatContainerRef}>
          {selectedChat === null ? (
            <TranslateSplash />
          ) : isLoading ? (
            <div>Loading...</div>
          ) : error ? (
            <div>Error: {error}</div>
          ) : (
            <>
              {messages.map((msg, index) => (
                <MessageCard
                  key={msg.id}
                  message={msg.message}
                  sender={msg.sender}
                  chatId={selectedChat?.chat_id}
                  messageId={msg.id}
                  isLastMessage={index === messages.length - 1 && !pendingId}
                />
              ))}
              {pendingId && (
                <MessageCard
                  key="pending"
                  message="در حال ترجمه..."
                  sender="Assistant"
                  chatId={selectedChat?.chat_id}
                  messageId="pending"
                  isLastMessage={true}
                />
              )}
            </>
          )}
        </div>
        <div className="chat-input">
          <input
            type="text"
            dir="auto"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="...متن خود را وارد نمایید"
          />
          <div className="second-row" dir="ltr">
            <div className="west">
              {/* <button className='changeLanguage'> */}
                <LanguageSelector 
                className="languageChanger"
                  onLanguageSelect={handleLanguageSelect}
                  initialSource={sourceLanguage}
                  initialTarget={targetLanguage}
                />
              {/* </button> */}
              <button className="fastChange" onClick={handleLanguageSwap} title="تغییر جهت ترجمه">
                <FontAwesomeIcon icon={faRotate} />
              </button>

            </div>
            <button className="translateButton" onClick={handleSendMessage}>ترجمه</button>
          </div>
        </div>
      </div>
      <div className={`side-menu ${isMenuCollapsed ? 'collapsed' : ''}`}>
        <button 
          className="collapse-btn"
          onClick={() => setIsMenuCollapsed(!isMenuCollapsed)}
        >
          <FontAwesomeIcon icon={isMenuCollapsed ? faBars : faXmark} />
        </button>

        <button className="profile-button"><img src="https://img.icons8.com/ios-filled/50/000000/user-male-circle.png" alt="" /></button>
        <button className="home-button"><FontAwesomeIcon icon={faHome} /></button>
        
        <hr />
        <div className="recent-chats">
          {recentChats.map((chat) => (
            <RecentChatItem
              key={chat.id}
              name={chat.name}
              timestamp={chat.timestamp}
              lastMessage={chat.lastMessage}
              onClick={() => handleChatClick(chat)}
            />
          ))}
        </div>
      </div>
    </div>
    </div>
  );
};

export default Translate;
