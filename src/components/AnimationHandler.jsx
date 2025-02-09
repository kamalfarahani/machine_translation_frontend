import { useEffect } from "react";
import "../assets/css/anims.css"
const imageUrls = [
    "/assets/gifs/1.gif",
     "/assets/gifs/2.gif",
      "/assets/gifs/3.gif",
       "/assets/gifs/4.gif",
       "/assets/gifs/5.gif"
    ];

export const usePreloadImages = () => {
    imageUrls.forEach((url) => {
        const img = new Image();
        img.src = url;
    });
};

export const ShowRandomAnimation = () => {
    const randomIndex = Math.floor(Math.random() * imageUrls.length);
    const randomImageUrl = imageUrls[randomIndex];
    const number = randomImageUrl.match(/\/(\d+)\./)[1];
    return (
        <img src={randomImageUrl} alt="Thinking" id={`anim-${number}`} />
    )
}

export const NotSoRandomAnimation = (props) => {
    // based on 5 imageUrls
    const image = Math.floor((Math.abs(props.messageId) % 10) / 2);
    // console.log("chosed "+image +"for "+props.messageId);
    const randomImageUrl = imageUrls[image];
    const number = randomImageUrl.match(/\/(\d+)\./)[1];
    return (
        <img src={randomImageUrl} alt="Thinking" id={`anim-${number}`} />
    )
}