import React, { useMemo } from 'react';
import '../assets/css/translatesplash.css';
import MessageCard from './MessageCard';

const TranslateSplash = ({ customMessage, language = 'fa' }) => {
  const messages = {
    fa: "سلام حالتون چطوره؟ لطفا یکی از صفحات قبلی را انتخاب یا صفحه‌ی جدیدی را جهت ترجمه ایجاد نمایید",
    en: "Hello, how are you? Please select one of the previous pages or create a new page for translation"
  };

  const welcomeMessage = useMemo(() => ({
    message: customMessage || messages[language] || messages.fa,
    sender: "assistant",
    chatId: "welcome",
    messageId: `welcome-msg-${Date.now()}`
  }), [customMessage, language, messages]);

  return (
    <div className="translate-splash" role="main" aria-label="Translation welcome screen">
      <MessageCard {...welcomeMessage} />
    </div>
  );
};

export default TranslateSplash;
