"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";

export default function NewsletterSignup({ username }: { username: string }) {
  const trigger = useRef<HTMLAnchorElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [submission, setSubmission] = useState<"idle" | "sending" | "responded">("idle");
  const [showDetails, setShowDetails] = useState(false);
  const account = encodeURIComponent(username);

  useEffect(() => {
    if (open) input.current?.focus({ preventScroll: true });
  }, [open]);

  function closeSignup() {
    setOpen(false);
    setSubmission("idle");
    setShowDetails(false);
    trigger.current?.focus({ preventScroll: true });
  }

  function toggleSignup(event: MouseEvent<HTMLAnchorElement>) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (open) closeSignup();
    else setOpen(true);
  }

  function responseLoaded(frame: HTMLIFrameElement) {
    if (submission === "sending" && frame.contentDocument?.URL !== "about:blank") {
      setSubmission("responded");
    }
  }

  return (
    <div className="newsletter-signup" data-open={open} onKeyDown={event => {
      if (!open || event.key !== "Escape") return;
      event.preventDefault();
      closeSignup();
    }}>
      <a ref={trigger} href={"https://buttondown.com/" + account} onClick={toggleSignup} aria-expanded={open} aria-controls="newsletter-form">
        Subscribe by email
      </a>
      <div id="newsletter-form" className="newsletter-signup-reveal" inert={!open}>
        <form className="newsletter-signup-form" action={"https://buttondown.com/api/emails/embed-subscribe/" + account} method="post" target="newsletter-response" onSubmit={event => {
          if (submission === "sending") {
            event.preventDefault();
            return;
          }
          setShowDetails(false);
          setSubmission("sending");
        }}>
          <label className="sr-only" htmlFor="newsletter-email">Email address</label>
          <input ref={input} id="newsletter-email" type="email" name="email" placeholder="Email address" autoComplete="email" required />
          <input type="hidden" name="embed" value="1" />
          <button type="submit" aria-disabled={submission === "sending"}>Subscribe</button>
        </form>
      </div>
      {open && (
        <div className="newsletter-signup-response">
          <p role="status">
            {submission === "sending" && "Submitting…"}
            {submission === "responded" && "Check your inbox to confirm."}
          </p>
          {submission === "responded" && (
            <button type="button" aria-expanded={showDetails} aria-controls="newsletter-response" onClick={() => setShowDetails(!showDetails)}>
              {showDetails ? "Hide signup details" : "No email? View signup details"}
            </button>
          )}
          <iframe id="newsletter-response" name="newsletter-response" title="Signup details from Buttondown" hidden={!showDetails} onLoad={event => responseLoaded(event.currentTarget)} />
        </div>
      )}
    </div>
  );
}
