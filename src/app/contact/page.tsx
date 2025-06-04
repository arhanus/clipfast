"use client";
import { useState } from "react";
import api from "@/lib/axios";
import { toast } from "@/components/ui/use-toast";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!name || !email || !message) {
      setError("Please fill in all fields.");
      return;
    }
    // Basit email kontrolü
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }
    try {
      const response = await api.post("/api/mail", { name, email, message });
      console.log(response);
    } catch (error) {
      console.error(error);
    }
    toast({
      title: "Success",
      description: "Message sent successfully.",
    });
    setSubmitted(true);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <div className="w-full max-w-md bg-sidebar border p-8 rounded-lg shadow-lg">
        <h1 className="text-2xl font-bold mb-6 text-center">Contact Us</h1>
        {submitted ? (
          <div className="text-green-600 text-center font-semibold">
            Thank you for reaching out! We will get back to you soon.
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block mb-1 font-medium" htmlFor="name">Name</label>
              <Input
                id="name"
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="block mb-1 font-medium" htmlFor="email">Email</label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="block mb-1 font-medium" htmlFor="message">Message</label>
              <Textarea
                id="message"
                rows={5}
                value={message}
                onChange={e => setMessage(e.target.value)}
                className="max-h-40 min-h-40"
                required
              />
            </div>
            {error && <div className="text-red-500 text-sm">{error}</div>}
            <button
              type="submit"
              className="w-full bg-primary text-white py-2 rounded hover:bg-primary/90 transition"
            >
              Send Message
            </button>
          </form>
        )}
      </div>
    </div>
  );
} 