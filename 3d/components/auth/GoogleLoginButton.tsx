"use client";
import React, { useEffect, useRef, useState } from "react";
import Script from "next/script";

interface GoogleLoginButtonProps {
  onSuccess: (credential: string) => void;
  onError?: (error: any) => void;
  text?: "signin_with" | "signup_with" | "continue_with" | "signin";
  theme?: "outline" | "filled_black" | "filled_blue";
}

declare global {
  interface Window {
    google?: any;
  }
}

const GOOGLE_CLIENT_ID =
  process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ||
  "559186562512-9sgimbotc3v1pd4cu1vdpiafdvh153d5.apps.googleusercontent.com";

export default function GoogleLoginButton({
  onSuccess,
  onError,
  text = "continue_with",
  theme = "outline",
}: GoogleLoginButtonProps) {
  const buttonRef = useRef<HTMLDivElement>(null);
  const [scriptLoaded, setScriptLoaded] = useState(false);

  const initGoogle = () => {
    if (typeof window === "undefined" || !window.google?.accounts?.id) return;

    try {
      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: (response: any) => {
          if (response?.credential) {
            onSuccess(response.credential);
          } else {
            onError?.(new Error("No credential received from Google"));
          }
        },
      });

      if (buttonRef.current) {
        buttonRef.current.innerHTML = "";
        window.google.accounts.id.renderButton(buttonRef.current, {
          theme,
          size: "large",
          type: "standard",
          shape: "rectangular",
          text,
          logo_alignment: "left",
          width: 380,
        });
      }
    } catch (err) {
      console.error("Google Auth init error:", err);
      onError?.(err);
    }
  };

  useEffect(() => {
    if (typeof window !== "undefined" && window.google?.accounts?.id) {
      initGoogle();
    }
  }, [scriptLoaded, theme, text]);

  return (
    <>
      <Script
        src="https://accounts.google.com/gsi/client"
        strategy="afterInteractive"
        onLoad={() => {
          setScriptLoaded(true);
          initGoogle();
        }}
      />
      <div
        ref={buttonRef}
        style={{
          width: "100%",
          display: "flex",
          justifyContent: "center",
          minHeight: 44,
          overflow: "hidden",
        }}
      />
    </>
  );
}
