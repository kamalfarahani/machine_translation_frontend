import React, { useState, useEffect, useRef } from 'react';
import '../assets/css/translate.css';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faAnglesLeft, faAnglesRight, faRotate, faBars, faXmark, faHome, faPlus, faTrash, faArrowLeft, faArrowRight } from '@fortawesome/free-solid-svg-icons';
import MessageCard from './MessageCard';
import TranslateSplash from './TranslateSplash';
import LanguageSelector from './LanguageSelector';
import { transformTranslationResponse, formatMessagesForDisplay } from '../adapters/TranslationAdapter';
import Swal from "sweetalert2";
import { useNavigate, useParams, Link } from 'react-router-dom';
import { usePreloadImages } from './AnimationHandler';
import {fetchWithAuth} from './fetchjwt.js';
import "../assets/css/translate-responsive.css";
import moment from 'moment-jalaali'
    moment.loadPersian({dialect: 'persian-modern', usePersianDigits: true});

// WebSocket connection states
const WS_STATES = {
  CONNECTING: 'connecting',
  CONNECTED: 'connected',
  DISCONNECTED: 'disconnected'
};

const RecentChatItem = ({ name, lastMessage, timestamp, onClick, id,selectedChat, setSelectedChat, fetchChats, setSourceLanguage, setTargetLanguage }) => {
  
  const selecId = selectedChat?.id || 0;
  
  return (
    <div className="rci-parent">

    <div className={`recent-chat-item ${selecId === id ? 'selected' : ''}`} onClick={onClick}>
      <div className="topBar">

       <div className="chatName">{name}</div>
       
      </div>

      <div className="buttBar">

       <div className="chatTime">{timestamp}</div>
       <div className="chatLang" dir="auto">{lastMessage}</div>
      </div>
    </div>
    

    <button className="delete-page">
        <FontAwesomeIcon icon={faTrash} onClick={() => deletePage(id, setSelectedChat, fetchChats, setSourceLanguage, setTargetLanguage)} />
        {/* {id}  */}
       </button>

    </div>
  );
};

const deletePage = (id, setSelectedChat, fetchChats, setSourceLanguage, setTargetLanguage) => {
  Swal.fire({
    title: 'آیا مطمئن هستید؟',
    text: "این صفحه حذف خواهد شد!",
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
        // const accessToken = document.cookie
        //   .split('; ')
        //   .find(row => row.startsWith('access_token='))
        //   ?.split('=')[1];

        // const response = await fetch(`${import.meta.env.VITE_API_URL}/translate/pages/${id}/`, {
        //   method: 'DELETE',
        //   headers: {
        //     'Authorization': `Bearer ${accessToken}`
        //   }
        // });
        const response = await fetchWithAuth(`${import.meta.env.VITE_API_URL}/translate/pages/${id}/`, {
            method: 'DELETE'
          });
          //console.log("Del resp: ", response);
        if (response.ok) {
          Swal.fire({
            toast: true,
            position: 'top-end',
            icon: 'success',
            title: 'صفحه با موفقیت حذف شد',
            timer: 3000,
            timerProgressBar: true,
            showConfirmButton: false,
            customClass: {
              title: 'swal-persian',
              popup: 'swal-persian'
            }
          });
          // Refresh the page list or update state
          // window.location.reload();
          // makeNewPage();
          setSelectedChat(null);
          setSourceLanguage(null);
          setTargetLanguage(null);
      
          setTimeout(()=>{

            fetchChats();
            navigate("/translate", {replace: true});
          },100);
        } else {
          throw new Error('Failed to delete page');
        }
      } 
      catch (error) {
        Swal.fire({
          toast: true,
          position: 'top-end',
          icon: 'error',
          title: 'خطا در حذف صفحه',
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
        console.log(error);
      }
      
    }
  });
};

const Translate = () => {
  const [wsStatus, setWsStatus] = useState(WS_STATES.DISCONNECTED);
  const wsRef = useRef(null);
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [inputMessage, setInputMessage] = useState('');
  const [isMenuCollapsed, setIsMenuCollapsed] = useState(true);
  const [hasMounted, setHasMounted] = useState(false);
  const [wasMenuOpen, setWasMenuOpen] = useState(false);
  const [recentChats, setRecentChats] = useState([]);
  const [selectedChat, setSelectedChat] = useState(null);
  const [sourceLanguage, setSourceLanguage] = useState(null);
  const [targetLanguage, setTargetLanguage] = useState(null);
  const [languages, setLanguages] = useState([]);
  const [pendingId, setPendingId] = useState(null);
  const [recentChatsOpacity, setRecentChatsOpacity] = useState(100);
  const [urlLoading, setUrlLoading] = useState(false);
  const chatContainerRef = useRef(null);
  const sideMenuRef = useRef(null);
  const pageMakerButton = useRef(null);
  const [isPageMakerDisabled, setIsPageMakerDisabled] = useState(false);
  const navigate = useNavigate();
  const { pageId } = useParams();
  const [pendingScroll, setPendingScroll] = useState(false);
  const [lastUpdatedMessage, setLastUpdatedMessage] = useState(null);
  const textAreaRef = useRef(null);
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);

  const sentences = [
    "ترجمه ی کتاب بوف کور",
    "ضرب المثل های کهن پارسی",
    "رمان های پر فروش جهان"
  ];
  const [placeholderText, setPlaceholderText] = useState(sentences[0]);
  const [sentenceIndex, setSentenceIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (import.meta.env.VITE_ENABLE_TYPING_EFFECT !== 'true' || selectedChat !== null) {
      // setPlaceholderText()
      return;
    }
    // console.log(import.meta.env.VITE_ENABLE_TYPING_EFFECT);
    const typingSpeed = isDeleting ? 50 : 150;
    const currentSentence = sentences[sentenceIndex];

    const timeout = setTimeout(() => {
      if (isDeleting) {
        setPlaceholderText(prev => prev.slice(0, -1));
        if (placeholderText === '') {
          setIsDeleting(false);
          setSentenceIndex((prev) => (prev + 1) % sentences.length);
        }
      } else {
        if (placeholderText.length < currentSentence.length) {
          setPlaceholderText(currentSentence.slice(0, placeholderText.length + 1));
        } else {
          setTimeout(() => setIsDeleting(true), 2000);
        }
      }
    }, typingSpeed);

    return () => clearTimeout(timeout);
  }, [placeholderText, isDeleting, sentenceIndex, selectedChat]);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  useEffect(() => {
    if (hasMounted) {
      setWasMenuOpen(!isMenuCollapsed);
    }
  }, [isMenuCollapsed, hasMounted]);

  const isNearBottom = () => {
    if (chatContainerRef.current) {
      const { scrollTop, scrollHeight, clientHeight } = chatContainerRef.current;
      return scrollHeight - scrollTop - clientHeight < 100; // within 100px of bottom
    }
    return false;
  };

  useEffect(() => {
    setTimeout(()=> {

      usePreloadImages();
    },500); // make it easier to load
  }, []);

  // const scrollToBottom = () => {
  //   if (chatContainerRef.current) {
  //     chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
  //   }
  // };
  const scrollToBottom = () => {
    if (chatContainerRef.current) {
      const lastChild = chatContainerRef.current.lastElementChild;
      if (lastChild) {
        lastChild.scrollIntoView({ block: "end", behavior: "instant" });
      }
    }
  };
  // const scrollToBottom = () => {
  //   if (chatContainerRef.current) {
  //     chatContainerRef.current.scrollTo({
  //       top: chatContainerRef.current.scrollHeight,
  //       behavior: 'auto'
  //     });
  //   }
  // };
  useEffect(() => {
    if (urlLoading) {
      setUrlLoading(false);
    }

    if (pendingScroll) {
      scrollToBottom();
      setPendingScroll(false);
    }
  }, [messages]);

  const fetchChatMessages = async (pageId) => {
    setIsLoading(true);
    setError(null);
    try {
      // const accessToken = document.cookie
      //   .split('; ')
      //   .find(row => row.startsWith('access_token='))
      //   ?.split('=')[1];

      // const response = await fetch(`${import.meta.env.VITE_API_URL}/translate/pages/${pageId}/items/`, {
      //   headers: {
      //     'Authorization': `Bearer ${accessToken}`
      //   }
      // });
      const response = await fetchWithAuth(`${import.meta.env.VITE_API_URL}/translate/pages/${pageId}/items/`, {});
      const data = await response.json();
      
      if (response.ok) {
        const transformedData = transformTranslationResponse(data);
        console.log(transformedData);
        const displayMessages = formatMessagesForDisplay(transformedData);
        // Sort messages by ID
        const sortedMessages = displayMessages.sort((a, b) => a.id - b.id);
        setMessages(sortedMessages);
        // setIsLoading(false);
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

  const makeNewPage = () => {
    // setMessages([]);
    setSourceLanguage(null);
    setTargetLanguage(null);
    setSelectedChat(null);
    navigate("/translate", { replace: true });
  }

  const handleChatClick = (chat) => {
    setSelectedChat(chat);
    const from = languages.find((item) => item.id === chat.fromLanguage);
    const to = languages.find((item) => item.id === chat.toLanguage);

    setSourceLanguage(from);
    setTargetLanguage(to);
    // console.log(chat);
    fetchChatMessages(chat.chat_id);
    navigate(`/translate/page/${chat.id}`);
    setPendingScroll(true);
  };

  const fetchLanguages = async () => {
    try {
      // const accessToken = document.cookie
      //   .split('; ')
      //   .find(row => row.startsWith('access_token='))
      //   ?.split('=')[1];

      // const response = await fetch(`${import.meta.env.VITE_API_URL}/translate/languages/`, {
      //   headers: {
      //     'Authorization': `Bearer ${accessToken}`
      //   }
      // });
      const response = await fetchWithAuth(`${import.meta.env.VITE_API_URL}/translate/languages/`, {});
      if (response.status === 401) {
        window.location.href = '/login';
        return;
      }
      const data = await response.json();
      setLanguages(data);
    } catch (error) {
      console.error('Error fetching languages:', error);
    }
  };

  useEffect(() => {
    fetchLanguages();
  }, []);

  const fetchChats = async () => {
    try {
      // const accessToken = document.cookie
      //   .split('; ')
      //   .find(row => row.startsWith('access_token='))
      //   ?.split('=')[1];

      // const response = await fetch(`${import.meta.env.VITE_API_URL}/translate/pages/`, {
      //   headers: {
      //     'Authorization': `Bearer ${accessToken}`
      //   }
      // });
      const response = await fetchWithAuth(`${import.meta.env.VITE_API_URL}/translate/pages/`, {});
      const data = await response.json();
      
      // Transform the data to match our component's format
      const transformedChats = data
        .map(chat => {
          const fromLanguage = languages.find(lang => lang.id === chat.from_language)?.name || 'Unknown';
          const toLanguage = languages.find(lang => lang.id === chat.to_language)?.name || 'Unknown';
          // console.log("time "+chat.created_at+moment(chat.created_at || 0).locale('fa')
          // .format('jD jMMMM - [ساعت] HH:mm'))

          return {
            id: chat.id,
            chat_id: chat.id,
            name: chat.title,
            timestamp: moment(chat.created_at || 0).locale('fa')
            .format('jD jMMMM jYYYY - HH:mm'),
            // timestamp: formatDate(chat.created_at),
            lastMessage: `${fromLanguage} to ${toLanguage}`,
            fromLanguage: chat.from_language,
            toLanguage: chat.to_language
          };
        })
        .sort((a, b) => b.id - a.id); // Sort in descending order (newest first)
      
      setRecentChats(transformedChats);
    } catch (error) {
      console.error('Error fetching chats:', error);
    }
  };

  useEffect(() => {
    let isActive = true; // For cleanup

    if (pageId && recentChats.length > 0 && !urlLoading) {
      const targetChat = recentChats.find(chat => chat.id === parseInt(pageId));
      
      if (targetChat && isActive) {
        setUrlLoading(true);
        handleChatClick(targetChat);
      } else if (!targetChat && isActive) {
        navigate('/translate', { replace: true });
      }
    }

    return () => {
      isActive = false;
    };
  }, [pageId, recentChats]);

  // useEffect(() => {
  //   if (urlLoading && messages.length > 0) {
  //     setUrlLoading(false);
  //   }
  // }, [messages]);

  useEffect(() => {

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

  const requestTranslation = async (text, type) => {
    try {
      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        let message = {};
        if (type=="retranslate") {
          message = {
            type: "retranslate",
            translate_item_id: text
          };
        } else {

            message = {
            type: "create",
            input_text: text,
            page_id: selectedChat?.id
          };
        }
        wsRef.current.send(JSON.stringify(message));
        return true;
        // alert("sent");
      } else {
        Swal.fire({
          toast: true,
          position: 'top-end',
          icon: 'error',
          title: 'خطا در ارتباط',
          text: 'اتصال وبسوکت برقرار نیست',
          timer: 3000,
          timerProgressBar: true,
          showConfirmButton: false,
          customClass: {
            title: 'swal-persian',
            content: 'swal-persian',
            popup: 'swal-persian'
          }
        });
        throw new Error('WebSocket connection not available');
      }
    } catch (error) {
      // setError('Failed to send translation request');
      console.error('Translation request error:', error);
      Swal.fire({
        toast: true,
        position: 'top-end',
        icon: 'error',
        title: 'خطا',
        text: 'خطای غیر منتظره پیش آمد',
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
  };

  useEffect(() => {
    const connectWebSocket = () => {
      // const accessToken = document.cookie
      //   .split('; ')
      //   .find(row => row.startsWith('access_token='))
      //   ?.split('=')[1];
      let accessToken = sessionStorage.getItem('access_token') || localStorage.getItem('access_token');

      if (!accessToken) {
        console.error('No access token found');
        return;
      }

      setWsStatus(WS_STATES.CONNECTING);
      const ws = new WebSocket(`${import.meta.env.VITE_WS_API}?token=${accessToken}`);

      ws.onopen = () => {
        console.log('Connected to WebSocket');
        setWsStatus(WS_STATES.CONNECTED);
      };

      ws.onclose = () => {
        console.log('Disconnected from WebSocket');
        setWsStatus(WS_STATES.DISCONNECTED);
        // Attempt to reconnect after 5 seconds
        setTimeout(connectWebSocket, 5000);
      };

      ws.onerror = (error) => {
        console.error('WebSocket error:', error);
        setWsStatus(WS_STATES.DISCONNECTED);
      };

      wsRef.current = ws;
    };

    connectWebSocket();

    return () => {
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, []); // Empty dependency array means this effect runs once on mount

  

  const updateNewMessage = (data) => {
    if (!data) return;

    if (data.status === "SUCCESS") {
      setMessages(prevMessages => prevMessages.map(msg => 
        msg.id === data.id * 2 ? {
          ...msg,
          message: data.output_text,
          status: 'SUCCESS'
        } : msg
      ));
      return;
    }

    if (data.status === "PENDING") {
      // Check if we've already processed this message
      if (lastUpdatedMessage === data.id) {
        return;
      }

      setMessages(prevMessages => {
        const newId = data.id * 2;
        
        // Check if either message already exists
        if (prevMessages.some(m => m.id === newId || m.id === newId - 1)) {
          return prevMessages;
        }

        // Schedule scroll after adding messages
        setTimeout(() => {
          scrollToBottom();
        }, 300);

        return [
          ...prevMessages,
          {
            id: newId - 1,
            sender: 'you',
            message: data.input_text
          },
          {
            id: newId,
            sender: 'Assistant',
            message: "در حال ترجمه",
            status: "PENDING"
          }
        ];
      });

      setLastUpdatedMessage(data.id);
      console.log("Added messages with IDs:", (data.id * 2 - 1), "and", (data.id * 2));
    }
  };

  useEffect(() => {
    const handleWebSocketMessage = (event) => {
      // console.log('WebSocket message received:', event.data);
      try {
        const data = JSON.parse(event.data);
        console.log('Parsed WebSocket data:', data);
        updateNewMessage(data);
      } catch (error) {
        // console.log('Raw WebSocket message (not JSON):', event.data);
      }
    };

    if (wsRef.current) {
      wsRef.current.addEventListener('message', handleWebSocketMessage);
    }

    return () => {
      if (wsRef.current) {
        wsRef.current.removeEventListener('message', handleWebSocketMessage);
      }
    };
  }, [wsRef.current]);

  const handleSendMessage = async () => {
    if (inputMessage.trim()) {
      const mess = inputMessage.trim();
      setInputMessage('');
      if (mess.length < 1) {
        return;
      }
      const lastMessageId = messages.length > 0 
      ? Math.ceil(Math.max(...messages.map(m => m.id)) / 2)
      : 0;
      const newMessageId = lastMessageId + 1;
      
      // setMessages([
      //   ...messages,
      //   {
      //     id: newMessageId * 2 - 1, // Consistent with TranslationAdapter scheme
      //     sender: 'you',
      //     message: mess
      //   },
      // ]);
      setTimeout(()=>{
        scrollToBottom();
        setInputMessage('');
      }, 250);
      await requestTranslation(mess, "create");

      // fetchChats()
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      if( selectedChat == null ) {
        handleNewPage();
      } else {
        handleSendMessage();
      }
    } 
  };

  useEffect(() => {
    if(inputMessage === "" && textAreaRef.current) {
      textAreaRef.current.style.minHeight = "50px";
    }
  }, [inputMessage]);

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

  const handleNewPage = async () => {
    // console.log("ran");
    if(sourceLanguage == null || targetLanguage == null ) {
      Swal.fire({
        toast: true,
        position: 'top-end',
        icon: 'error',
        title: 'زبان نامشخص',
        text: 'لطفا زبان مبدا و مقصد را انتخاب نمایید!',
        timer: 3000,
        timerProgressBar: true,
        showConfirmButton: false,
        customClass: {
          title: 'swal-persian',
          content: 'swal-persian',
          popup: 'swal-persian'
        }
      });
      // console.log("nolang");
    } else if (inputMessage == null || inputMessage.length < 4) {
      Swal.fire({
        toast: true,
        position: 'top-end',
        icon: 'error',
        title: 'عنوان نامعتبر',
        text: 'عنوان شما باید بیش از سه حرف باشد',
        timer: 3000,
        timerProgressBar: true,
        showConfirmButton: false,
        customClass: {
          title: 'swal-persian',
          content: 'swal-persian',
          popup: 'swal-persian'
        }
      });
    } else {
      setIsPageMakerDisabled(true);
      setTimeout(() => {
        setIsPageMakerDisabled(false);
      }, 1000);
      try {
        // const accessToken = document.cookie
        //   .split('; ')
        //   .find(row => row.startsWith('access_token='))
        //   ?.split('=')[1];

        // const response = await fetch(`${import.meta.env.VITE_API_URL}/translate/pages/`, {
        //   method: 'POST',
        //   headers: {
        //     'Authorization': `Bearer ${accessToken}`,
        //     'Content-Type': 'application/json'
        //   },
        //   body: JSON.stringify({
        //     title: inputMessage,
        //     from_language: sourceLanguage.id,
        //     to_language: targetLanguage.id
        //   })
        // });
        const response = await fetchWithAuth(`${import.meta.env.VITE_API_URL}/translate/pages/`, {
          method: 'POST',
          body: JSON.stringify({
                title: inputMessage,
                from_language: sourceLanguage.id,
                to_language: targetLanguage.id
              })
        });

        if (response.status === 201) {
          const data = await response.json();
          console.log("Response data:", data);
          const temp = {
            id: data.id,
            chat_id: data.id,
            name: data.title,
            timestamp: data.timestamp,
            lastMessage: `${sourceLanguage.name} to ${targetLanguage.name}`
          };
          
          setSelectedChat(temp);
          setInputMessage('');
          console.log("Current chat set to:", data.id);
          setMessages([]);
          setTimeout(()=>{
            navigate(`/translate/page/${data.id}`);
            // window.location.reload();
          }, 300);
          Swal.fire({
            toast: true,
            position: 'top-end',
            icon: 'success',
            title: 'صفحه جدید ایجاد شد',
            timer: 3000,
            timerProgressBar: true,
            showConfirmButton: false,
            customClass: {
              title: 'swal-persian',
              content: 'swal-persian',
              popup: 'swal-persian'
            }
          });

        } else {
          throw new Error('Failed to create new page');
        }
      } catch (error) {
        Swal.fire({
          toast: true,
          position: 'top-end',
          icon: 'error',
          title: 'خطا در ایجاد صفحه',
          text: 'لطفا دوباره تلاش کنید',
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
      await fetchChats();

    }
  }

  const handleMessageDelete = (messageId, sender) => {
    setMessages(prevMessages => {
      return prevMessages.map(msg => {
        if (sender === "Assistant" && (msg.id === messageId || msg.id === messageId - 1)) {
          return { ...msg, status: "DELETED" };
        } else if (sender !== "Assistant" && (msg.id === messageId || msg.id === messageId + 1)) {
          return { ...msg, status: "DELETED" };
        }
        return msg;
      });
    });
  };

  const handlePendingMessage = (messageId) => {
    setMessages(prevMessages => {
      return prevMessages.map(msg => {
        if (msg.id === messageId) {
          return { ...msg, status: "PENDING" };
        }
        return msg;
      });
    });
  }

  useEffect(() => {
    const textarea = textAreaRef.current;
    textarea.addEventListener('input', () => {
      const val = textarea.scrollHeight-30;
      if (val < 77) {
        textarea.style.minHeight = `${50}px`;
        textarea.classList.remove('scrollable');
      } else if(val < 260) {
        textarea.style.minHeight = `${val}px`;
        textarea.classList.remove('scrollable');
      } else {
        textarea.style.minHeight = `${260}px`;
        textarea.classList.add('scrollable');
      }
    });
  }, []);

  useEffect(() => {
    const handleResize = () => {
      setWindowWidth(window.innerWidth);
    };
    
    // Check if user is on mobile device (width <= 768px) on first load
    if (window.innerWidth >= 768) {
      setIsMenuCollapsed(false);
    }
    
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        !isMenuCollapsed && 
        sideMenuRef.current && 
        !sideMenuRef.current.contains(event.target) &&
        !event.target.closest('.mobile-menu-trigger') &&
        window.innerWidth <= 768
      ) {
        setIsMenuCollapsed(true);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isMenuCollapsed]);

  return (
    <div className="translate-page">
      <div className={`connection-status ${import.meta.env.VITE_MOBILE_MENU_SIDE_LEFT === 'true' ? 'side_left':'side_right'}`} title={`WebSocket: ${wsStatus}`}>
        <div className={`status-dot ${wsStatus}`}></div>
      </div>
      <div className="translate-container">
        <div className="chat-section">
          <div className={`chat-messages ${urlLoading ? 'loading-blur' : ''}`} ref={chatContainerRef}>
            {selectedChat === null ? (
              <TranslateSplash />
            ) : isLoading ? (
              <div>  </div>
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
                    onDelete={handleMessageDelete}
                    status={msg.status}
                    requestTranslation={requestTranslation}
                    handlePendingMessage={handlePendingMessage}
                  />
                ))}
                {/* {pendingId && (
                  <MessageCard
                    key="pending"
                    message="در حال ترجمه..."
                    sender="Assistant"
                    chatId={selectedChat?.chat_id}
                    messageId="pending"
                    isLastMessage={true}
                  />
                )} */}
              </>
            )}
          </div>
          <div className={`chat-input ${!selectedChat && !pageId? 'welcome':''}`}>
            {!selectedChat && !pageId && <div className="welcomer">
              <img src="/assets/gifs/6.gif" className='bot-think' gif/>
              <span>سلام، موضوع ترجمه جدیدتون چیه ؟</span>
            </div>}
          <textarea
              ref={textAreaRef}
              dir="auto"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder={selectedChat !== null ? "...متن خود را وارد نمایید" : import.meta.env.VITE_ENABLE_TYPING_EFFECT==='true'?placeholderText:"عنوان صفحه ی جدید را وارد نمایید"}
              rows={1}
              className='chat-textarea'
              style={{
                fontFamily: "Vazircode",
                resize: "none",
                minHeight: "42px",
                flex: 1,
                padding: "0.8rem",
                border: "1px solid #ddd",
                borderRadius: "8px",
                fontSize: "1rem",
                // fontFamily: "inherit",
                background: "white"
              }}
            />
            <div className="second-row" dir="ltr">
              <div className="west">
                  <LanguageSelector 
                  className="languageChanger"
                    onLanguageSelect={handleLanguageSelect}
                    initialSource={sourceLanguage}
                    initialTarget={targetLanguage}
                    disabled={selectedChat != null}
                  />
                {/* </button> */}
                {selectedChat == null && (
                <button className="fastChange" onClick={handleLanguageSwap} title="تغییر جهت ترجمه">
                  <FontAwesomeIcon icon={faRotate} />
                </button>
                )}

              </div>
              {selectedChat == null &&  
                <button disabled={isPageMakerDisabled}
                className="translateButton" onClick={handleNewPage} ref={pageMakerButton}>ایجاد صفحه</button>}

              {selectedChat != null &&
                <button className="translateButton" onClick={handleSendMessage}>ترجمه</button>            
              }
            </div>
          </div>
        </div>
        <div className={`side-menu ${isMenuCollapsed ? 'collapsed' : ''}`}>
          <button 
            className="collapse-btn"
            onClick={() => {
              setIsMenuCollapsed(!isMenuCollapsed);
              if (!isMenuCollapsed) {
                setRecentChatsOpacity(0);
                setTimeout(() => {
                  let step = 1;
                  const interval = setInterval(() => {
                    if (step < 10) {
                      setRecentChatsOpacity((prev) => prev + 20);
                      step++;
                    } else {
                      clearInterval(interval);
                    }
                  }, 100);
                }, 1000);
              }
            }}
          >
            <FontAwesomeIcon icon={isMenuCollapsed ? faBars : faXmark} />
          </button>
          <button onClick={makeNewPage} className="plus-button "><FontAwesomeIcon icon={faPlus} /></button>
          <Link to="/dashboard" className="home-link">
          <button className="profile-button"><img src="https://img.icons8.com/ios-filled/50/000000/user-male-circle.png" alt="" /></button>
            {/* <button className="home-button"><FontAwesomeIcon icon={faHome} /></button> */}
          </Link>
          
          <hr />
          <div className="recent-chats" style={{ opacity: `${recentChatsOpacity}%` }}>
            {recentChats.map((chat) => (
              <RecentChatItem
                key={chat.id}
                name={chat.name}
                timestamp={chat.timestamp}
                lastMessage={chat.lastMessage}
                onClick={() => handleChatClick(chat)}
                id={chat.id}
                selectedChat={selectedChat}
                setSelectedChat={setSelectedChat}
                fetchChats={fetchChats}
                setSourceLanguage={setSourceLanguage}
                setTargetLanguage={setTargetLanguage}
              />
            ))}
          </div>
        </div>
          
        <div className="side-menu-mobile">
            <Link className="prof-parent" to="/dashboard">
            
            <button className={`profile-button ${import.meta.env.VITE_MOBILE_MENU_SIDE_LEFT === 'true' ? 'side_left':'side_right'}
            ${hasMounted && isMenuCollapsed ? 'menu_closed':''}`} ><img src="https://img.icons8.com/ios-filled/50/000000/user-male-circle.png" alt="" /></button>
            </Link>
            <i className="title">{ selectedChat?.name }</i>
            <button className={`mobile-menu-trigger ${isMenuCollapsed ? 'black':'white'} ${import.meta.env.VITE_MOBILE_MENU_SIDE_LEFT === 'true' ? 'side_left':'side_right'}`} onClick={()=>{setIsMenuCollapsed(!isMenuCollapsed)}}>
              
              <FontAwesomeIcon icon={isMenuCollapsed ? faBars : faArrowRight} />
              
            </button>
            <div className={`side-mobile 
             ${import.meta.env.VITE_MOBILE_MENU_SIDE_LEFT === 'true' ? 'side_left':'side_right'}
             ${hasMounted && isMenuCollapsed ? 'collapsed':''}
             ${hasMounted && wasMenuOpen && isMenuCollapsed ? 'animate' : ''}`} ref={sideMenuRef}>
              <button className="side-new" onClick={()=>{makeNewPage(); setIsMenuCollapsed(true);}}> ایجاد صفحه جدید +</button>
              {recentChats.map((chat) => (
                <RecentChatItem
                  key={chat.id}
                  name={chat.name}
                  timestamp={chat.timestamp}
                  lastMessage={chat.lastMessage}
                  onClick={() => {handleChatClick(chat);setIsMenuCollapsed(true); }}
                  id={chat.id}
                  selectedChat={selectedChat}
                  setSelectedChat={setSelectedChat}
                  fetchChats={fetchChats}
                  setSourceLanguage={setSourceLanguage}
                  setTargetLanguage={setTargetLanguage}
                />
              ))}
              <div className="gap-filler"></div>
            </div>

        </div>
        {!isMenuCollapsed && windowWidth <= 768 && <div className="menu-overlay" onClick={() => setIsMenuCollapsed(true)}></div>}
      </div>
    </div>
  );
};



export default Translate;
