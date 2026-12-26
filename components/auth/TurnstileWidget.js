"use client";

import { useEffect, useRef } from "react";

export function TurnstileWidget({ action, onToken, resetKey = 0 }) {
  const container = useRef(null);
  const callbackRef = useRef(onToken);
  const widgetId = useRef(null);
  useEffect(() => {
    callbackRef.current = onToken;
  }, [onToken]);

  useEffect(() => {
    const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
    const element = container.current;
    if (!siteKey || !element) return undefined;
    const render = () => {
      if (!window.turnstile || element.dataset.rendered) return;
      widgetId.current = window.turnstile.render(element, {
        sitekey: siteKey,
        action,
        callback: (token) => callbackRef.current(token),
        "expired-callback": () => callbackRef.current(""),
        "error-callback": () => callbackRef.current(""),
      });
      element.dataset.rendered = "true";
    };
    const existing = document.querySelector('script[src="https://challenges.cloudflare.com/turnstile/v0/api.js"]');
    if (existing) render();
    else {
      const script = document.createElement("script");
      script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js";
      script.async = true;
      script.defer = true;
      script.onload = render;
      document.head.appendChild(script);
    }
    return () => { if (window.turnstile && widgetId.current !== null) window.turnstile.remove(widgetId.current); element.innerHTML = ""; };
  }, [action]);

  useEffect(() => {
    if (window.turnstile && widgetId.current !== null && resetKey > 0) window.turnstile.reset(widgetId.current);
  }, [resetKey]);

  return <div ref={container} className="min-h-16" aria-label="Security check" />;
}
