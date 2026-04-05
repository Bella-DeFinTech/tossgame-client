import type { Metadata } from "next";
import { headers } from "next/headers";
import { cookieToInitialState } from "wagmi";
import "./globals.css";
import { Providers } from "../providers";
import { config } from "@/wagmi";

export const metadata: Metadata = {
  title: "Token Yugijo",
  description: "Powered by Randcast and Bella signal bot",
};

// Detect mobile device function
function isMobileDevice(userAgent: string): boolean {
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
    userAgent
  );
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const headersList = await headers();
  const userAgent = headersList.get("user-agent") || "";
  const isMobile = isMobileDevice(userAgent);

  const initialState = cookieToInitialState(config, headersList.get("cookie"));

  return (
    <html lang="en">
      <body className="min-h-screen h-dvh w-screen overflow-x-hidden">
        {isMobile ? (
          <div className="flex items-center justify-center min-h-screen bg-gray-900 text-white px-8">
            <div className="text-center max-w-md">
              <h1 className="text-2xl font-bold mb-4">📱</h1>
              <p className="text-lg leading-relaxed">
                {`This game isn't available on mobile yet.`}
                <br />
                <br />
                For the best experience, please play on a desktop.
              </p>
            </div>
          </div>
        ) : (
          <Providers initialState={initialState}>{children}</Providers>
        )}
      </body>
    </html>
  );
}
