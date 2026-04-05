import { useEffect, useState, useCallback, useRef, useMemo } from "react";
import Image from "next/image";
import Spinner from "./Spinner";

interface ChatPopupProps {
  text: string;
  onClose: () => void;
}

export default function ChatPopup({ text, onClose }: ChatPopupProps) {
  const [displayText, setDisplayText] = useState<string[]>([]);
  const closeTimeoutId = useRef<NodeJS.Timeout | null>(null);
  const intervalId = useRef<NodeJS.Timeout | null>(null);

  const words = useMemo(() => {
    return text.split(" ");
  }, [text]);

  const animateText = useCallback(() => {
    let currentIndex = 0;
    const wordArray: string[] = [];
    intervalId.current = setInterval(() => {
      if (currentIndex < words.length) {
        wordArray.push(words[currentIndex]);
        setDisplayText([...wordArray]);
        currentIndex++;
      } else {
        if (intervalId.current) {
          clearInterval(intervalId.current);
        }
        closeTimeoutId.current = setTimeout(onClose, 9000);
      }
    }, 300);
  }, [words, onClose]);

  useEffect(() => {
    if (text) {
      animateText();
    }

    return () => {
      if (intervalId.current) {
        clearInterval(intervalId.current);
      }
      if (closeTimeoutId.current) {
        clearTimeout(closeTimeoutId.current);
      }
    };
  }, [text, animateText]);

  return (
    <div className="fixed top-1/2 left-1/2 w-[30rem] h-[11rem] transform -translate-x-1/2 -translate-y-1/2 z-50">
      <Image
        src="/chat_popup_bubble.png"
        alt="chat popup bubble"
        fill
        priority
        className="object-contain opacity-90"
      />
      <div className="absolute inset-0 flex items-center justify-center px-12 pb-1 pt-5 text-lg">
        {text ? displayText.join(" ") : <Spinner />}
      </div>
    </div>
  );
}