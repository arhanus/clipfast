"use client";
import { useState, useEffect } from "react";
import api from "@/lib/axios";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Mail, MessageCircle, Clock, Send, CheckCircle } from "lucide-react";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [remainingTime, setRemainingTime] = useState(0);

  // Check rate limit on component mount and update remaining time
  useEffect(() => {
    const checkRateLimit = () => {
      const lastEmailTime = localStorage.getItem('lastEmailSent');
      if (lastEmailTime) {
        const timeSinceLastEmail = Date.now() - parseInt(lastEmailTime);
        const fiveMinutes = 5 * 60 * 1000; // 5 minutes in milliseconds
        
        if (timeSinceLastEmail < fiveMinutes) {
          const remaining = Math.ceil((fiveMinutes - timeSinceLastEmail) / 1000);
          setRemainingTime(remaining);
        } else {
          setRemainingTime(0);
        }
      }
    };

    checkRateLimit();
    
    // Update remaining time every second
    const interval = setInterval(() => {
      if (remainingTime > 0) {
        setRemainingTime(prev => Math.max(0, prev - 1));
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [remainingTime]);

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    
    // Check rate limit
    const lastEmailTime = localStorage.getItem('lastEmailSent');
    if (lastEmailTime) {
      const timeSinceLastEmail = Date.now() - parseInt(lastEmailTime);
      const fiveMinutes = 5 * 60 * 1000; // 5 minutes in milliseconds
      
      if (timeSinceLastEmail < fiveMinutes) {
        const remainingSeconds = Math.ceil((fiveMinutes - timeSinceLastEmail) / 1000);
        setRemainingTime(remainingSeconds);
        setError(`Please wait ${formatTime(remainingSeconds)} before sending another message.`);
        return;
      }
    }
    
    setLoading(true);
    
    if (!name || !email || !message) {
      setError("Please fill in all fields.");
      setLoading(false);
      return;
    }
    
    // Email validation
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      setError("Please enter a valid email address.");
      setLoading(false);
      return;
    }
    
    try {
      const response = await api.post("/api/mail", { name, email, message });
      console.log(response);
      
      // Store timestamp of successful email send
      localStorage.setItem('lastEmailSent', Date.now().toString());
      
      toast.success("Message sent successfully!");
      setSubmitted(true);
    } catch (error) {
      console.error(error);
      toast.error("Failed to send message. Please try again.");
      setError("Failed to send message. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const contactInfo = [
    {
      icon: Mail,
      title: "Email Us",
      description: "Send us an email anytime",
      value: "info@weezygo.com",
      action: "mailto:info@weezygo.com"
    },
    {
      icon: Clock,
      title: "Response Time",
      description: "We typically respond within",
      value: "2-4 hours",
      action: null
    },
  ];

  return (
    <div className="min-h-screen mt-16">
      <div className="container mx-auto px-4 py-12">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
            Get in Touch
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Have a question or need help? We&rsquo;d love to hear from you. 
            Send us a message and we&rsquo;ll respond as soon as possible.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-12 max-w-6xl mx-auto">
          {/* Contact Form */}
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="text-2xl flex items-center gap-2">
                <MessageCircle className="h-6 w-6 text-primary" />
                Send us a Message
              </CardTitle>
              <CardDescription>
                Fill out the form below and we&rsquo;ll get back to you within 24 hours.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {submitted ? (
                <div className="text-center py-8 mt-16">
                  <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold mb-2 text-green-600">
                    Thank you for reaching out!
                  </h3>
                  <p className="text-muted-foreground mb-6">
                    We&rsquo;ve received your message and will get back to you soon.
                  </p>
                  <Button 
                    onClick={() => {
                      setSubmitted(false);
                      setName("");
                      setEmail("");
                      setMessage("");
                    }}
                    variant="outline"
                  >
                    Send Another Message
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium" htmlFor="name">
                        Name *
                      </label>
                      <Input
                        id="name"
                        type="text"
                        placeholder="Your full name"
                        value={name}
                        onChange={e => setName(e.target.value)}
                        required
                        className="transition-all duration-200 focus:ring-2 focus:ring-primary/20"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium" htmlFor="email">
                        Email *
                      </label>
                      <Input
                        id="email"
                        type="email"
                        placeholder="your.email@example.com"
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        required
                        className="transition-all duration-200 focus:ring-2 focus:ring-primary/20"
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-sm font-medium" htmlFor="message">
                      Message *
                    </label>
                    <Textarea
                      id="message"
                      rows={6}
                      placeholder="Tell us how we can help you..."
                      value={message}
                      onChange={e => setMessage(e.target.value)}
                      className="min-h-[300px] max-h-[300px] transition-all duration-200 focus:ring-2 focus:ring-primary/20"
                      required
                    />
                  </div>
                  
                  {error && (
                    <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-3">
                      <p className="text-red-600 dark:text-red-400 text-sm">{error}</p>
                    </div>
                  )}
                  
                  <Button
                    type="submit"
                    className="w-full"
                    disabled={loading || remainingTime > 0}
                  >
                    {loading ? (
                      <div className="flex items-center gap-2">
                        <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                        Sending...
                      </div>
                    ) : remainingTime > 0 ? (
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4" />
                        Wait {formatTime(remainingTime)}
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <Send className="h-4 w-4" />
                        Send Message
                      </div>
                    )}
                  </Button>
                </form>
              )}
            </CardContent>
          </Card>

          {/* Contact Information */}
          <div className="space-y-6">
            
            
            <div className="grid gap-4">
              {contactInfo.map((info, index) => (
                <Card 
                  key={index} 
                  className={`transition-all duration-200 hover:shadow-md ${
                    info.action && info.action !== "#" ? "cursor-pointer hover:scale-[1.02]" : ""
                  }`}
                  onClick={() => {
                    if (info.action && info.action !== "#") {
                      window.open(info.action, "_blank");
                    }
                  }}
                >
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4">
                      <div className="bg-primary/10 p-3 rounded-lg">
                        <info.icon className="h-6 w-6 text-primary" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-lg mb-1">{info.title}</h3>
                        <p className="text-sm text-muted-foreground mb-2">{info.description}</p>
                        <p className="font-medium text-primary">{info.value}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* FAQ Section */}
            <Card className="mt-8">
              <CardHeader>
                <CardTitle className="text-lg">Frequently Asked Questions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h4 className="font-medium mb-1">How quickly do you respond?</h4>
                  <p className="text-sm text-muted-foreground">
                    We typically respond to all inquiries within 2-4 hours during business hours.
                  </p>
                </div>
                <div>
                  <h4 className="font-medium mb-1">Do you offer phone support?</h4>
                  <p className="text-sm text-muted-foreground">
                    Currently, we provide support only through email.
                  </p>
                </div>
                <div>
                  <h4 className="font-medium mb-1">Can you help with technical issues?</h4>
                  <p className="text-sm text-muted-foreground">
                    Absolutely! Our technical support team can help with any platform-related questions.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
} 