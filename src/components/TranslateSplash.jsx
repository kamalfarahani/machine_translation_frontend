import React from 'react';
import '../assets/css/translatesplash.css';
import MessageCard from './MessageCard';

const TranslateSplash = () => {
  const welcomeMessage = {
    message: "سلام حالتون چطوره ? لطفا یکی از از صفحات قبلی را انتخاب یا صفحه ی جدیدی را جهت ترجمه ایجاد نمایید",
    sender: "assistant",
    chatId: "welcome",
    messageId: "welcome-msg"
  };

  return (
    <div className="translate-splash">
      <MessageCard {...welcomeMessage} />
    </div>
  );
};

export default TranslateSplash;
