import React, { useState, useEffect, useRef } from 'react';
import { BrowserRouter, Routes, Route, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './App.css';
import { Button } from './components/ui/button';
import { Input } from './components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from './components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/ui/tabs';
import { Badge } from './components/ui/badge';
import { Progress } from './components/ui/progress';
import { 
  MessageCircle, 
  Brain, 
  BarChart3, 
  Calendar,
  Send,
  Mic,
  MicOff,
  Upload,
  Globe,
  Stethoscope,
  Heart,
  Activity,
  Users,
  TrendingUp,
  Award,
  Clock,
  CheckCircle,
  XCircle,
  Play,
  Pause,
  Volume2,
  VolumeX,
  Home,
  Menu,
  X,
  Square,
  Navigation
} from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Language configurations
const LANGUAGES = {
  English: { code: 'en-US', name: 'English', flag: '🇺🇸' },
  Hindi: { code: 'hi-IN', name: 'हिन्दी', flag: '🇮🇳' },
  Telugu: { code: 'te-IN', name: 'తెలుగు', flag: '🇮🇳' },
  Tamil: { code: 'ta-IN', name: 'தமிழ்', flag: '🇮🇳' },
  Odia: { code: 'or-IN', name: 'ଓଡ଼ିଆ', flag: '🇮🇳' }
};

// Mobile Navigation Component
const MobileNav = ({ isOpen, setIsOpen }) => {
  const navigate = useNavigate();
  
  const navItems = [
    { path: '/', label: 'Home', icon: Home },
    { path: '/chat', label: 'Chat Assistant', icon: MessageCircle },
    { path: '/quiz', label: 'Health Quiz', icon: Brain },
    { path: '/analytics', label: 'Analytics', icon: BarChart3 }
  ];

  return (
    <div className={`mobile-nav-overlay ${isOpen ? 'active' : ''}`}>
      <div className="mobile-nav-content">
        <div className="mobile-nav-header">
          <h3 className="text-xl font-bold text-teal-600">Menu</h3>
          <Button variant="ghost" onClick={() => setIsOpen(false)}>
            <X className="h-6 w-6" />
          </Button>
        </div>
        <nav className="mobile-nav-items">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.path}
                onClick={() => {
                  navigate(item.path);
                  setIsOpen(false);
                }}
                className="mobile-nav-item"
              >
                <Icon className="h-6 w-6" />
                <span className="text-lg font-medium">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
};

// Voice Recognition Hook
const useVoiceRecognition = (language, onResult, onError) => {
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef(null);

  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = LANGUAGES[language]?.code || 'en-US';

      recognitionRef.current.onstart = () => setIsListening(true);
      recognitionRef.current.onend = () => setIsListening(false);
      
      recognitionRef.current.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        onResult(transcript);
      };

      recognitionRef.current.onerror = (event) => {
        onError(event.error);
        setIsListening(false);
      };
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, [language, onResult, onError]);

  const startListening = () => {
    if (recognitionRef.current && !isListening) {
      recognitionRef.current.lang = LANGUAGES[language]?.code || 'en-US';
      recognitionRef.current.start();
    }
  };

  const stopListening = () => {
    if (recognitionRef.current && isListening) {
      recognitionRef.current.stop();
    }
  };

  return { isListening, startListening, stopListening };
};

// Voice Control Component for Chat Responses
const VoiceControl = ({ text, messageId, language }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const utteranceRef = useRef(null);

  const speak = () => {
    if ('speechSynthesis' in window) {
      // Stop any current speech
      window.speechSynthesis.cancel();
      
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = LANGUAGES[language]?.code || 'en-US';
      utterance.rate = 0.8;
      utterance.pitch = 1;
      utterance.volume = 1;

      utterance.onstart = () => {
        setIsPlaying(true);
        setIsPaused(false);
      };
      
      utterance.onend = () => {
        setIsPlaying(false);
        setIsPaused(false);
      };
      
      utterance.onerror = () => {
        setIsPlaying(false);
        setIsPaused(false);
      };

      utteranceRef.current = utterance;
      window.speechSynthesis.speak(utterance);
    }
  };

  const pause = () => {
    if (window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
      window.speechSynthesis.pause();
      setIsPaused(true);
    }
  };

  const resume = () => {
    if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
      setIsPaused(false);
    }
  };

  const stop = () => {
    window.speechSynthesis.cancel();
    setIsPlaying(false);
    setIsPaused(false);
  };

  return (
    <div className="voice-control-panel bg-gray-50 rounded-lg p-3 mt-2 border border-gray-200">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Volume2 className="h-4 w-4 text-teal-600" />
          <span className="text-sm text-gray-600 font-medium">Voice Assistant</span>
          {isPlaying && (
            <div className="flex items-center space-x-1">
              <div className="w-1 h-4 bg-teal-500 animate-pulse rounded"></div>
              <div className="w-1 h-6 bg-teal-500 animate-pulse rounded" style={{animationDelay: '0.1s'}}></div>
              <div className="w-1 h-4 bg-teal-500 animate-pulse rounded" style={{animationDelay: '0.2s'}}></div>
            </div>
          )}
        </div>
        <div className="flex items-center space-x-2">
          {!isPlaying ? (
            <Button
              variant="outline"
              size="sm"
              onClick={speak}
              className="bg-teal-50 border-teal-200 hover:bg-teal-100 text-teal-700"
            >
              <Play className="h-4 w-4 mr-1" />
              Start
            </Button>
          ) : (
            <>
              {!isPaused ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={pause}
                  className="bg-yellow-50 border-yellow-200 hover:bg-yellow-100 text-yellow-700"
                >
                  <Pause className="h-4 w-4 mr-1" />
                  Pause
                </Button>
              ) : (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={resume}
                  className="bg-teal-50 border-teal-200 hover:bg-teal-100 text-teal-700"
                >
                  <Play className="h-4 w-4 mr-1" />
                  Resume
                </Button>
              )}
              <Button
                variant="outline"
                size="sm"
                onClick={stop}
                className="bg-red-50 border-red-200 hover:bg-red-100 text-red-700"
              >
                <Square className="h-4 w-4 mr-1" />
                Stop
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

// Chat Navigation Component
const ChatNavigation = ({ navigate }) => {
  return (
    <div className="chat-navigation bg-white rounded-lg shadow-sm border border-gray-200 p-3 mb-4">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center space-x-2">
          <Navigation className="h-4 w-4 text-teal-600" />
          <span className="text-sm font-medium text-gray-700">Quick Access</span>
        </div>
      </div>
      <div className="flex space-x-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => navigate('/quiz')}
          className="flex-1 bg-emerald-50 border-emerald-200 hover:bg-emerald-100 text-emerald-700"
        >
          <Brain className="h-4 w-4 mr-1" />
          Health Quiz
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => navigate('/analytics')}
          className="flex-1 bg-blue-50 border-blue-200 hover:bg-blue-100 text-blue-700"
        >
          <BarChart3 className="h-4 w-4 mr-1" />
          Analytics
        </Button>
      </div>
    </div>
  );
};

// Landing Page Component with Mobile-First Design
const LandingPage = () => {
  const navigate = useNavigate();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-teal-50 to-emerald-50">
      {/* Mobile Navigation */}
      <MobileNav isOpen={mobileNavOpen} setIsOpen={setMobileNavOpen} />
      
      {/* Header */}
      <header className="bg-white shadow-xl border-b-4 border-teal-500 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="bg-gradient-to-r from-teal-500 to-emerald-500 p-3 rounded-full shadow-lg">
                <Stethoscope className="h-7 w-7 text-white" />
              </div>
              <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-teal-600 to-emerald-600 bg-clip-text text-transparent">
                Health AI Assistant
              </h1>
            </div>
            
            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-4">
              <Button 
                onClick={() => navigate('/chat')}
                className="bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-600 hover:to-emerald-600 text-white px-6 py-3 rounded-full text-lg font-semibold shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300"
              >
                Get Started
              </Button>
            </div>
            
            {/* Mobile Menu Button */}
            <div className="md:hidden">
              <Button 
                variant="ghost" 
                onClick={() => setMobileNavOpen(true)}
                className="p-2"
              >
                <Menu className="h-7 w-7 text-teal-600" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section - Mobile-First */}
      <section className="py-12 md:py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-8 md:gap-12 items-center">
            <div className="space-y-6 md:space-y-8 text-center lg:text-left">
              <h2 className="text-4xl md:text-5xl font-bold text-gray-800 leading-tight">
                Your Personal
                <span className="bg-gradient-to-r from-teal-500 to-emerald-500 bg-clip-text text-transparent"> 
                  {' '}AI Health
                </span>
                <br />Companion
              </h2>
              <p className="text-lg md:text-xl text-gray-600 leading-relaxed max-w-2xl mx-auto lg:mx-0">
                Get instant, multilingual healthcare guidance powered by advanced AI. 
                From symptom analysis to wellness tips, we're here to support your health journey 24/7.
              </p>
              
              {/* Feature Badges - Mobile Optimized */}
              <div className="flex flex-wrap justify-center lg:justify-start gap-3 md:gap-4">
                <div className="flex items-center space-x-2 bg-white p-3 md:p-4 rounded-xl shadow-md hover:shadow-lg transition-shadow">
                  <Globe className="h-5 w-5 md:h-6 md:w-6 text-teal-500" />
                  <span className="text-gray-700 font-medium text-sm md:text-base">5 Languages</span>
                </div>
                <div className="flex items-center space-x-2 bg-white p-3 md:p-4 rounded-xl shadow-md hover:shadow-lg transition-shadow">
                  <Brain className="h-5 w-5 md:h-6 md:w-6 text-emerald-500" />
                  <span className="text-gray-700 font-medium text-sm md:text-base">AI-Powered</span>
                </div>
                <div className="flex items-center space-x-2 bg-white p-3 md:p-4 rounded-xl shadow-md hover:shadow-lg transition-shadow">
                  <Clock className="h-5 w-5 md:h-6 md:w-6 text-blue-500" />
                  <span className="text-gray-700 font-medium text-sm md:text-base">24/7 Available</span>
                </div>
              </div>
              
              {/* CTA Button - Mobile Optimized */}
              <div className="space-y-4">
                <Button 
                  onClick={() => navigate('/chat')}
                  className="w-full md:w-auto bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-600 hover:to-emerald-600 text-white px-8 md:px-12 py-4 md:py-5 rounded-full text-lg md:text-xl font-semibold shadow-2xl hover:shadow-3xl transform hover:scale-105 transition-all duration-300"
                >
                  Start Consultation
                  <MessageCircle className="ml-3 h-5 w-5 md:h-6 md:w-6" />
                </Button>
              </div>
            </div>
            
            {/* Hero Image - Mobile Responsive */}
            <div className="relative order-first lg:order-last">
              <img 
                src="https://images.unsplash.com/photo-1576091160550-2173dba999ef?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2NzV8MHwxfHNlYXJjaHwxfHxoZWFsdGhjYXJlfGVufDB8fHx8MTc1NzkzODU2N3ww&ixlib=rb-4.1.0&q=85"
                alt="Healthcare Technology"
                className="rounded-2xl shadow-2xl w-full h-64 md:h-96 object-cover"
              />
              <div className="absolute -top-2 -right-2 md:-top-4 md:-right-4 bg-white p-3 md:p-4 rounded-full shadow-xl animate-bounce-gentle">
                <Heart className="h-6 w-6 md:h-8 md:w-8 text-red-500" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section - Mobile-First Cards */}
      <section className="py-16 md:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <h3 className="text-3xl md:text-4xl font-bold text-center text-gray-800 mb-12 md:mb-16">
            Comprehensive Health Support
          </h3>
          <div className="grid gap-6 md:gap-8 md:grid-cols-2 lg:grid-cols-3">
            {/* Chat Assistant Card */}
            <Card 
              className="hover:shadow-xl transition-all duration-300 border-t-4 border-teal-500 cursor-pointer transform hover:scale-105"
              onClick={() => navigate('/chat')}
            >
              <CardHeader className="text-center pb-4">
                <div className="bg-teal-100 w-16 h-16 md:w-20 md:h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <MessageCircle className="h-8 w-8 md:h-10 md:w-10 text-teal-600" />
                </div>
                <CardTitle className="text-xl md:text-2xl text-gray-800">AI Chat Assistant</CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <p className="text-gray-600 text-base md:text-lg leading-relaxed">
                  Get instant responses to health questions with our ChatGPT-like interface 
                  supporting 5 different languages with voice assistance.
                </p>
              </CardContent>
            </Card>

            {/* Health Quiz Card */}
            <Card 
              className="hover:shadow-xl transition-all duration-300 border-t-4 border-emerald-500 cursor-pointer transform hover:scale-105"
              onClick={() => navigate('/quiz')}
            >
              <CardHeader className="text-center pb-4">
                <div className="bg-emerald-100 w-16 h-16 md:w-20 md:h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Brain className="h-8 w-8 md:h-10 md:w-10 text-emerald-600" />
                </div>
                <CardTitle className="text-xl md:text-2xl text-gray-800">Health Quiz</CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <p className="text-gray-600 text-base md:text-lg leading-relaxed">
                  Test your health knowledge with our interactive quiz featuring 
                  25 questions, realistic scoring, and personalized feedback.
                </p>
              </CardContent>
            </Card>

            {/* Analytics Dashboard Card */}
            <Card 
              className="hover:shadow-xl transition-all duration-300 border-t-4 border-blue-500 cursor-pointer transform hover:scale-105 md:col-span-2 lg:col-span-1"
              onClick={() => navigate('/analytics')}
            >
              <CardHeader className="text-center pb-4">
                <div className="bg-blue-100 w-16 h-16 md:w-20 md:h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <BarChart3 className="h-8 w-8 md:h-10 md:w-10 text-blue-600" />
                </div>
                <CardTitle className="text-xl md:text-2xl text-gray-800">Analytics Dashboard</CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <p className="text-gray-600 text-base md:text-lg leading-relaxed">
                  Track your health journey with insights, quiz scores, 
                  and personalized daily wellness suggestions.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section - Mobile Optimized */}
      <section className="py-16 md:py-20 bg-gradient-to-r from-teal-500 via-blue-500 to-emerald-500">
        <div className="max-w-4xl mx-auto text-center px-4">
          <h3 className="text-3xl md:text-4xl font-bold text-white mb-6">
            Ready to Take Control of Your Health?
          </h3>
          <p className="text-lg md:text-xl text-teal-100 mb-8 md:mb-10 leading-relaxed">
            Join thousands of users who trust our AI-powered health assistant 
            for reliable healthcare guidance in multiple languages.
          </p>
          <Button 
            onClick={() => navigate('/chat')}
            className="w-full sm:w-auto bg-white text-teal-600 hover:bg-gray-100 px-8 md:px-12 py-4 md:py-5 rounded-full text-lg md:text-xl font-semibold shadow-2xl hover:shadow-3xl transform hover:scale-105 transition-all duration-300"
          >
            Start Your Health Journey
          </Button>
        </div>
      </section>
    </div>
  );
};

// Enhanced Chat Component with Voice Recognition and Better Voice Controls
const ChatAssistant = () => {
  const navigate = useNavigate();
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [language, setLanguage] = useState('English');
  const [sessionId] = useState(() => `session_${Date.now()}_${Math.random()}`);
  const [isLoading, setIsLoading] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    loadChatHistory();
  }, []);

  const loadChatHistory = async () => {
    try {
      const response = await axios.get(`${API}/chat/history/${sessionId}`);
      if (response.data.history && response.data.history.length > 0) {
        const formattedHistory = response.data.history.map(msg => ([
          {
            text: msg.message,
            isUser: true,
            timestamp: new Date(msg.timestamp)
          },
          {
            text: msg.response,
            isUser: false,
            timestamp: new Date(msg.timestamp)
          }
        ])).flat();
        setMessages(formattedHistory);
      }
    } catch (error) {
      console.error('Error loading chat history:', error);
    }
  };

  // Voice Recognition Setup
  const handleVoiceResult = (transcript) => {
    setInputMessage(transcript);
  };

  const handleVoiceError = (error) => {
    console.error('Voice recognition error:', error);
  };

  const { isListening, startListening, stopListening } = useVoiceRecognition(
    language, 
    handleVoiceResult, 
    handleVoiceError
  );

  // Enhanced streaming message simulation
  const simulateStreamingResponse = (fullResponse, callback) => {
    const words = fullResponse.split(' ');
    let currentIndex = 0;
    let currentText = '';
    
    const streamInterval = setInterval(() => {
      if (currentIndex < words.length) {
        currentText += (currentIndex > 0 ? ' ' : '') + words[currentIndex];
        callback(currentText, false);
        currentIndex++;
      } else {
        callback(currentText, true);
        clearInterval(streamInterval);
        setIsStreaming(false);
      }
    }, 80); // Slightly faster streaming
    
    return streamInterval;
  };

  const sendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return;

    const userMessage = {
      text: inputMessage,
      isUser: true,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    const currentInput = inputMessage;
    setInputMessage('');
    setIsLoading(true);
    setIsStreaming(true);

    // Add placeholder for streaming response
    const streamingMessageId = Date.now();
    setMessages(prev => [...prev, {
      id: streamingMessageId,
      text: '',
      isUser: false,
      timestamp: new Date(),
      isStreaming: true
    }]);

    try {
      const response = await axios.post(`${API}/chat`, {
        message: currentInput,
        session_id: sessionId,
        language: language
      });

      const fullResponse = response.data.response;
      
      // Simulate streaming
      simulateStreamingResponse(fullResponse, (partialText, isComplete) => {
        setMessages(prev => prev.map(msg => 
          msg.id === streamingMessageId 
            ? { ...msg, text: partialText, isStreaming: !isComplete }
            : msg
        ));
      });

    } catch (error) {
      console.error('Error sending message:', error);
      setMessages(prev => prev.map(msg => 
        msg.id === streamingMessageId 
          ? { 
              ...msg, 
              text: 'Sorry, there was an error processing your request. Please try again.',
              isError: true,
              isStreaming: false
            }
          : msg
      ));
      setIsStreaming(false);
    } finally {
      setIsLoading(false);
    }
  };

  const handleImageUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async () => {
      const base64 = reader.result.split(',')[1];
      
      const imageMessage = {
        text: "📷 Medical image uploaded for analysis",
        isUser: true,
        timestamp: new Date(),
        isImage: true
      };

      setMessages(prev => [...prev, imageMessage]);
      setIsLoading(true);

      try {
        const response = await axios.post(`${API}/analyze-image`, {
          image_base64: base64,
          session_id: sessionId,
          language: language
        });

        const analysisMessage = {
          text: response.data.analysis,
          isUser: false,
          timestamp: new Date()
        };

        setMessages(prev => [...prev, analysisMessage]);
      } catch (error) {
        console.error('Error analyzing image:', error);
        const errorMessage = {
          text: 'Sorry, there was an error analyzing the image. Please try again.',
          isUser: false,
          timestamp: new Date(),
          isError: true
        };
        setMessages(prev => [...prev, errorMessage]);
      } finally {
        setIsLoading(false);
      }
    };

    reader.readAsDataURL(file);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-teal-50 to-emerald-50">
      {/* Mobile Navigation */}
      <MobileNav isOpen={mobileNavOpen} setIsOpen={setMobileNavOpen} />
      
      {/* Enhanced Header - Mobile-First */}
      <div className="bg-white shadow-xl border-b-4 border-teal-500 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-3 md:py-4">
          <div className="flex items-center justify-between">
            <Link to="/" className="flex items-center space-x-2 md:space-x-3">
              <div className="bg-gradient-to-r from-teal-500 to-emerald-500 p-2 md:p-3 rounded-full shadow-lg">
                <Stethoscope className="h-5 w-5 md:h-6 md:w-6 text-white" />
              </div>
              <h1 className="text-lg md:text-2xl font-bold text-teal-600">Health AI Assistant</h1>
            </Link>
            
            <div className="flex items-center space-x-2 md:space-x-4">
              {/* Language Switcher - Mobile Optimized */}
              <select 
                value={language} 
                onChange={(e) => setLanguage(e.target.value)}
                className="bg-teal-50 border border-teal-200 rounded-lg px-2 py-1 md:px-3 md:py-2 text-sm md:text-base focus:outline-none focus:ring-2 focus:ring-teal-500 min-w-[100px]"
              >
                {Object.entries(LANGUAGES).map(([key, lang]) => (
                  <option key={key} value={key}>
                    {lang.flag} {lang.name}
                  </option>
                ))}
              </select>
              
              {/* Book Appointment Button */}
              <Button 
                onClick={() => window.open('https://www.mfine.co/online-doctor-consultation/', '_blank')}
                className="hidden md:flex bg-emerald-500 hover:bg-emerald-600 text-white"
              >
                Book Appointment
              </Button>
              
              {/* Mobile Menu */}
              <div className="md:hidden">
                <Button 
                  variant="ghost" 
                  onClick={() => setMobileNavOpen(true)}
                  className="p-2"
                >
                  <Menu className="h-6 w-6 text-teal-600" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Chat Interface - Mobile-First */}
      <div className="max-w-4xl mx-auto p-2 md:p-4 h-[calc(100vh-80px)] md:h-[calc(100vh-90px)] flex flex-col">
        
        {/* Chat Navigation */}
        <ChatNavigation navigate={navigate} />

        {/* Messages Container - Optimized for Mobile */}
        <div className="flex-1 overflow-y-auto mb-3 md:mb-4 bg-white rounded-lg shadow-lg p-3 md:p-4">
          {messages.length === 0 && (
            <div className="text-center py-8 md:py-12">
              <div className="bg-teal-100 w-16 h-16 md:w-20 md:h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                <MessageCircle className="h-8 w-8 md:h-10 md:w-10 text-teal-600" />
              </div>
              <h3 className="text-lg md:text-xl font-semibold text-gray-700 mb-2">
                Welcome to Health AI Assistant
              </h3>
              <p className="text-gray-500 text-sm md:text-base px-4">
                Ask me any health-related question and I'll provide helpful guidance in {language}.
              </p>
            </div>
          )}
          
          {messages.map((message, index) => (
            <div key={index} className={`mb-6 ${message.isUser ? 'flex justify-end' : 'flex justify-start'}`}>
              <div className={`max-w-[85%] md:max-w-xs lg:max-w-md ${
                message.isUser ? 'text-right' : 'text-left'
              }`}>
                <div className={`px-3 md:px-4 py-2 md:py-3 rounded-2xl ${
                  message.isUser 
                    ? 'bg-gradient-to-r from-teal-500 to-emerald-500 text-white' 
                    : message.isError 
                      ? 'bg-red-100 text-red-800 border border-red-200'
                      : 'bg-gray-100 text-gray-800'
                }`}>
                  <p className="text-sm md:text-base leading-relaxed whitespace-pre-wrap">
                    {message.text}
                    {message.isStreaming && <span className="animate-pulse">|</span>}
                  </p>
                  <div className="text-xs opacity-70 mt-1">
                    {message.timestamp.toLocaleTimeString()}
                  </div>
                </div>
                
                {/* Voice Control Panel - Below AI responses */}
                {!message.isUser && !message.isError && !message.isStreaming && message.text && (
                  <VoiceControl 
                    text={message.text} 
                    messageId={index} 
                    language={language}
                  />
                )}
              </div>
            </div>
          ))}
          
          {isLoading && (
            <div className="flex justify-start mb-4">
              <div className="bg-gray-100 px-3 md:px-4 py-2 md:py-3 rounded-2xl">
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                </div>
              </div>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area - Mobile-First with Voice Recognition */}
        <div className="bg-white rounded-lg shadow-lg p-3 md:p-4">
          {/* Mobile Book Appointment Button */}
          <div className="md:hidden mb-3">
            <Button 
              onClick={() => window.open('https://www.mfine.co/online-doctor-consultation/', '_blank')}
              className="w-full bg-emerald-500 hover:bg-emerald-600 text-white text-sm"
            >
              Book Doctor Appointment
            </Button>
          </div>
          
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
              className="border-teal-200 hover:bg-teal-50 p-2 md:p-3"
              title="Upload Medical Image"
            >
              <Upload className="h-4 w-4 md:h-5 md:w-5" />
            </Button>
            
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden"
            />
            
            <Input
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder={`Ask me anything about health in ${language}...`}
              className="flex-1 border-teal-200 focus:ring-teal-500 text-sm md:text-base"
              disabled={isLoading}
            />
            
            {/* Voice Recognition Button */}
            <Button
              variant="outline"
              size="sm"
              onClick={isListening ? stopListening : startListening}
              className={`border-teal-200 p-2 md:p-3 ${
                isListening 
                  ? 'bg-red-50 border-red-200 hover:bg-red-100' 
                  : 'hover:bg-teal-50'
              }`}
              title={isListening ? 'Stop Voice Recognition' : 'Start Voice Recognition'}
            >
              {isListening ? (
                <MicOff className="h-4 w-4 md:h-5 md:w-5 text-red-600" />
              ) : (
                <Mic className="h-4 w-4 md:h-5 md:w-5 text-teal-600" />
              )}
            </Button>
            
            <Button 
              onClick={sendMessage} 
              disabled={isLoading || !inputMessage.trim()}
              className="bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-600 hover:to-emerald-600 text-white p-2 md:p-3"
            >
              <Send className="h-4 w-4 md:h-5 md:w-5" />
            </Button>
          </div>
          
          {/* Voice Recognition Status */}
          {isListening && (
            <div className="flex items-center justify-center mt-2 p-2 bg-red-50 rounded-lg border border-red-200">
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                <span className="text-sm text-red-700 font-medium">
                  Listening in {language}... Speak now
                </span>
                <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Enhanced Quiz Component - Mobile-First
const HealthQuiz = () => {
  const [questions, setQuestions] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [score, setScore] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [sessionId] = useState(() => `quiz_${Date.now()}_${Math.random()}`);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  useEffect(() => {
    loadQuestions();
  }, []);

  const loadQuestions = async () => {
    try {
      const response = await axios.get(`${API}/quiz/questions`);
      setQuestions(response.data.questions);
    } catch (error) {
      console.error('Error loading questions:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAnswer = (questionIndex, answerIndex) => {
    setAnswers(prev => ({
      ...prev,
      [questionIndex]: answerIndex
    }));
  };

  const calculateScore = () => {
    let correctAnswers = 0;
    questions.forEach((question, index) => {
      if (answers[index] === question.correct_answer) {
        correctAnswers++;
      }
    });
    return correctAnswers;
  };

  const submitQuiz = async () => {
    const finalScore = calculateScore();
    setScore(finalScore);

    try {
      await axios.post(`${API}/quiz/submit`, {
        session_id: sessionId,
        score: finalScore,
        total_questions: questions.length
      });
    } catch (error) {
      console.error('Error submitting quiz:', error);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-teal-50 to-emerald-50 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 md:h-16 md:w-16 border-b-2 border-teal-500 mx-auto mb-4"></div>
          <p className="text-gray-600 text-lg md:text-xl">Loading quiz questions...</p>
        </div>
      </div>
    );
  }

  if (score !== null) {
    const percentage = (score / questions.length) * 100;
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-teal-50 to-emerald-50 flex items-center justify-center p-4">
        <MobileNav isOpen={mobileNavOpen} setIsOpen={setMobileNavOpen} />
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="bg-teal-100 w-20 h-20 md:w-24 md:h-24 rounded-full flex items-center justify-center mx-auto mb-4">
              <Award className="h-10 w-10 md:h-12 md:w-12 text-teal-600" />
            </div>
            <CardTitle className="text-2xl md:text-3xl">Quiz Completed!</CardTitle>
          </CardHeader>
          <CardContent className="text-center space-y-6">
            <div className="text-4xl md:text-5xl font-bold text-teal-600">
              {score}/{questions.length}
            </div>
            <Progress value={percentage} className="w-full h-3" />
            <p className="text-gray-600 text-lg">
              You scored {percentage.toFixed(1)}% on the health quiz!
            </p>
            <div className="space-y-3">
              <Button 
                onClick={() => window.location.reload()} 
                className="w-full bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-600 hover:to-emerald-600 text-white py-3"
              >
                Take Quiz Again
              </Button>
              <Link to="/">
                <Button variant="outline" className="w-full py-3">
                  Back to Home
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const currentQ = questions[currentQuestion];
  const progress = ((currentQuestion + 1) / questions.length) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-teal-50 to-emerald-50">
      <MobileNav isOpen={mobileNavOpen} setIsOpen={setMobileNavOpen} />
      
      {/* Mobile Header */}
      <div className="bg-white shadow-lg border-b-4 border-teal-500 p-4">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center space-x-2">
            <div className="bg-gradient-to-r from-teal-500 to-emerald-500 p-2 rounded-full">
              <Brain className="h-5 w-5 text-white" />
            </div>
            <span className="text-lg font-bold text-teal-600">Health Quiz</span>
          </Link>
          <Button 
            variant="ghost" 
            onClick={() => setMobileNavOpen(true)}
            className="md:hidden p-2"
          >
            <Menu className="h-6 w-6 text-teal-600" />
          </Button>
        </div>
      </div>
      
      <div className="max-w-4xl mx-auto p-4">
        {/* Header */}
        <div className="text-center mb-6 md:mb-8">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-800 mb-2">Health Knowledge Quiz</h1>
          <p className="text-gray-600 text-sm md:text-base">Test your health awareness with 25 questions</p>
          <div className="mt-4">
            <Progress value={progress} className="w-full max-w-md mx-auto h-3" />
            <p className="text-sm md:text-base text-gray-500 mt-2">
              Question {currentQuestion + 1} of {questions.length}
            </p>
          </div>
        </div>

        {/* Question - Mobile-First */}
        <Card className="mb-6 md:mb-8">
          <CardHeader>
            <CardTitle className="text-lg md:text-xl leading-relaxed">{currentQ?.question}</CardTitle>
            <Badge variant="outline" className="w-fit">
              {currentQ?.category}
            </Badge>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {currentQ?.options.map((option, index) => (
                <button
                  key={index}
                  onClick={() => handleAnswer(currentQuestion, index)}
                  className={`w-full p-4 text-left rounded-lg border-2 transition-all duration-200 ${
                    answers[currentQuestion] === index
                      ? 'border-teal-500 bg-teal-50'
                      : 'border-gray-200 hover:border-teal-300'
                  }`}
                >
                  <div className="flex items-start space-x-3">
                    <div className={`w-5 h-5 rounded-full border-2 mt-0.5 flex-shrink-0 ${
                      answers[currentQuestion] === index
                        ? 'border-teal-500 bg-teal-500'
                        : 'border-gray-300'
                    }`}>
                      {answers[currentQuestion] === index && (
                        <CheckCircle className="w-5 h-5 text-white" />
                      )}
                    </div>
                    <span className="text-gray-700 text-sm md:text-base leading-relaxed">{option}</span>
                  </div>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Navigation - Mobile-First */}
        <div className="flex justify-between items-center gap-4">
          <Button
            variant="outline"
            onClick={() => setCurrentQuestion(prev => Math.max(0, prev - 1))}
            disabled={currentQuestion === 0}
            className="flex-1 md:flex-none py-3"
          >
            Previous
          </Button>

          {currentQuestion === questions.length - 1 ? (
            <Button
              onClick={submitQuiz}
              className="flex-1 md:flex-none bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-600 hover:to-emerald-600 py-3"
              disabled={Object.keys(answers).length !== questions.length}
            >
              Submit Quiz
            </Button>
          ) : (
            <Button
              onClick={() => setCurrentQuestion(prev => prev + 1)}
              className="flex-1 md:flex-none bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-600 hover:to-emerald-600 py-3"
              disabled={answers[currentQuestion] === undefined}
            >
              Next
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

// Enhanced Analytics Component - Mobile-First
const Analytics = () => {
  const [analytics, setAnalytics] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    try {
      const response = await axios.get(`${API}/analytics`);
      setAnalytics(response.data);
    } catch (error) {
      console.error('Error loading analytics:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-teal-50 to-emerald-50 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 md:h-16 md:w-16 border-b-2 border-teal-500 mx-auto mb-4"></div>
          <p className="text-gray-600 text-lg md:text-xl">Loading analytics...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-teal-50 to-emerald-50">
      <MobileNav isOpen={mobileNavOpen} setIsOpen={setMobileNavOpen} />
      
      {/* Mobile Header */}
      <div className="bg-white shadow-lg border-b-4 border-teal-500 p-4">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center space-x-2">
            <div className="bg-gradient-to-r from-teal-500 to-emerald-500 p-2 rounded-full">
              <BarChart3 className="h-5 w-5 text-white" />
            </div>
            <span className="text-lg font-bold text-teal-600">Analytics</span>
          </Link>
          <Button 
            variant="ghost" 
            onClick={() => setMobileNavOpen(true)}
            className="md:hidden p-2"
          >
            <Menu className="h-6 w-6 text-teal-600" />
          </Button>
        </div>
      </div>
      
      <div className="max-w-7xl mx-auto p-4">
        {/* Header */}
        <div className="mb-6 md:mb-8">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-800 mb-2">Health Analytics Dashboard</h1>
          <p className="text-gray-600 text-sm md:text-base">Insights and trends from your health assistant</p>
        </div>

        {/* Stats Cards - Mobile-First Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-6 md:mb-8">
          <Card className="card-hover">
            <CardContent className="p-4 md:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs md:text-sm text-gray-600">Total Chats</p>
                  <p className="text-xl md:text-2xl font-bold text-teal-600">{analytics?.total_chats || 0}</p>
                </div>
                <MessageCircle className="h-6 w-6 md:h-8 md:w-8 text-teal-500" />
              </div>
            </CardContent>
          </Card>

          <Card className="card-hover">
            <CardContent className="p-4 md:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs md:text-sm text-gray-600">Avg Score</p>
                  <p className="text-xl md:text-2xl font-bold text-emerald-600">{analytics?.average_quiz_score || 0}%</p>
                </div>
                <Award className="h-6 w-6 md:h-8 md:w-8 text-emerald-500" />
              </div>
            </CardContent>
          </Card>

          <Card className="card-hover">
            <CardContent className="p-4 md:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs md:text-sm text-gray-600">Active Users</p>
                  <p className="text-xl md:text-2xl font-bold text-blue-600">1,247</p>
                </div>
                <Users className="h-6 w-6 md:h-8 md:w-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>

          <Card className="card-hover">
            <CardContent className="p-4 md:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs md:text-sm text-gray-600">Health Tips</p>
                  <p className="text-xl md:text-2xl font-bold text-purple-600">150+</p>
                </div>
                <TrendingUp className="h-6 w-6 md:h-8 md:w-8 text-purple-500" />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid lg:grid-cols-2 gap-6 md:gap-8">
          {/* Most Asked Questions - Mobile Optimized */}
          <Card className="card-hover">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2 text-lg md:text-xl">
                <BarChart3 className="h-5 w-5" />
                <span>Most Asked Questions</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {analytics?.most_asked_questions?.map((item, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <p className="text-sm md:text-base text-gray-600 truncate flex-1 mr-4">
                      {item.question}
                    </p>
                    <Badge variant="outline" className="text-xs">{item.count}</Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Popular Categories - Mobile Optimized */}
          <Card className="card-hover">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2 text-lg md:text-xl">
                <Activity className="h-5 w-5" />
                <span>Popular Health Categories</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {analytics?.popular_categories?.map((item, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <p className="text-sm md:text-base text-gray-600">{item.category}</p>
                    <div className="flex items-center space-x-2">
                      <Progress value={(item.count / 100) * 100} className="w-16 md:w-20 h-2" />
                      <Badge variant="outline" className="text-xs">{item.count}</Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Daily Health Suggestions - Mobile-First */}
        <Card className="mt-6 md:mt-8 card-hover">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2 text-lg md:text-xl">
              <Heart className="h-5 w-5" />
              <span>Daily Health Suggestions</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2">
              {analytics?.daily_suggestions?.map((suggestion, index) => (
                <div key={index} className="flex items-start space-x-3 p-3 md:p-4 bg-teal-50 rounded-lg">
                  <CheckCircle className="h-5 w-5 text-teal-500 mt-0.5 flex-shrink-0" />
                  <p className="text-sm md:text-base text-gray-700">{suggestion}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

// Main App Component
function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/chat" element={<ChatAssistant />} />
          <Route path="/quiz" element={<HealthQuiz />} />
          <Route path="/analytics" element={<Analytics />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;