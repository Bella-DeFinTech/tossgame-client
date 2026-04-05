import Image from "next/image";

interface FundsModalProps {
  onClose: () => void;
}

export default function FundsModal({ onClose }: FundsModalProps) {

  return (
    <div className="text-xl lg:text-3xl flex flex-col items-center justify-between h-full">
      <div className="text-center">Not Enough Funds</div>
      <div>
        <div className="mb-1 text-center">
        Your bet amount must be equal to or
        </div>
        <div className="mb-1 text-center">less than your available balance in</div>
        <div className="text-center">the Bet Stash.</div>
      </div>
      <div>
        <div className="mb-1 text-center">{`Need more funds? Click 'Bet Stash'`}</div>
        <div className="text-center">button to make a deposit!</div>
      </div>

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
  );
}
