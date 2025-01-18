import React, { useState, useEffect, useRef } from 'react';
import '../assets/css/translate.css';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faAnglesLeft, faAnglesRight, faRotate, faBars, faXmark, faHome } from '@fortawesome/free-solid-svg-icons';
import MessageCard from './MessageCard';
import TranslateSplash from './TranslateSplash';
import LanguageSelector from './LanguageSelector';

const RecentChatItem = ({ name, lastMessage, timestamp, onClick }) => {
  return (
    <div className="recent-chat-item" onClick={onClick}>
      <div className="topBar">

      <div className="recent-chat-name">{name}</div>
      <div className="recent-chat-time">{timestamp}</div>
      </div>
      <div className="recent-chat-preview" dir="auto">{lastMessage}</div>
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
  const chatContainerRef = useRef(null);

  const scrollToBottom = () => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const fetchChatMessages = async (chatId) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/openchat?chat_id=${chatId}`);
      const data = await response.json();
      
      if (data.status === 'success') {
        setMessages(data.messages);
      } else {
        setError('Failed to load chat messages');
      }
    } catch (err) {
      setError('Error fetching chat messages');
      console.error('Error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleChatClick = (chat) => {
    setSelectedChat(chat);
    fetchChatMessages(chat.chat_id);
  };

  useEffect(() => {
    const fetchChats = async () => {
      try {
        const response = await fetch(import.meta.env.VITE_API_URL + '/chats');
        const data = await response.json();
        
        // Transform the data to match our component's format
        const transformedChats = Object.entries(data).map(([index, chat]) => ({
          id: parseInt(index),
          chat_id: chat.chat_id,
          name: chat.title,
          lastMessage: chat.latest,
          timestamp: chat.timestamp
        }));
        
        setRecentChats(transformedChats);
      } catch (error) {
        console.error('Error fetching chats:', error);
      }
    };

    fetchChats();
  }, []);

  const handleSendMessage = () => {
    if (inputMessage.trim()) {
      setMessages([
        ...messages,
        {
          id: messages.length + 1,
          sender: 'you',
          message: inputMessage
        },
      ]);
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
            messages.map((msg, index) => (
              <MessageCard
                key={msg.id}
                message={msg.message}
                sender={msg.sender}
                chatId={selectedChat?.chat_id}
                messageId={msg.id}
                isLastMessage={index === messages.length - 1}
              />
            ))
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
