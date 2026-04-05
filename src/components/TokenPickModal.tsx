import { useEffect, useState, useCallback, useRef, useMemo } from "react";
import Image from "next/image";
import Spinner from "./Spinner";

interface TokenPickModalProps {
  text: string;
  onClose: () => void;
}

export default function TokenPickModal({ text, onClose }: TokenPickModalProps) {
  const [displayText, setDisplayText] = useState<string[]>([]);
  const intervalId = useRef<NodeJS.Timeout | null>(null);

  const words = useMemo(() => {
    return text.replace(":", ":</br>").split(" ");
  }, [text]);

  const animateText = useCallback(() => {
    let currentIndex = 0;
    const wordArray: string[] = [];
    if (!intervalId.current) {
      intervalId.current = setInterval(() => {
        if (currentIndex < words.length) {
          wordArray.push(words[currentIndex]);
          setDisplayText([...wordArray]);
          currentIndex++;
        } else {
          if (intervalId.current) {
            clearInterval(intervalId.current);
          }
        }
      }, 300);
    }
  }, [words]);

  useEffect(() => {
    if (text) {
      animateText();
    }

    return () => {
      if (intervalId.current) {
        clearInterval(intervalId.current);
      }
    };
  }, [text, animateText]);

  return (
    <div className="w-full h-full flex flex-col justify-between items-center text-center text-base lg:text-2xl">
      <div>token pick</div>
      <div className="text-left w-[75%]">
        <div>{`based on your play style, we'll suggest a token that fits your vibe.`}</div>
        <div>{`just for fun - not financial advice :)`}</div>
      </div>
      {text ? (
        <div
          className="text-lg lg:text-3xl mb-3"
          dangerouslySetInnerHTML={{ __html: displayText.join(" ") }}
        />
      ) : (
        <Spinner />
      )}
      <div className="flex justify-center -mb-5 mt-10">
        <button
          onClick={onClose}
          className="relative w-[15rem] h-[2.3rem] lg:w-[24rem] lg:h-[3.7rem] cursor-pointer"
        >
          <Image
            src="/bet_btn.png"
            alt="ok button"
            fill
            priority
            className="object-contain"
          />
          <div className="absolute top-0 w-full h-full flex justify-center items-center">
            OK
          </div>
        </button>
      </div>
      <div className="text-xs lg:text-sm -mb-5">
        token pick is powered by{" "}
        <a
          className="underline"
          href="https://t.me/BellaSignalBot"
          target="_blank"
        >
          bella signal bot
        </a>
        , our ai-driven trade signal bot
      </div>
    </div>
  );
}
