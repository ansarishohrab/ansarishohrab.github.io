import { useState } from "react";
import "./ContactForm.scss";

// No backend: builds a mailto: link so the visitor's own mail app sends it.
const ContactForm = ({ email }) => {
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  if (!email) return null;

  const href = `mailto:${email}?subject=${encodeURIComponent(
    `Portfolio contact from ${name || "a visitor"}`
  )}&body=${encodeURIComponent(message)}`;

  return (
    <section className="contact-form">
      <h3 className="h3">Send a Message</h3>
      <label>
        Your name
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          autoComplete="name"
          placeholder="Your name"
        />
      </label>
      <label>
        Message
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          rows={4}
          placeholder="Hi Sohrab, I saw your portfolio..."
        />
      </label>
      <a
        className="btn btn-primary"
        href={href}
        aria-disabled={!message.trim()}
        onClick={(e) => {
          if (!message.trim()) e.preventDefault();
        }}
      >
        Open Email App to Send
      </a>
    </section>
  );
};

export default ContactForm;
