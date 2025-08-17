import { useEffect, useMemo } from "react";
import "../assets/css/anims.css";

const ANIMATION_GIFS = Array.from({ length: 5 }, (_, i) => `/assets/gifs/${i + 1}.gif`);

const getAnimationId = (url) => {
  const match = url.match(/\/(\d+)\./);
  return match ? match[1] : '1';
};

export const usePreloadImages = () => {
  useEffect(() => {
    ANIMATION_GIFS.forEach((url) => {
      const img = new Image();
      img.src = url;
    });
  }, []);
};

export const ShowRandomAnimation = () => {
  const animationData = useMemo(() => {
    const randomIndex = Math.floor(Math.random() * ANIMATION_GIFS.length);
    const url = ANIMATION_GIFS[randomIndex];
    return {
      url,
      id: getAnimationId(url)
    };
  }, []);

  return (
    <img 
      src={animationData.url} 
      alt="Thinking" 
      id={`anim-${animationData.id}`} 
    />
  );
};

export const NotSoRandomAnimation = ({ messageId }) => {
  const animationData = useMemo(() => {
    const index = Math.floor((Math.abs(messageId) % 10) / 2);
    const url = ANIMATION_GIFS[index];
    return {
      url,
      id: getAnimationId(url)
    };
  }, [messageId]);

  return (
    <img 
      src={animationData.url} 
      alt="Thinking" 
      id={`anim-${animationData.id}`} 
    />
  );
};