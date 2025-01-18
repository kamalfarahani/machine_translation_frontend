import React, { useState, useEffect, useRef } from 'react';
import '../assets/css/translate.css';
import '../assets/css/messagecard.css';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCopy, faThumbsUp, faThumbsDown } from '@fortawesome/free-solid-svg-icons';

const MessageCard = ({ message, sender, chatId, messageId, isLastMessage }) => {
  const [showMenu, setShowMenu] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setShowMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleContextMenu = (e) => {
    e.preventDefault();
    setShowMenu(!showMenu);
  };

  const handleOptionClick = (option) => {
    switch(option) {
      case 'copy':
        navigator.clipboard.writeText(message);
        break;
      case 'good':
        // Handle good feedback
        break;
      case 'bad':
        // Handle bad feedback
        break;
    }
    setShowMenu(false);
  };

  return (
    <div 
      className={`message-card ${sender.toLowerCase() === "you" ? 'sent' : 'received'} ${isLastMessage ? 'last-message' : ''}`}
      data-chat-id={chatId}
      data-message-id={messageId}
    >
      {/* <div className="message-sender">{sender}</div> */}
      <div className="message-content">{message}</div>
      {messageId !== "welcome-msg" && (
        <div 
          className={`message-options ${sender.toLowerCase() === "you" ? 'left' : 'right'}`}
          onClick={handleContextMenu}
          ref={menuRef}
          style={{ 
            position: 'relative',
            cursor: 'pointer',
            padding: '5px',
            float: sender.toLowerCase() === "you" ? 'left' : 'right'
          }}
        >
          ⋮
          {showMenu && (
            <div className="message-menu">
              <div 
                onClick={() => handleOptionClick('copy')}
                style={{ padding: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}
              >
                <FontAwesomeIcon icon={faCopy} /> رونوشت
              </div>
              {sender.toLowerCase() !== "you" && (
                <>
                  <div 
                    onClick={() => handleOptionClick('good')}
                    style={{ padding: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}
                  >
                    <FontAwesomeIcon icon={faThumbsUp} /> خوب بود
                  </div>
                  <div 
                    onClick={() => handleOptionClick('bad')}
                    style={{ padding: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}
                  >
                    <FontAwesomeIcon icon={faThumbsDown} /> بد بود
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default MessageCard;
