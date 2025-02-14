import React, { useState, useEffect, useRef } from 'react';
import '../assets/css/translate.css';
import '../assets/css/messagecard.css';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCopy, faThumbsUp, faThumbsDown, faTrash, faRotate } from '@fortawesome/free-solid-svg-icons';
import Swal from 'sweetalert2';
import {fetchWithAuth} from './fetchjwt.js';
import { ShowRandomAnimation, usePreloadImages, NotSoRandomAnimation } from './AnimationHandler';

const MessageCard = ({ message, sender, chatId, messageId, isLastMessage, onDelete, status, requestTranslation, handlePendingMessage }) => {
  if (status === "DELETED") return null;

  const [showMenu, setShowMenu] = useState(false);
  const menuRef = useRef(null);
  // status = "PENDING";
  if(status == "PENDING" && sender == "Assistant") {
    message = "در حال ترجمه ";
  }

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

  const reaction = async (react) => {
    let mess = 0;
        if (sender == "Assistant") {
          mess = messageId / 2;
        } else {
          mess = (messageId + 1)/2;
        }
    try {
      const response = await fetchWithAuth(`${import.meta.env.VITE_API_URL}/translate/items/${mess}/react/`, {
        method: 'POST',
        body: JSON.stringify({ 'reaction':react }),
      });

      if (response.ok) {
        Swal.fire({
          toast: true,
          position: 'top-end',
          icon: 'success',
          title: 'بازخورد ارسال شد',
          timer: 3000,
          timerProgressBar: true,
          showConfirmButton: false,
          customClass: {
            title: 'swal-persian',
            popup: 'swal-persian'
          }
        });
      } else {
        throw new Error('Failed to delete message');
      }
    } catch (e) {
      Swal.fire({
        toast: true,
        position: 'top-end',
        icon: 'error',
        title: 'خطا در ارسال بازخورد',
        timer: 3000,
        timerProgressBar: true,
        showConfirmButton: false,
        customClass: {
          title: 'swal-persian',
          content: 'swal-persian',
          popup: 'swal-persian'
        }
      });
    }
  }

  const handleOptionClick = async (option) => {
    switch(option) {
      case 'copy':
        navigator.clipboard.writeText(message);
        break;
      case 'delete':
        Swal.fire({
          title: 'آیا مطمئن هستید؟',
          text: "این پیام حذف خواهد شد!",
          icon: 'warning',
          showCancelButton: true,
          confirmButtonColor: '#3085d6',
          cancelButtonColor: '#d33',
          confirmButtonText: 'بله، حذف کن!',
          cancelButtonText: 'انصراف',
          customClass: {
            title: 'swal-persian',
            content: 'swal-persian',
            popup: 'swal-persian'
          }
        }).then(async (result) => {
          if (result.isConfirmed) {
            try {
              let mess = 0;
              if (sender == "Assistant") {
                mess = messageId / 2;
              } else {
                mess = (messageId + 1)/2;
              }
              // const accessToken = document.cookie
              //   .split('; ')
              //   .find(row => row.startsWith('access_token='))
              //   ?.split('=')[1];

              // const response = await fetch(`${import.meta.env.VITE_API_URL}/translate/items/${mess}/`, {
              //   method: 'DELETE',
              //   headers: {
              //     'Authorization': `Bearer ${accessToken}`
              //   }
              // });
              const response = await fetchWithAuth(`${import.meta.env.VITE_API_URL}/translate/items/${mess}/`, {
                method: 'DELETE'
              });

              if (response.ok) {
                Swal.fire({
                  toast: true,
                  position: 'top-end',
                  icon: 'success',
                  title: 'پیام با موفقیت حذف شد',
                  timer: 3000,
                  timerProgressBar: true,
                  showConfirmButton: false,
                  customClass: {
                    title: 'swal-persian',
                    popup: 'swal-persian'
                  }
                });
                onDelete(messageId, sender);
              } else {
                throw new Error('Failed to delete message');
              }
            } catch (error) {
              Swal.fire({
                toast: true,
                position: 'top-end',
                icon: 'error',
                title: 'خطا در حذف پیام',
                text: 'لطفا مجددا تلاش کنید',
                timer: 3000,
                timerProgressBar: true,
                showConfirmButton: false,
                customClass: {
                  title: 'swal-persian',
                  content: 'swal-persian',
                  popup: 'swal-persian'
                }
              });
            }
          }
        });
        break;
      case 'good':
        await reaction("LIKE");
        // Handle good feedback
        break;
      case 'bad':
        await reaction("DISLIKE");
        // Handle bad feedback
        break;
      case 'retranslate': 
        let mess = 0;
        if (sender == "Assistant") {
          mess = messageId / 2;
        } else {
          mess = (messageId + 1)/2;
        }
        const ans = await requestTranslation(mess, "retranslate");
        if (ans ) {
          handlePendingMessage(mess * 2, sender);
        }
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
      <div className="message-content">
        {message.split('\n').map((line, index, array) => (
          <React.Fragment key={index}>
            {line}
            {index < array.length - 1 && <br />} {status == "PENDING" && sender == "Assistant" && <NotSoRandomAnimation messageId={messageId} />}
            {/* {messageId} */}
          </React.Fragment>
        ))}
      </div>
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
                  className="context-green"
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
                  
                  <div 
                    onClick={() => handleOptionClick('retranslate')}
                    style={{ padding: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}
                  >
                    <FontAwesomeIcon icon={faRotate} /> ترجمه مجدد
                  </div>

                </>
              )}
              
                  <div 
                  className="context-red"
                    onClick={() => handleOptionClick('delete')}
                    style={{ padding: '8px', cursor: 'pointer', color:'red', display: 'flex', alignItems: 'center', gap: '8px' }}
                  >
                    <FontAwesomeIcon icon={faTrash} /> پاک کردن
              </div>

            </div>
          )}
        </div>
      )}

      {messageId !== "welcome-msg" && (

      <div className="under-bar">
        <button className="dislike"
          onClick={() => handleOptionClick('bad')}

        >
          <FontAwesomeIcon icon={faThumbsDown} />
        </button>
        <button className="like"
                        onClick={() => handleOptionClick('good')}

        >
          <FontAwesomeIcon icon={faThumbsUp} />
        </button>
        <button className="retranslate"
                        onClick={() => handleOptionClick('retranslate')}
        >
          <FontAwesomeIcon icon={faRotate} />
        </button>
        <button className="copy"
                        onClick={() => handleOptionClick('copy')}
        >
          <FontAwesomeIcon icon={faCopy} />
        </button>
        <button className="delete"
                        onClick={() => handleOptionClick('delete')}
        >
          <FontAwesomeIcon icon={faTrash} />
        </button>
      </div>
      )}

</div>
  );
};

export default MessageCard;
