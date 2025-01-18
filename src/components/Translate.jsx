import React, { useState } from 'react';
import '../assets/css/translate.css';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faAnglesLeft, faAnglesRight, faRotate, faBars, faXmark, faHome } from '@fortawesome/free-solid-svg-icons';

const MessageCard = ({ message, sender }) => {
  return (
    <div className={`message-card ${sender=="You" ? 'sent' : 'received'}`}>
      {/* <div className="message-sender">{sender}</div> */}
      <div className="message-content">{message}</div>
    </div>
  );
};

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
  const [messages, setMessages] = useState([
    { id: 1, sender: 'You', message: 'Hello! How are you?'},
    { id: 2, sender: 'Assistant', message: 'I\'m doing great! How can I help you today?' },
    { id: 3, sender: 'You', message: 'Can you help me translate something to Spanish?' },
  ]);

  const [inputMessage, setInputMessage] = useState('');
  const [isMenuCollapsed, setIsMenuCollapsed] = useState(false);

  const recentChats = [
    { id: 1, name: 'Spanish Translation', lastMessage: 'Can you help me translate...' ,timestamp: "1369-01-20"},
    { id: 2, name: 'French Practice', lastMessage: 'Bonjour! Comment allez-vous?', timestamp: "1400-10-25" },
    { id: 3, name: 'German Lessons', lastMessage: 'Danke schön!', timestamp: "1403-12-31" },
  ];

  const handleSendMessage = () => {
    if (inputMessage.trim()) {
      setMessages([
        ...messages,
        {
          id: messages.length + 1,
          sender: 'You',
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

  return (
    <div className="translate-page">

    <div className="translate-container">
      <div className="chat-section">
        <div className="chat-messages">
          {messages.map((msg) => (
            <MessageCard
              key={msg.id}
              message={msg.message}
              sender={msg.sender}
            />
          ))}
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
              <button className='changeLanguage'>فارسی به انگلیسی</button>
              <button className="fastChange"><FontAwesomeIcon icon={faRotate} /></button>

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
              onClick={() => {}}
            />
          ))}
        </div>
      </div>
    </div>
    </div>
  );
};

export default Translate;
