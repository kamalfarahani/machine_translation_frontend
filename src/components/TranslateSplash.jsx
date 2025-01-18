import React from 'react';
import '../assets/css/translatesplash.css';
import MessageCard from './MessageCard';

const TranslateSplash = () => {
  const welcomeMessage = {
    message: ".سلام حالتون چطوره ؟ لطفا متن مورد نظرتون رو برای ترجمه بفرستین",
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
