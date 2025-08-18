import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCopy, faThumbsUp, faThumbsDown, faTrash, faRotate } from '@fortawesome/free-solid-svg-icons';
import Swal from 'sweetalert2';

import '../assets/css/translate.css';
import '../assets/css/messagecard.css';
import { fetchWithAuth } from './fetchjwt.js';
import { NotSoRandomAnimation } from './AnimationHandler';

const MESSAGE_STATUS = {
  PENDING: 'PENDING',
  DELETED: 'DELETED',
  FAILED: 'FAILED'
};

const SENDER_TYPES = {
  YOU: 'You',
  ASSISTANT: 'Assistant'
};

const REACTION_TYPES = {
  LIKE: 'LIKE',
  DISLIKE: 'DISLIKE'
};

const MENU_OPTIONS = {
  COPY: 'copy',
  DELETE: 'delete',
  GOOD: 'good',
  BAD: 'bad',
  RETRANSLATE: 'retranslate'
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
  },
  confirmation: {
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#3085d6',
    cancelButtonColor: '#d33',
    cancelButtonText: 'انصراف',
    customClass: {
      title: 'swal-persian',
      content: 'swal-persian',
      popup: 'swal-persian'
    }
  }
};

const MESSAGES = {
  TRANSLATING: 'در حال ترجمه',
  FEEDBACK_SENT: 'بازخورد ارسال شد',
  FEEDBACK_ERROR: 'خطا در ارسال بازخورد',
  DELETE_CONFIRM_TITLE: 'آیا مطمئن هستید؟',
  DELETE_CONFIRM_TEXT: 'این پیام حذف خواهد شد!',
  DELETE_CONFIRM_BUTTON: 'بله، حذف کن!',
  DELETE_SUCCESS: 'پیام با موفقیت حذف شد',
  DELETE_ERROR: 'خطا در حذف پیام',
  TRY_AGAIN: 'لطفا مجددا تلاش کنید',
  COPY: 'رونوشت',
  GOOD: 'خوب بود',
  BAD: 'بد بود',
  RETRANSLATE: 'ترجمه مجدد',
  DELETE: 'پاک کردن'
};

const MessageCard = ({ 
  message, 
  sender, 
  chatId, 
  messageId, 
  isLastMessage = false, 
  onDelete, 
  status, 
  requestTranslation, 
  handlePendingMessage 
}) => {
  const [showMenu, setShowMenu] = useState(false);
  const menuRef = useRef(null);

  // Memoize values that were previously computed after the early return
  const isYou = useMemo(() => sender.toLowerCase() === 'you', [sender]);
  const isAssistant = useMemo(() => sender === SENDER_TYPES.ASSISTANT, [sender]);
  const isPending = useMemo(() => status === MESSAGE_STATUS.PENDING, [status]);
  const isWelcomeMessage = useMemo(() => messageId === "welcome-msg", [messageId]);
  
  // Memoize message ID calculation
  const getMessageApiId = useCallback(() => {
    if (isAssistant) {
      return messageId / 2;
    }
    return (messageId + 1) / 2;
  }, [messageId, isAssistant]);
  
  // Memoize display message
  const displayMessage = useMemo(() => {
    if (isPending && isAssistant) {
      return MESSAGES.TRANSLATING;
    }
    if (status === MESSAGE_STATUS.FAILED && isAssistant) {
      return 'Translation failed';
    }
    return message;
  }, [message, isPending, isAssistant, status]);
  
  // Memoize alert function
  const showAlert = useCallback((config) => {
    return Swal.fire(config);
  }, []);
  
  // Memoize event handlers
  const handleClickOutside = useCallback((event) => {
    if (menuRef.current && !menuRef.current.contains(event.target)) {
      setShowMenu(false);
    }
  }, []);
  
  const handleContextMenu = useCallback((e) => {
    e.preventDefault();
    setShowMenu(prev => !prev);
  }, []);
  
  // Memoize all callback functions
  const sendReaction = useCallback(async (reactionType) => {
    try {
      const apiMessageId = getMessageApiId();
      const response = await fetchWithAuth(
        `${import.meta.env.VITE_API_URL}/translate/items/${apiMessageId}/react/`,
        {
          method: 'POST',
          body: JSON.stringify({ reaction: reactionType }),
        }
      );

      if (response.ok) {
        showAlert({
          ...SWAL_CONFIGS.success,
          title: MESSAGES.FEEDBACK_SENT
        });
      } else {
        throw new Error('Failed to send reaction');
      }
    } catch (error) {
      console.error('Error sending reaction:', error);
      showAlert({
        ...SWAL_CONFIGS.error,
        title: MESSAGES.FEEDBACK_ERROR
      });
    }
  }, [getMessageApiId, showAlert]);
  
  const copyToClipboard = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(message);
    } catch (error) {
      console.error('Failed to copy to clipboard:', error);
    }
  }, [message]);
  
  const deleteMessage = useCallback(async () => {
    const result = await showAlert({
      ...SWAL_CONFIGS.confirmation,
      title: MESSAGES.DELETE_CONFIRM_TITLE,
      text: MESSAGES.DELETE_CONFIRM_TEXT,
      confirmButtonText: MESSAGES.DELETE_CONFIRM_BUTTON
    });

    if (!result.isConfirmed) return;

    try {
      const apiMessageId = getMessageApiId();
      const response = await fetchWithAuth(
        `${import.meta.env.VITE_API_URL}/translate/items/${apiMessageId}/`,
        { method: 'DELETE' }
      );

      if (response.ok) {
        showAlert({
          ...SWAL_CONFIGS.success,
          title: MESSAGES.DELETE_SUCCESS
        });
        onDelete(messageId, sender);
      } else {
        throw new Error('Failed to delete message');
      }
    } catch (error) {
      console.error('Error deleting message:', error);
      showAlert({
        ...SWAL_CONFIGS.error,
        title: MESSAGES.DELETE_ERROR,
        text: MESSAGES.TRY_AGAIN
      });
    }
  }, [getMessageApiId, showAlert, onDelete, messageId, sender]);
  
  const retranslateMessage = useCallback(async () => {
    const apiMessageId = getMessageApiId();
    const success = await requestTranslation(apiMessageId, "retranslate");
    if (success) {
      handlePendingMessage(apiMessageId * 2, sender);
    }
  }, [getMessageApiId, requestTranslation, handlePendingMessage, sender]);
  
  const handleOptionClick = useCallback(async (option) => {
    switch (option) {
      case MENU_OPTIONS.COPY:
        await copyToClipboard();
        break;
      case MENU_OPTIONS.DELETE:
        await deleteMessage();
        break;
      case MENU_OPTIONS.GOOD:
        await sendReaction(REACTION_TYPES.LIKE);
        break;
      case MENU_OPTIONS.BAD:
        await sendReaction(REACTION_TYPES.DISLIKE);
        break;
      case MENU_OPTIONS.RETRANSLATE:
        await retranslateMessage();
        break;
    }
    setShowMenu(false);
  }, [copyToClipboard, deleteMessage, sendReaction, retranslateMessage]);
  
  const renderMessageContent = useCallback(() => {
    // Show error message in red if translation failed for assistant messages
    if (status === MESSAGE_STATUS.FAILED && isAssistant) {
      return (
        <span style={{ color: 'red' }}>
          {displayMessage}
        </span>
      );
    }
    
    return displayMessage.split('\n').map((line, index, array) => (
      <React.Fragment key={index}>
        {line}
        {index < array.length - 1 && <br />}
        {isPending && isAssistant && <NotSoRandomAnimation messageId={messageId} />}
      </React.Fragment>
    ));
  }, [displayMessage, isPending, isAssistant, messageId, status]);
  
  const MenuButton = useCallback(({ option, icon, label, className = '' }) => (
    <div 
      className={className}
      onClick={() => handleOptionClick(option)}
      style={{ 
        padding: '8px', 
        cursor: 'pointer', 
        display: 'flex', 
        alignItems: 'center', 
        gap: '8px' 
      }}
    >
      <FontAwesomeIcon icon={icon} /> {label}
    </div>
  ), [handleOptionClick]);
  
  const ActionButton = useCallback(({ option, icon, className }) => (
    <button 
      className={className}
      onClick={() => handleOptionClick(option)}
      aria-label={className}
    >
      <FontAwesomeIcon icon={icon} />
    </button>
  ), [handleOptionClick]);
  
  // Effect for handling click outside
  useEffect(() => {
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [handleClickOutside]);
  
  // Early return for deleted messages - now after all hooks
  if (status === MESSAGE_STATUS.DELETED) return null;

  return (
    <div 
      className={`message-card ${isYou ? 'sent' : 'received'} ${isLastMessage ? 'last-message' : ''}`}
      data-chat-id={chatId}
      data-message-id={messageId}
    >
      <div className="message-content">
        {renderMessageContent()}
      </div>

      {!isWelcomeMessage && (
        <div 
          className={`message-options ${isYou ? 'left' : 'right'}`}
          onClick={handleContextMenu}
          ref={menuRef}
          style={{ 
            position: 'relative',
            cursor: 'pointer',
            padding: '5px',
            float: isYou ? 'left' : 'right'
          }}
        >
          ⋮
          {showMenu && (
            <div className="message-menu">
              <MenuButton 
                option={MENU_OPTIONS.COPY} 
                icon={faCopy} 
                label={MESSAGES.COPY} 
              />
              
              {!isYou && (
                <>
                  <MenuButton 
                    option={MENU_OPTIONS.GOOD} 
                    icon={faThumbsUp} 
                    label={MESSAGES.GOOD}
                    className="context-green"
                  />
                  <MenuButton 
                    option={MENU_OPTIONS.BAD} 
                    icon={faThumbsDown} 
                    label={MESSAGES.BAD}
                  />
                  <MenuButton 
                    option={MENU_OPTIONS.RETRANSLATE} 
                    icon={faRotate} 
                    label={MESSAGES.RETRANSLATE}
                  />
                </>
              )}
              
              <MenuButton 
                option={MENU_OPTIONS.DELETE} 
                icon={faTrash} 
                label={MESSAGES.DELETE}
                className="context-red"
              />
            </div>
          )}
        </div>
      )}

      {!isWelcomeMessage && (
        <div className="under-bar">
          <ActionButton option={MENU_OPTIONS.BAD} icon={faThumbsDown} className="dislike" />
          <ActionButton option={MENU_OPTIONS.GOOD} icon={faThumbsUp} className="like" />
          <ActionButton option={MENU_OPTIONS.RETRANSLATE} icon={faRotate} className="retranslate" />
          <ActionButton option={MENU_OPTIONS.COPY} icon={faCopy} className="copy" />
          <ActionButton option={MENU_OPTIONS.DELETE} icon={faTrash} className="delete" />
        </div>
      )}
    </div>
  );
};

export default MessageCard;