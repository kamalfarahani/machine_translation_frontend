import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faAnglesLeft, faAnglesRight, faRotate, faBars, faXmark, faHome, faPlus, faTrash, faArrowLeft, faArrowRight } from '@fortawesome/free-solid-svg-icons';
import { useNavigate, useParams, Link } from 'react-router-dom';
import Swal from "sweetalert2";
import moment from 'moment-jalaali';

import '../assets/css/translate.css';
import "../assets/css/translate-responsive.css";
import MessageCard from './MessageCard';
import TranslateSplash from './TranslateSplash';
import LanguageSelector from './LanguageSelector';
import { transformTranslationResponse, formatMessagesForDisplay } from '../adapters/TranslationAdapter';
import { usePreloadImages } from './AnimationHandler';
import { fetchWithAuth } from './fetchjwt.js';

// Initialize moment with Persian settings
moment.loadPersian({ dialect: 'persian-modern', usePersianDigits: true });

// Constants
const WS_STATES = {
  CONNECTING: 'connecting',
  CONNECTED: 'connected',
  DISCONNECTED: 'disconnected'
};

const MESSAGE_STATUS = {
  PENDING: 'PENDING',
  SUCCESS: 'SUCCESS',
  DELETED: 'DELETED'
};

const MESSAGE_TYPES = {
  CREATE: 'create',
  RETRANSLATE: 'retranslate'
};

const SENDER_TYPES = {
  YOU: 'you',
  ASSISTANT: 'Assistant'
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
  DELETE_CONFIRM_TITLE: 'آیا مطمئن هستید؟',
  DELETE_CONFIRM_TEXT: 'این صفحه حذف خواهد شد!',
  DELETE_CONFIRM_BUTTON: 'بله، حذف کن!',
  DELETE_SUCCESS: 'صفحه با موفقیت حذف شد',
  DELETE_ERROR: 'خطا در حذف صفحه',
  PAGE_CREATE_SUCCESS: 'صفحه جدید ایجاد شد',
  PAGE_CREATE_ERROR: 'خطا در ایجاد صفحه',
  LANGUAGE_UNDEFINED: 'زبان نامشخص',
  LANGUAGE_SELECT_PROMPT: 'لطفا زبان مبدا و مقصد را انتخاب نمایید!',
  INVALID_TITLE: 'عنوان نامعتبر',
  TITLE_LENGTH_ERROR: 'عنوان شما باید بیش از سه حرف باشد',
  CONNECTION_ERROR: 'خطا در ارتباط',
  WEBSOCKET_DISCONNECTED: 'اتصال وبسوکت برقرار نیست',
  UNEXPECTED_ERROR: 'خطای غیر منتظره پیش آمد',
  TRY_AGAIN: 'لطفا مجددا تلاش کنید',
  GREETING: 'سلام، موضوع ترجمه جدیدتون چیه ؟',
  INPUT_PLACEHOLDER: '...متن خود را وارد نمایید',
  NEW_PAGE_PLACEHOLDER: 'عنوان صفحه ی جدید را وارد نمایید',
  CREATE_PAGE: 'ایجاد صفحه',
  TRANSLATE: 'ترجمه',
  NEW_PAGE: 'ایجاد صفحه جدید +'
};

const ANIMATION_CONFIG = {
  PRELOAD_DELAY: 500,
  SCROLL_DELAY: 250,
  SCROLL_TIMEOUT: 300,
  PAGE_MAKER_TIMEOUT: 1000,
  NAVIGATION_DELAY: 300,
  OPACITY_ANIMATION_DELAY: 1000,
  OPACITY_STEP_INTERVAL: 100
};

const UI_CONFIG = {
  TEXTAREA_MIN_HEIGHT: 50,
  TEXTAREA_MAX_HEIGHT: 260,
  SCROLL_THRESHOLD: 100,
  MOBILE_BREAKPOINT: 768,
  RECONNECT_DELAY: 5000,
  MINIMUM_TITLE_LENGTH: 4
};

const PLACEHOLDER_SENTENCES = [
  "ترجمه ی کتاب بوف کور",
  "ضرب المثل های کهن پارسی",
  "رمان های پر فروش جهان"
];

const TYPING_EFFECT_SPEEDS = {
  TYPING: 150,
  DELETING: 50,
  PAUSE_DURATION: 2000
};

// Helper Components
const RecentChatItem = ({ 
  name, 
  lastMessage, 
  timestamp, 
  onClick, 
  id, 
  selectedChat, 
  setSelectedChat, 
  fetchChats, 
  setSourceLanguage, 
  setTargetLanguage,
  navigate
}) => {
  const isSelected = useMemo(() => (selectedChat?.id || 0) === id, [selectedChat?.id, id]);

  const handleDeleteClick = useCallback(() => {
    deletePage(id, setSelectedChat, fetchChats, setSourceLanguage, setTargetLanguage, navigate);
    navigate('/translate', { replace: true });
  }, [id, setSelectedChat, fetchChats, setSourceLanguage, setTargetLanguage, navigate]);

  return (
    <div className="rci-parent">
      <div 
        className={`recent-chat-item ${isSelected ? 'selected' : ''}`} 
        onClick={onClick}
      >
        <div className="topBar">
          <div className="chatName">{name}</div>
        </div>
        <div className="buttBar">
          <div className="chatTime">{timestamp}</div>
          <div className="chatLang" dir="auto">{lastMessage}</div>
        </div>
      </div>
      <button className="delete-page">
        <FontAwesomeIcon icon={faTrash} onClick={handleDeleteClick} />
      </button>
    </div>
  );
};

// Helper Functions
const deletePage = async (id, setSelectedChat, fetchChats, setSourceLanguage, setTargetLanguage, navigate) => {
  const result = await Swal.fire({
    ...SWAL_CONFIGS.confirmation,
    title: MESSAGES.DELETE_CONFIRM_TITLE,
    text: MESSAGES.DELETE_CONFIRM_TEXT,
    confirmButtonText: MESSAGES.DELETE_CONFIRM_BUTTON
  });

  if (!result.isConfirmed) return;

  try {
    const response = await fetchWithAuth(
      `${import.meta.env.VITE_API_URL}/translate/pages/${id}/`,
      { method: 'DELETE' }
    );

    if (response.ok) {
      Swal.fire({
        ...SWAL_CONFIGS.success,
        title: MESSAGES.DELETE_SUCCESS
      });

      setSelectedChat(null);
      setSourceLanguage(null);
      setTargetLanguage(null);

      setTimeout(() => {
        fetchChats();
        navigate("/translate", { replace: true });
      }, 100);
    } else {
      throw new Error('Failed to delete page');
    }
  } catch (error) {
    console.error('Delete error:', error);
    Swal.fire({
      ...SWAL_CONFIGS.error,
      title: MESSAGES.DELETE_ERROR,
      text: MESSAGES.TRY_AGAIN
    });
  }
};

const Translate = () => {
  // State Management
  const [wsStatus, setWsStatus] = useState(WS_STATES.DISCONNECTED);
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
  const [isPageMakerDisabled, setIsPageMakerDisabled] = useState(false);
  const [pendingScroll, setPendingScroll] = useState(false);
  const [lastUpdatedMessage, setLastUpdatedMessage] = useState(null);
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);

  // Typing Effect State
  const [placeholderText, setPlaceholderText] = useState(PLACEHOLDER_SENTENCES[0]);
  const [sentenceIndex, setSentenceIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  // Refs
  const wsRef = useRef(null);
  const chatContainerRef = useRef(null);
  const sideMenuRef = useRef(null);
  const pageMakerButton = useRef(null);
  const textAreaRef = useRef(null);
  const lastFetchTimeRef = useRef(0);

  // Router
  const navigate = useNavigate();
  const { pageId } = useParams();

  // Computed Values
  const isTypingEffectEnabled = useMemo(() => 
    import.meta.env.VITE_ENABLE_TYPING_EFFECT === 'true', 
    []
  );

  const isMobileMenuLeft = useMemo(() => 
    import.meta.env.VITE_MOBILE_MENU_SIDE_LEFT === 'true', 
    []
  );

  const isDesktop = useMemo(() => windowWidth >= UI_CONFIG.MOBILE_BREAKPOINT, [windowWidth]);

  const displayPlaceholder = useMemo(() => {
    if (selectedChat !== null) return MESSAGES.INPUT_PLACEHOLDER;
    return isTypingEffectEnabled ? placeholderText : MESSAGES.NEW_PAGE_PLACEHOLDER;
  }, [selectedChat, isTypingEffectEnabled, placeholderText]);

  // WebSocket Management
  const connectWebSocket = useCallback(() => {
    const accessToken = sessionStorage.getItem('access_token') || localStorage.getItem('access_token');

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
      setTimeout(connectWebSocket, UI_CONFIG.RECONNECT_DELAY);
    };

    ws.onerror = (error) => {
      console.error('WebSocket error:', error);
      setWsStatus(WS_STATES.DISCONNECTED);
    };

    wsRef.current = ws;
  }, []);

  // API Functions
  const fetchLanguages = useCallback(async () => {
    try {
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
  }, []);

  const fetchChats = useCallback(async () => {
    try {
      const response = await fetchWithAuth(`${import.meta.env.VITE_API_URL}/translate/pages/`, {});
      const data = await response.json();
      
      const transformedChats = data
        .map(chat => {
          const fromLanguage = languages.find(lang => lang.id === chat.from_language)?.name || 'Unknown';
          const toLanguage = languages.find(lang => lang.id === chat.to_language)?.name || 'Unknown';

          return {
            id: chat.id,
            chat_id: chat.id,
            name: chat.title,
            timestamp: moment(chat.created_at || 0).locale('fa').format('jD jMMMM jYYYY - HH:mm'),
            lastMessage: `${fromLanguage} to ${toLanguage}`,
            fromLanguage: chat.from_language,
            toLanguage: chat.to_language
          };
        })
        .sort((a, b) => b.id - a.id);
      
      setRecentChats(transformedChats);
    } catch (error) {
      console.error('Error fetching chats:', error);
    }
  }, [languages]);

  const fetchChatMessages = useCallback(async (pageId) => {
    // Throttling mechanism to prevent infinite loops
    const now = Date.now();
    if (now - lastFetchTimeRef.current < 500) {
      // Skip if called within 500ms of last call
      console.log('Skipping fetchChatMessages call (throttled)');
      return;
    }
    
    lastFetchTimeRef.current = now;
    
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await fetchWithAuth(`${import.meta.env.VITE_API_URL}/translate/pages/${pageId}/items/`, {});
      const data = await response.json();
      
      if (response.ok) {
        const transformedData = transformTranslationResponse(data);
        console.log(transformedData);
        const displayMessages = formatMessagesForDisplay(transformedData);
        const sortedMessages = displayMessages.sort((a, b) => a.id - b.id);
        setMessages(sortedMessages);
        setTimeout(()=>{

          setPendingScroll(true);
        }, 300);
      } else {
        setError('Failed to load translations');
      }
    } catch (err) {
      setError('Error fetching translations');
      console.error('Error:', err);
    } finally {
      setIsLoading(false);
    }
  }, [transformTranslationResponse, formatMessagesForDisplay]);

  // Message Management
  const requestTranslation = useCallback(async (text, type) => {
    try {
      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        let message = {};
        
        if (type === MESSAGE_TYPES.RETRANSLATE) {
          message = {
            type: MESSAGE_TYPES.RETRANSLATE,
            translate_item_id: text
          };
        } else {
          message = {
            type: MESSAGE_TYPES.CREATE,
            input_text: text,
            page_id: selectedChat?.id
          };
        }
        
        wsRef.current.send(JSON.stringify(message));
        return true;
      } else {
        Swal.fire({
          ...SWAL_CONFIGS.error,
          title: MESSAGES.CONNECTION_ERROR,
          text: MESSAGES.WEBSOCKET_DISCONNECTED
        });
        throw new Error('WebSocket connection not available');
      }
    } catch (error) {
      console.error('Translation request error:', error);
      Swal.fire({
        ...SWAL_CONFIGS.error,
        title: MESSAGES.CONNECTION_ERROR,
        text: MESSAGES.UNEXPECTED_ERROR
      });
    }
  }, [selectedChat?.id]);

  const updateNewMessage = useCallback((data) => {
    if (!data) return;

    if (data.status === MESSAGE_STATUS.SUCCESS) {
      setMessages(prevMessages => prevMessages.map(msg => 
        msg.id === data.id * 2 ? {
          ...msg,
          message: data.output_text,
          status: MESSAGE_STATUS.SUCCESS
        } : msg
      ));
      return;
    }

    if (data.status === MESSAGE_STATUS.PENDING) {
      if (lastUpdatedMessage === data.id) return;

      setMessages(prevMessages => {
        const newId = data.id * 2;
        
        if (prevMessages.some(m => m.id === newId || m.id === newId - 1)) {
          return prevMessages;
        }

        setTimeout(() => {
          scrollToBottom();
        }, ANIMATION_CONFIG.SCROLL_TIMEOUT);

        return [
          ...prevMessages,
          {
            id: newId - 1,
            sender: SENDER_TYPES.YOU,
            message: data.input_text
          },
          {
            id: newId,
            sender: SENDER_TYPES.ASSISTANT,
            message: MESSAGES.TRANSLATING,
            status: MESSAGE_STATUS.PENDING
          }
        ];
      });

      setLastUpdatedMessage(data.id);
      console.log("Added messages with IDs:", (data.id * 2 - 1), "and", (data.id * 2));
    }
  }, [lastUpdatedMessage]);

  // UI Helper Functions
  const scrollToBottom = useCallback(() => {
    if (chatContainerRef.current) {
      const lastChild = chatContainerRef.current.lastElementChild;
      if (lastChild) {
        // Add extra padding to ensure content is fully visible
        lastChild.scrollIntoView({ block: "end", behavior: "instant" });
        // Add a small offset to prevent content from touching the bottom
        chatContainerRef.current.scrollTop += 25;
      }
    }
  }, []);

  const isNearBottom = useCallback(() => {
    if (chatContainerRef.current) {
      const { scrollTop, scrollHeight, clientHeight } = chatContainerRef.current;
      return scrollHeight - scrollTop - clientHeight < UI_CONFIG.SCROLL_THRESHOLD;
    }
    return false;
  }, []);

  const showAlert = useCallback((config) => {
    return Swal.fire(config);
  }, []);

  // Event Handlers
  const handleChatClick = useCallback((chat) => {
    setSelectedChat(chat);
    const from = languages.find((item) => item.id === chat.fromLanguage);
    const to = languages.find((item) => item.id === chat.toLanguage);

    setSourceLanguage(from);
    setTargetLanguage(to);
    fetchChatMessages(chat.chat_id);
    setPendingScroll(true);
    
    // Update the URL without triggering additional effects
    navigate(`/translate/page/${chat.id}`, { replace: true });
  }, [languages, fetchChatMessages, navigate]);

  const makeNewPage = useCallback(() => {
    setSourceLanguage(null);
    setTargetLanguage(null);
    setSelectedChat(null);
    navigate("/translate", { replace: true });
  }, [navigate]);

  const handleLanguageSelect = useCallback(({ source, target }) => {
    setSourceLanguage(source);
    setTargetLanguage(target);
  }, []);

  const handleLanguageSwap = useCallback(() => {
    if (sourceLanguage && targetLanguage) {
      const temp = sourceLanguage;
      setSourceLanguage(targetLanguage);
      setTargetLanguage(temp);
    }
  }, [sourceLanguage, targetLanguage]);

  const handleSendMessage = useCallback(async () => {
    if (!inputMessage.trim()) return;

    const mess = inputMessage.trim();
    setInputMessage('');
    
    if (mess.length < 1) return;

    const lastMessageId = messages.length > 0 
      ? Math.ceil(Math.max(...messages.map(m => m.id)) / 2)
      : 0;
    const newMessageId = lastMessageId + 1;
    
    setTimeout(() => {
      scrollToBottom();
      setInputMessage('');
    }, ANIMATION_CONFIG.SCROLL_DELAY);
    
    await requestTranslation(mess, MESSAGE_TYPES.CREATE);
  }, [inputMessage, messages, scrollToBottom, requestTranslation]);

  const handleNewPage = useCallback(async () => {
    if (!sourceLanguage || !targetLanguage) {
      showAlert({
        ...SWAL_CONFIGS.error,
        title: MESSAGES.LANGUAGE_UNDEFINED,
        text: MESSAGES.LANGUAGE_SELECT_PROMPT
      });
      return;
    }

    if (!inputMessage || inputMessage.length < UI_CONFIG.MINIMUM_TITLE_LENGTH) {
      showAlert({
        ...SWAL_CONFIGS.error,
        title: MESSAGES.INVALID_TITLE,
        text: MESSAGES.TITLE_LENGTH_ERROR
      });
      return;
    }

    setIsPageMakerDisabled(true);
    setTimeout(() => {
      setIsPageMakerDisabled(false);
    }, ANIMATION_CONFIG.PAGE_MAKER_TIMEOUT);

    try {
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
        
        setTimeout(() => {
          navigate(`/translate/page/${data.id}`);
        }, ANIMATION_CONFIG.NAVIGATION_DELAY);
        
        showAlert({
          ...SWAL_CONFIGS.success,
          title: MESSAGES.PAGE_CREATE_SUCCESS
        });
      } else {
        throw new Error('Failed to create new page');
      }
    } catch (error) {
      console.error('New page error:', error);
      showAlert({
        ...SWAL_CONFIGS.error,
        title: MESSAGES.PAGE_CREATE_ERROR,
        text: MESSAGES.TRY_AGAIN
      });
    }
    
    await fetchChats();
  }, [sourceLanguage, targetLanguage, inputMessage, showAlert, navigate, fetchChats]);

  const handleKeyPress = useCallback((e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      if (selectedChat == null) {
        handleNewPage();
      } else {
        handleSendMessage();
      }
    }
  }, [selectedChat, handleNewPage, handleSendMessage]);

  const handleMessageDelete = useCallback((messageId, sender) => {
    setMessages(prevMessages => {
      return prevMessages.map(msg => {
        if (sender === SENDER_TYPES.ASSISTANT && (msg.id === messageId || msg.id === messageId - 1)) {
          return { ...msg, status: MESSAGE_STATUS.DELETED };
        } else if (sender !== SENDER_TYPES.ASSISTANT && (msg.id === messageId || msg.id === messageId + 1)) {
          return { ...msg, status: MESSAGE_STATUS.DELETED };
        }
        return msg;
      });
    });
  }, []);

  const handlePendingMessage = useCallback((messageId) => {
    setMessages(prevMessages => {
      return prevMessages.map(msg => {
        if (msg.id === messageId) {
          return { ...msg, status: MESSAGE_STATUS.PENDING };
        }
        return msg;
      });
    });
  }, []);

  const handleCollapseClick = useCallback(() => {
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
        }, ANIMATION_CONFIG.OPACITY_STEP_INTERVAL);
      }, ANIMATION_CONFIG.OPACITY_ANIMATION_DELAY);
    }
  }, [isMenuCollapsed]);

  const handleMobileMenuClick = useCallback(() => {
    setIsMenuCollapsed(!isMenuCollapsed);
  }, [isMenuCollapsed]);

  const handleClickOutside = useCallback((event) => {
    if (
      !isMenuCollapsed && 
      sideMenuRef.current && 
      !sideMenuRef.current.contains(event.target) &&
      !event.target.closest('.mobile-menu-trigger') &&
      windowWidth <= UI_CONFIG.MOBILE_BREAKPOINT
    ) {
      setIsMenuCollapsed(true);
    }
  }, [isMenuCollapsed, windowWidth]);

  const handleWebSocketMessage = useCallback((event) => {
    try {
      const data = JSON.parse(event.data);
      console.log('Parsed WebSocket data:', data);
      updateNewMessage(data);
    } catch (error) {
      // Non-JSON messages are ignored
    }
  }, [updateNewMessage]);

  const handleResize = useCallback(() => {
    setWindowWidth(window.innerWidth);
  }, []);

  const handleTextAreaInput = useCallback(() => {
    const textarea = textAreaRef.current;
    if (!textarea) return;

    const val = textarea.scrollHeight - 30;
    if (val < 77) {
      textarea.style.minHeight = `${UI_CONFIG.TEXTAREA_MIN_HEIGHT}px`;
      textarea.classList.remove('scrollable');
    } else if (val < UI_CONFIG.TEXTAREA_MAX_HEIGHT) {
      textarea.style.minHeight = `${val}px`;
      textarea.classList.remove('scrollable');
    } else {
      textarea.style.minHeight = `${UI_CONFIG.TEXTAREA_MAX_HEIGHT}px`;
      textarea.classList.add('scrollable');
    }
  }, []);

  // Effects
  useEffect(() => {
    setHasMounted(true);
  }, []);

  useEffect(() => {
    if (hasMounted) {
      setWasMenuOpen(!isMenuCollapsed);
    }
  }, [isMenuCollapsed, hasMounted]);

  useEffect(() => {
    setTimeout(() => {
      usePreloadImages();
    }, ANIMATION_CONFIG.PRELOAD_DELAY);
  }, []);

  useEffect(() => {
    if (urlLoading) {
      setUrlLoading(false);
    }

    if (pendingScroll) {

      scrollToBottom();
      console.log("scroll done");
      setPendingScroll(false);
    }
  }, [messages, urlLoading, pendingScroll, scrollToBottom]);

  useEffect(() => {
    fetchLanguages();
  }, [fetchLanguages]);

  useEffect(() => {
    if (languages.length > 0) {
      fetchChats();
    }
    // Also fetch chats immediately if we have a pageId
    else if (pageId && languages.length === 0) {
      fetchLanguages();
    }
  }, [languages, fetchChats, pageId]);

  useEffect(() => {
    let isActive = true;

    if (pageId && recentChats.length > 0) {
      const targetChat = recentChats.find(chat => chat.id === parseInt(pageId));
      
      // Only process if the chat isn't already selected
      if (targetChat && (!selectedChat || selectedChat.id !== targetChat.id) && isActive) {
        // Update selected chat state directly instead of calling handleChatClick
        setSelectedChat(targetChat);
        const from = languages.find((item) => item.id === targetChat.fromLanguage);
        const to = languages.find((item) => item.id === targetChat.toLanguage);
        
        setSourceLanguage(from);
        setTargetLanguage(to);
        fetchChatMessages(targetChat.chat_id);
        // setPendingScroll(true);
      } else if (!targetChat && isActive) {
        navigate('/translate', { replace: true });
      }
    }

    return () => {
      isActive = false;
    };
  }, [pageId, recentChats, languages, fetchChatMessages, navigate, selectedChat]);

  // Redirect to /translate if pageId is provided but not found in recentChats
  useEffect(() => {
    if (pageId && recentChats.length > 0 && !recentChats.some(chat => chat.id === parseInt(pageId))) {
      navigate('/translate', { replace: true });
    }
    // Also redirect if pageId is provided but recentChats is empty (after initial load)
    else if (pageId && recentChats.length === 0 && languages.length > 0) {
      // Check if we've already tried to fetch chats
      const hasFetched = sessionStorage.getItem('hasFetchedChatsForPage' + pageId);
      if (!hasFetched) {
        sessionStorage.setItem('hasFetchedChatsForPage' + pageId, 'true');
        fetchChats();
      } else {
        // If we've already fetched and still no chats, redirect
        navigate('/translate', { replace: true });
      }
    }
    
    // Cleanup function to clear sessionStorage when component unmounts
    return () => {
      if (pageId) {
        sessionStorage.removeItem('hasFetchedChatsForPage' + pageId);
      }
    };
  }, [pageId, recentChats, languages.length, navigate, fetchChats]);

  useEffect(() => {
    connectWebSocket();

    return () => {
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, [connectWebSocket]);

  useEffect(() => {
    if (wsRef.current) {
      wsRef.current.addEventListener('message', handleWebSocketMessage);
    }

    return () => {
      if (wsRef.current) {
        wsRef.current.removeEventListener('message', handleWebSocketMessage);
      }
    };
  }, [wsRef.current, handleWebSocketMessage]);

  useEffect(() => {
    if (inputMessage === "" && textAreaRef.current) {
      textAreaRef.current.style.minHeight = `${UI_CONFIG.TEXTAREA_MIN_HEIGHT}px`;
    }
  }, [inputMessage]);

  useEffect(() => {
    const textarea = textAreaRef.current;
    if (!textarea) return;

    textarea.addEventListener('input', handleTextAreaInput);
    return () => textarea.removeEventListener('input', handleTextAreaInput);
  }, [handleTextAreaInput]);

  useEffect(() => {
    if (isDesktop) {
      setIsMenuCollapsed(false);
    }
    
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [isDesktop, handleResize]);

  useEffect(() => {
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [handleClickOutside]);

  // Typing Effect
  useEffect(() => {
    if (!isTypingEffectEnabled || selectedChat !== null) {
      return;
    }

    const typingSpeed = isDeleting ? TYPING_EFFECT_SPEEDS.DELETING : TYPING_EFFECT_SPEEDS.TYPING;
    const currentSentence = PLACEHOLDER_SENTENCES[sentenceIndex];

    const timeout = setTimeout(() => {
      if (isDeleting) {
        setPlaceholderText(prev => prev.slice(0, -1));
        if (placeholderText === '') {
          setIsDeleting(false);
          setSentenceIndex((prev) => (prev + 1) % PLACEHOLDER_SENTENCES.length);
        }
      } else {
        if (placeholderText.length < currentSentence.length) {
          setPlaceholderText(currentSentence.slice(0, placeholderText.length + 1));
        } else {
          setTimeout(() => setIsDeleting(true), TYPING_EFFECT_SPEEDS.PAUSE_DURATION);
        }
      }
    }, typingSpeed);

    return () => clearTimeout(timeout);
  }, [placeholderText, isDeleting, sentenceIndex, selectedChat, isTypingEffectEnabled]);

  return (
    <div className="translate-page">
      <div 
        className={`connection-status ${isMobileMenuLeft ? 'side_left' : 'side_right'}`} 
        title={`WebSocket: ${wsStatus}`}
      >
        <div className={`status-dot ${wsStatus}`}></div>
      </div>
      
      <div className="translate-container">
        <div className="chat-section">
          <div className={`chat-messages ${urlLoading ? 'loading-blur' : ''}`} ref={chatContainerRef}>
            {selectedChat === null ? (
              <TranslateSplash />
            ) : isLoading ? (
              <div> </div>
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
              </>
            )}
          </div>
          
          <div className={`chat-input ${!selectedChat && !pageId ? 'welcome' : ''}`}>
            {!selectedChat && !pageId && (
              <div className="welcomer">
                <img src="/assets/gifs/6.gif" className='bot-think' />
                <span>{MESSAGES.GREETING}</span>
              </div>
            )}
            
            <textarea
              ref={textAreaRef}
              dir="auto"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder={displayPlaceholder}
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
                
                {selectedChat == null && (
                  <button 
                    className="fastChange" 
                    onClick={handleLanguageSwap} 
                    title="تغییر جهت ترجمه"
                  >
                    <FontAwesomeIcon icon={faRotate} />
                  </button>
                )}
              </div>
              
              {selectedChat == null ? (
                <button 
                  disabled={isPageMakerDisabled}
                  className="translateButton" 
                  onClick={handleNewPage} 
                  ref={pageMakerButton}
                >
                  {MESSAGES.CREATE_PAGE}
                </button>
              ) : (
                <button 
                  className="translateButton" 
                  onClick={handleSendMessage}
                >
                  {MESSAGES.TRANSLATE}
                </button>
              )}
            </div>
          </div>
        </div>
        
        <div className={`side-menu ${isMenuCollapsed ? 'collapsed' : ''}`}>
          <button className="collapse-btn" onClick={handleCollapseClick}>
            <FontAwesomeIcon icon={isMenuCollapsed ? faBars : faXmark} />
          </button>
          
          <button onClick={makeNewPage} className="plus-button">
            <FontAwesomeIcon icon={faPlus} />
          </button>
          
          <Link to="/dashboard" className="home-link">
            <button className="profile-button">
              <img src="https://img.icons8.com/ios-filled/50/000000/user-male-circle.png" alt="" />
            </button>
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
                navigate={navigate}
              />
            ))}
          </div>
        </div>
          
        <div className="side-menu-mobile">
          <Link className="prof-parent" to="/dashboard">
            <button 
              className={`profile-button ${isMobileMenuLeft ? 'side_left' : 'side_right'}
              ${hasMounted && isMenuCollapsed ? 'menu_closed' : ''}`}
            >
              <img src="https://img.icons8.com/ios-filled/50/000000/user-male-circle.png" alt="" />
            </button>
          </Link>
          
          <i className="title">{selectedChat?.name}</i>
          
          <button 
            className={`mobile-menu-trigger ${isMenuCollapsed ? 'black' : 'white'} ${isMobileMenuLeft ? 'side_left' : 'side_right'}`} 
            onClick={handleMobileMenuClick}
          >
            <FontAwesomeIcon icon={isMenuCollapsed ? faBars : faArrowRight} />
          </button>
          
          <div 
            className={`side-mobile 
             ${isMobileMenuLeft ? 'side_left' : 'side_right'}
             ${hasMounted && isMenuCollapsed ? 'collapsed' : ''}
             ${hasMounted && wasMenuOpen && isMenuCollapsed ? 'animate' : ''}`} 
            ref={sideMenuRef}
          >
            <button 
              className="side-new" 
              onClick={() => {
                makeNewPage(); 
                setIsMenuCollapsed(true);
              }}
            >
              {MESSAGES.NEW_PAGE}
            </button>
            
            {recentChats.map((chat) => (
              <RecentChatItem
                key={chat.id}
                name={chat.name}
                timestamp={chat.timestamp}
                lastMessage={chat.lastMessage}
                onClick={() => {
                  handleChatClick(chat);
                  setIsMenuCollapsed(true);
                }}
                id={chat.id}
                selectedChat={selectedChat}
                setSelectedChat={setSelectedChat}
                fetchChats={fetchChats}
                setSourceLanguage={setSourceLanguage}
                setTargetLanguage={setTargetLanguage}
                navigate={navigate}
              />
            ))}
            <div className="gap-filler"></div>
          </div>
        </div>
        
        {!isMenuCollapsed && windowWidth <= UI_CONFIG.MOBILE_BREAKPOINT && (
          <div className="menu-overlay" onClick={() => setIsMenuCollapsed(true)}></div>
        )}
      </div>
    </div>
  );
};

export default Translate;