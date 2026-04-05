'use client';

import Image from "next/image";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
}

export default function Modal({ isOpen, onClose, children }: ModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50">
      <div className="h-[22rem] md:h-[26rem] lg:h-[39rem] w-[34rem] md:w-[40rem] lg:w-[60rem] relative">
        <Image
          src="/modal_bg.png"
          alt="modal background"
          fill
          priority
          className="object-contain"
        />
        <div className="relative z-10 p-7 md:p-10 lg:p-16 h-full">
          {children}
        </div>
      </div>
    </div>
  );
}