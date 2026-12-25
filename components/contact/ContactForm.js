"use client";

import { useState, useTransition, useId } from "react";
import { CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils/cn";

function Field({ id, label, error, required, children }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-navy">
        {label}
        {required && (
          <span className="ml-0.5 text-orange" aria-hidden="true">
            *
          </span>
        )}
      </label>
      {children}
      {error && (
        <p role="alert" className="text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}

const inputClass =
  "h-11 w-full rounded-lg border border-navy/15 bg-white px-3 text-sm text-ink placeholder:text-ink/40 focus:border-orange focus:outline-none focus:ring-2 focus:ring-orange/30";

function validate({ name, email, subject, message }) {
  const e = {};
  if (!name.trim() || name.trim().length < 2)
    e.name = "Name must be at least 2 characters.";
  if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    e.email = "Enter a valid email address.";
  if (!subject.trim() || subject.trim().length < 3)
    e.subject = "Subject must be at least 3 characters.";
  if (!message.trim() || message.trim().length < 10)
    e.message = "Message must be at least 10 characters.";
  return e;
}

export function ContactForm() {
  const nameId = useId();
  const emailId = useId();
  const subjectId = useId();
  const messageId = useId();

  const [fields, setFields] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [status, setStatus] = useState(null); // "success" | "error" | "setup"
  const [statusMessage, setStatusMessage] = useState("");
  const [isPending, startTransition] = useTransition();

  function set(key) {
    return (e) => setFields((prev) => ({ ...prev, [key]: e.target.value }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    setStatus(null);

    const errs = validate(fields);
    if (Object.keys(errs).length) {
      setFieldErrors(errs);
      return;
    }
    setFieldErrors({});

    startTransition(async () => {
      try {
        const res = await fetch("/api/contact", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(fields),
        });
        const data = await res.json();

        if (res.ok) {
          setStatus("success");
          setStatusMessage(
            "Thank you — your message has been sent. We will get back to you as soon as possible.",
          );
          setFields({ name: "", email: "", subject: "", message: "" });
          return;
        }

        if (data?.setup_required) {
          setStatus("setup");
          setStatusMessage(
            "The contact form email service has not yet been configured. " +
              "Please reach out directly using the email address on this page.",
          );
          return;
        }

        setStatus("error");
        setStatusMessage(
          data?.error ||
            "Something went wrong. Please try again or contact us directly.",
        );
      } catch {
        setStatus("error");
        setStatusMessage(
          "Could not reach the server. Check your connection and try again.",
        );
      }
    });
  }

  if (status === "success") {
    return (
      <div className="flex flex-col items-center gap-4 rounded-xl border border-green-200 bg-green-50 p-8 text-center">
        <CheckCircle2
          className="h-10 w-10 text-green-600"
          aria-hidden="true"
        />
        <p className="font-semibold text-green-800">Message sent</p>
        <p className="text-sm text-green-700">{statusMessage}</p>
        <button
          type="button"
          onClick={() => setStatus(null)}
          className="mt-2 text-sm font-medium text-orange hover:text-orange-dark"
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
      {status === "error" && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <AlertCircle
            className="mt-0.5 h-4 w-4 shrink-0"
            aria-hidden="true"
          />
          <span>{statusMessage}</span>
        </div>
      )}

      {status === "setup" && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800"
        >
          <AlertCircle
            className="mt-0.5 h-4 w-4 shrink-0"
            aria-hidden="true"
          />
          <span>{statusMessage}</span>
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <Field id={nameId} label="Full name" error={fieldErrors.name} required>
          <input
            id={nameId}
            type="text"
            autoComplete="name"
            value={fields.name}
            onChange={set("name")}
            placeholder="Ada Okafor"
            className={inputClass}
          />
        </Field>

        <Field
          id={emailId}
          label="Email address"
          error={fieldErrors.email}
          required
        >
          <input
            id={emailId}
            type="email"
            autoComplete="email"
            value={fields.email}
            onChange={set("email")}
            placeholder="ada@example.com"
            className={inputClass}
          />
        </Field>
      </div>

      <Field id={subjectId} label="Subject" error={fieldErrors.subject} required>
        <input
          id={subjectId}
          type="text"
          value={fields.subject}
          onChange={set("subject")}
          placeholder="What is your question about?"
          className={inputClass}
        />
      </Field>

      <Field id={messageId} label="Message" error={fieldErrors.message} required>
        <textarea
          id={messageId}
          value={fields.message}
          onChange={set("message")}
          rows={5}
          placeholder="Describe your question or issue in detail…"
          className="w-full resize-y rounded-lg border border-navy/15 bg-white px-3 py-2.5 text-sm text-ink placeholder:text-ink/40 focus:border-orange focus:outline-none focus:ring-2 focus:ring-orange/30"
        />
      </Field>

      <button
        type="submit"
        disabled={isPending}
        className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-orange text-sm font-semibold text-white transition-colors hover:bg-orange-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange focus-visible:ring-offset-2 disabled:opacity-60 disabled:pointer-events-none"
      >
        {isPending ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            Sending…
          </>
        ) : (
          "Send message"
        )}
      </button>
    </form>
  );
}
