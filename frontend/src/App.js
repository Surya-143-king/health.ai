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
  Pause
} from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Language configurations
const LANGUAGES = {
  English: { code: 'en', name: 'English', flag: '🇺🇸' },
  Hindi: { code: 'hi', name: 'हिन्दी', flag: '🇮🇳' },
  Telugu: { code: 'te', name: 'తెలుగు', flag: '🇮🇳' },
  Tamil: { code: 'ta', name: 'தமிழ்', flag: '🇮🇳' },
  Odia: { code: 'or', name: 'ଓଡ଼ିଆ', flag: '🇮🇳' }
};

// Landing Page Component
const LandingPage = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-emerald-50">
      {/* Header */}
      <header className="bg-white shadow-lg border-b-4 border-teal-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="bg-teal-500 p-3 rounded-full">
                <Stethoscope className="h-8 w-8 text-white" />
              </div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-teal-600 to-emerald-600 bg-clip-text text-transparent">
                Health AI Assistant
              </h1>
            </div>
            <Button 
              onClick={() => navigate('/chat')}
              className="bg-teal-500 hover:bg-teal-600 text-white px-8 py-3 rounded-full text-lg font-semibold shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-300"
            >
              Get Started
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <h2 className="text-5xl font-bold text-gray-800 leading-tight">
                Your Personal
                <span className="bg-gradient-to-r from-teal-500 to-emerald-500 bg-clip-text text-transparent"> 
                  {' '}AI Health
                </span>
                <br />Companion
              </h2>
              <p className="text-xl text-gray-600 leading-relaxed">
                Get instant, multilingual healthcare guidance powered by advanced AI. 
                From symptom analysis to wellness tips, we're here to support your health journey 24/7.
              </p>
              <div className="flex flex-wrap gap-4">
                <div className="flex items-center space-x-2 bg-white p-3 rounded-lg shadow-md">
                  <Globe className="h-5 w-5 text-teal-500" />
                  <span className="text-gray-700">5 Languages</span>
                </div>
                <div className="flex items-center space-x-2 bg-white p-3 rounded-lg shadow-md">
                  <Brain className="h-5 w-5 text-emerald-500" />
                  <span className="text-gray-700">AI-Powered</span>
                </div>
                <div className="flex items-center space-x-2 bg-white p-3 rounded-lg shadow-md">
                  <Clock className="h-5 w-5 text-blue-500" />
                  <span className="text-gray-700">24/7 Available</span>
                </div>
              </div>
              <Button 
                onClick={() => navigate('/chat')}
                className="bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-600 hover:to-emerald-600 text-white px-10 py-4 rounded-full text-xl font-semibold shadow-2xl hover:shadow-3xl transform hover:scale-105 transition-all duration-300"
              >
                Start Consultation
                <MessageCircle className="ml-3 h-6 w-6" />
              </Button>
            </div>
            <div className="relative">
              <img 
                src="https://images.unsplash.com/photo-1576091160550-2173dba999ef?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2NzV8MHwxfHNlYXJjaHwxfHxoZWFsdGhjYXJlfGVufDB8fHx8MTc1NzkzODU2N3ww&ixlib=rb-4.1.0&q=85"
                alt="Healthcare Technology"
                className="rounded-2xl shadow-2xl w-full h-96 object-cover"
              />
              <div className="absolute -top-4 -right-4 bg-white p-4 rounded-full shadow-xl">
                <Heart className="h-8 w-8 text-red-500" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <h3 className="text-4xl font-bold text-center text-gray-800 mb-16">
            Comprehensive Health Support
          </h3>
          <div className="grid md:grid-cols-3 gap-8">
            <Card className="hover:shadow-xl transition-shadow duration-300 border-t-4 border-teal-500">
              <CardHeader className="text-center">
                <div className="bg-teal-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <MessageCircle className="h-8 w-8 text-teal-600" />
                </div>
                <CardTitle className="text-xl text-gray-800">AI Chat Assistant</CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <p className="text-gray-600">
                  Get instant responses to health questions with our ChatGPT-like interface 
                  supporting 5 different languages.
                </p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-xl transition-shadow duration-300 border-t-4 border-emerald-500">
              <CardHeader className="text-center">
                <div className="bg-emerald-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Brain className="h-8 w-8 text-emerald-600" />
                </div>
                <CardTitle className="text-xl text-gray-800">Health Quiz</CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <p className="text-gray-600">
                  Test your health knowledge with our interactive quiz featuring 
                  25 questions and realistic scoring.
                </p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-xl transition-shadow duration-300 border-t-4 border-blue-500">
              <CardHeader className="text-center">
                <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <BarChart3 className="h-8 w-8 text-blue-600" />
                </div>
                <CardTitle className="text-xl text-gray-800">Analytics Dashboard</CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <p className="text-gray-600">
                  Track your health journey with insights, quiz scores, 
                  and personalized daily wellness suggestions.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-teal-500 to-emerald-500">
        <div className="max-w-4xl mx-auto text-center px-4">
          <h3 className="text-4xl font-bold text-white mb-6">
            Ready to Take Control of Your Health?
          </h3>
          <p className="text-xl text-teal-100 mb-10">
            Join thousands of users who trust our AI-powered health assistant 
            for reliable healthcare guidance.
          </p>
          <Button 
            onClick={() => navigate('/chat')}
            className="bg-white text-teal-600 hover:bg-gray-100 px-12 py-4 rounded-full text-xl font-semibold shadow-2xl hover:shadow-3xl transform hover:scale-105 transition-all duration-300"
          >
            Start Your Health Journey
          </Button>
        </div>
      </section>
    </div>
  );
};

// Chat Component
const ChatAssistant = () => {
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [language, setLanguage] = useState('English');
  const [sessionId] = useState(() => `session_${Date.now()}_${Math.random()}`);
  const [isLoading, setIsLoading] = useState(false);
  const [isVoiceActive, setIsVoiceActive] = useState(false);
  const [currentlyPlaying, setCurrentlyPlaying] = useState(null);
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    // Load chat history
    loadChatHistory();
  }, []);

  const loadChatHistory = async () => {
    try {
      const response = await axios.get(`${API}/chat/history/${sessionId}`);
      if (response.data.history) {
        setMessages(response.data.history.map(msg => ({
          text: msg.message,
          response: msg.response,
          timestamp: new Date(msg.timestamp)
        })));
      }
    } catch (error) {
      console.error('Error loading chat history:', error);
    }
  };

  const sendMessage = async () => {
    if (!inputMessage.trim()) return;

    const userMessage = {
      text: inputMessage,
      isUser: true,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsLoading(true);

    try {
      const response = await axios.post(`${API}/chat`, {
        message: inputMessage,
        session_id: sessionId,
        language: language
      });

      const aiMessage = {
        text: response.data.response,
        isUser: false,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      console.error('Error sending message:', error);
      const errorMessage = {
        text: 'Sorry, there was an error processing your request. Please try again.',
        isUser: false,
        timestamp: new Date(),
        isError: true
      };
      setMessages(prev => [...prev, errorMessage]);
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
        text: "Image uploaded for analysis",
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

  const speakText = (text, messageId) => {
    if ('speechSynthesis' in window) {
      // Stop current speech if playing
      window.speechSynthesis.cancel();
      
      if (currentlyPlaying === messageId) {
        setCurrentlyPlaying(null);
        return;
      }

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = LANGUAGES[language]?.code || 'en-US';
      utterance.rate = 0.9;
      utterance.pitch = 1;

      utterance.onstart = () => setCurrentlyPlaying(messageId);
      utterance.onend = () => setCurrentlyPlaying(null);
      utterance.onerror = () => setCurrentlyPlaying(null);

      window.speechSynthesis.speak(utterance);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-emerald-50">
      {/* Header */}
      <div className="bg-white shadow-lg border-b-4 border-teal-500 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link to="/" className="flex items-center space-x-3">
              <div className="bg-teal-500 p-2 rounded-full">
                <Stethoscope className="h-6 w-6 text-white" />
              </div>
              <h1 className="text-2xl font-bold text-teal-600">Health AI Assistant</h1>
            </Link>
            
            <div className="flex items-center space-x-4">
              <select 
                value={language} 
                onChange={(e) => setLanguage(e.target.value)}
                className="bg-teal-50 border border-teal-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-teal-500"
              >
                {Object.entries(LANGUAGES).map(([key, lang]) => (
                  <option key={key} value={key}>
                    {lang.flag} {lang.name}
                  </option>
                ))}
              </select>
              
              <Button 
                onClick={() => window.open('https://www.mfine.co/online-doctor-consultation/', '_blank')}
                className="bg-emerald-500 hover:bg-emerald-600 text-white"
              >
                Book Appointment
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Chat Interface */}
      <div className="max-w-4xl mx-auto p-4 h-screen flex flex-col">
        {/* Messages */}
        <div className="flex-1 overflow-y-auto mb-4 bg-white rounded-lg shadow-lg p-4">
          {messages.length === 0 && (
            <div className="text-center py-12">
              <div className="bg-teal-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                <MessageCircle className="h-10 w-10 text-teal-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-700 mb-2">
                Welcome to Health AI Assistant
              </h3>
              <p className="text-gray-500">
                Ask me any health-related question and I'll provide helpful guidance.
              </p>
            </div>
          )}
          
          {messages.map((message, index) => (
            <div key={index} className={`mb-4 ${message.isUser ? 'flex justify-end' : 'flex justify-start'}`}>
              <div className={`max-w-xs lg:max-w-md px-4 py-3 rounded-2xl ${
                message.isUser 
                  ? 'bg-teal-500 text-white' 
                  : message.isError 
                    ? 'bg-red-100 text-red-800 border border-red-200'
                    : 'bg-gray-100 text-gray-800'
              }`}>
                <div className="flex items-start justify-between">
                  <p className="text-sm leading-relaxed flex-1">{message.text}</p>
                  {!message.isUser && !message.isError && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => speakText(message.text, index)}
                      className="ml-2 p-1 h-6 w-6"
                    >
                      {currentlyPlaying === index ? 
                        <Pause className="h-3 w-3" /> : 
                        <Play className="h-3 w-3" />
                      }
                    </Button>
                  )}
                </div>
                <div className="text-xs opacity-70 mt-1">
                  {message.timestamp.toLocaleTimeString()}
                </div>
              </div>
            </div>
          ))}
          
          {isLoading && (
            <div className="flex justify-start mb-4">
              <div className="bg-gray-100 px-4 py-3 rounded-2xl">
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

        {/* Input Area */}
        <div className="bg-white rounded-lg shadow-lg p-4">
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
              className="border-teal-200 hover:bg-teal-50"
            >
              <Upload className="h-4 w-4" />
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
              className="flex-1 border-teal-200 focus:ring-teal-500"
              disabled={isLoading}
            />
            
            <Button 
              onClick={sendMessage} 
              disabled={isLoading || !inputMessage.trim()}
              className="bg-teal-500 hover:bg-teal-600 text-white"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Quiz Component
const HealthQuiz = () => {
  const [questions, setQuestions] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [score, setScore] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [sessionId] = useState(() => `quiz_${Date.now()}_${Math.random()}`);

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
      <div className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-emerald-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading quiz questions...</p>
        </div>
      </div>
    );
  }

  if (score !== null) {
    const percentage = (score / questions.length) * 100;
    return (
      <div className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-emerald-50 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="bg-teal-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
              <Award className="h-10 w-10 text-teal-600" />
            </div>
            <CardTitle className="text-2xl">Quiz Completed!</CardTitle>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            <div className="text-4xl font-bold text-teal-600">
              {score}/{questions.length}
            </div>
            <Progress value={percentage} className="w-full" />
            <p className="text-gray-600">
              You scored {percentage.toFixed(1)}% on the health quiz!
            </p>
            <div className="space-y-2">
              <Button 
                onClick={() => window.location.reload()} 
                className="w-full bg-teal-500 hover:bg-teal-600"
              >
                Take Quiz Again
              </Button>
              <Link to="/">
                <Button variant="outline" className="w-full">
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
    <div className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-emerald-50">
      <div className="max-w-4xl mx-auto p-4">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Health Knowledge Quiz</h1>
          <p className="text-gray-600">Test your health awareness with 25 questions</p>
          <div className="mt-4">
            <Progress value={progress} className="w-full max-w-md mx-auto" />
            <p className="text-sm text-gray-500 mt-2">
              Question {currentQuestion + 1} of {questions.length}
            </p>
          </div>
        </div>

        {/* Question */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="text-xl">{currentQ?.question}</CardTitle>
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
                  <div className="flex items-center space-x-3">
                    <div className={`w-4 h-4 rounded-full border-2 ${
                      answers[currentQuestion] === index
                        ? 'border-teal-500 bg-teal-500'
                        : 'border-gray-300'
                    }`}>
                      {answers[currentQuestion] === index && (
                        <CheckCircle className="w-4 h-4 text-white" />
                      )}
                    </div>
                    <span className="text-gray-700">{option}</span>
                  </div>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Navigation */}
        <div className="flex justify-between items-center">
          <Button
            variant="outline"
            onClick={() => setCurrentQuestion(prev => Math.max(0, prev - 1))}
            disabled={currentQuestion === 0}
          >
            Previous
          </Button>

          {currentQuestion === questions.length - 1 ? (
            <Button
              onClick={submitQuiz}
              className="bg-teal-500 hover:bg-teal-600"
              disabled={Object.keys(answers).length !== questions.length}
            >
              Submit Quiz
            </Button>
          ) : (
            <Button
              onClick={() => setCurrentQuestion(prev => prev + 1)}
              className="bg-teal-500 hover:bg-teal-600"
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

// Analytics Component
const Analytics = () => {
  const [analytics, setAnalytics] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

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
      <div className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-emerald-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading analytics...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-emerald-50">
      <div className="max-w-7xl mx-auto p-4">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Health Analytics Dashboard</h1>
          <p className="text-gray-600">Insights and trends from your health assistant</p>
        </div>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Chats</p>
                  <p className="text-2xl font-bold text-teal-600">{analytics?.total_chats || 0}</p>
                </div>
                <MessageCircle className="h-8 w-8 text-teal-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Avg Quiz Score</p>
                  <p className="text-2xl font-bold text-emerald-600">{analytics?.average_quiz_score || 0}%</p>
                </div>
                <Award className="h-8 w-8 text-emerald-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Active Users</p>
                  <p className="text-2xl font-bold text-blue-600">1,247</p>
                </div>
                <Users className="h-8 w-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Health Tips</p>
                  <p className="text-2xl font-bold text-purple-600">150+</p>
                </div>
                <TrendingUp className="h-8 w-8 text-purple-500" />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Most Asked Questions */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <BarChart3 className="h-5 w-5" />
                <span>Most Asked Questions</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {analytics?.most_asked_questions?.map((item, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <p className="text-sm text-gray-600 truncate flex-1 mr-4">
                      {item.question}
                    </p>
                    <Badge variant="outline">{item.count}</Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Popular Categories */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Activity className="h-5 w-5" />
                <span>Popular Health Categories</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {analytics?.popular_categories?.map((item, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <p className="text-sm text-gray-600">{item.category}</p>
                    <div className="flex items-center space-x-2">
                      <Progress value={(item.count / 100) * 100} className="w-20 h-2" />
                      <Badge variant="outline">{item.count}</Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Daily Health Suggestions */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Heart className="h-5 w-5" />
              <span>Daily Health Suggestions</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-4">
              {analytics?.daily_suggestions?.map((suggestion, index) => (
                <div key={index} className="flex items-start space-x-3 p-4 bg-teal-50 rounded-lg">
                  <CheckCircle className="h-5 w-5 text-teal-500 mt-0.5 flex-shrink-0" />
                  <p className="text-sm text-gray-700">{suggestion}</p>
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