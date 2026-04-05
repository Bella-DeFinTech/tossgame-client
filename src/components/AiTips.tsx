import { useEffect, useState, useCallback, useRef, useMemo, memo } from "react";
import Image from "next/image";
import Spinner from "./Spinner";

interface AiTipsProps {
  text: string;
  onClose: () => void;
  aiTipsDisabled: boolean;
  aiTipsOpen: boolean;
}

const AiTips = ({ text, onClose, aiTipsDisabled, aiTipsOpen }: AiTipsProps) => {
  const [displayText, setDisplayText] = useState<string[]>([]);
  const closeTimeoutId = useRef<NodeJS.Timeout | null>(null);
  const intervalId = useRef<NodeJS.Timeout | null>(null);
  const currentIndexRef = useRef<number>(0);
  const wordArrayRef = useRef<string[]>([]);
  const isAnimatingRef = useRef<boolean>(false);

  const words = useMemo(() => {
    return text.split(" ");
  }, [text]);

  const animateText = useCallback(() => {
    if (isAnimatingRef.current) return;
    
    isAnimatingRef.current = true;
    currentIndexRef.current = 0;
    wordArrayRef.current = [];
    intervalId.current = setInterval(() => {
      if (currentIndexRef.current < words.length) {
        wordArrayRef.current.push(words[currentIndexRef.current]);
        setDisplayText([...wordArrayRef.current]);
        currentIndexRef.current++;
      } else {
        if (intervalId.current) {
          clearInterval(intervalId.current);
        }
        closeTimeoutId.current = setTimeout(() => {
          isAnimatingRef.current = false;
          onClose();
        }, 9000);
      }
    }, 300);
  }, [words, onClose]);

  useEffect(() => {
    if (text && !aiTipsDisabled) {
      // Clean previous animation
      if (intervalId.current) {
        clearInterval(intervalId.current);
      }
      if (closeTimeoutId.current) {
        clearTimeout(closeTimeoutId.current);
      }
      isAnimatingRef.current = false;
      animateText();
    }

    if (aiTipsDisabled) {
      closeTimeoutId.current = setTimeout(onClose, 5000);
    }

    return () => {
      if (intervalId.current) {
        clearInterval(intervalId.current);
      }
      if (closeTimeoutId.current) {
        clearTimeout(closeTimeoutId.current);
      }
      isAnimatingRef.current = false;
    };
  }, [text, aiTipsDisabled]);

  if (!aiTipsOpen) {
    return null;
  }
  return aiTipsDisabled ? (
    <div className="absolute bottom-full mb-1 left-1/2 transform -translate-x-1/2 text-base w-40 h-12">Flip the coin to see more tips!</div>
  ) : (
    <div className="absolute bottom-full left-1/2 w-[30rem] h-[11rem] transform -translate-x-1/2">
      <Image
        src="/ai_tips_bubble.png"
        alt="ai tips bubble"
        fill
        priority
        className="object-contain opacity-90"
      />
      <div className="absolute inset-0 flex items-center justify-center px-12 pb-12 pt-5 text-lg">
        {text ? displayText.join(" ") : <Spinner />}
      </div>
    </div>
  );
}

export default memo(AiTips);