import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import ReactMarkdown from 'react-markdown';
import { Send, User, AlertCircle, Loader2, Copy, ThumbsUp, ThumbsDown, RotateCcw, Volume2, Mic } from 'lucide-react';
import './App.css';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'https://backend-rag-atlantico.onrender.com';

function App() {
  const [messages, setMessages] = useState([
    {
      id: 1,
      type: 'bot',
      content: '¡Hola! Soy tu asistente RAG Sobre Geología del Atlántico. ¿En qué puedo ayudarte?',
      timestamp: new Date(),
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [systemStatus, setSystemStatus] = useState(null);
  const [messageReactions, setMessageReactions] = useState({});
  const [isListening, setIsListening] = useState(false);
  const [recognition, setRecognition] = useState(null);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    checkSystemHealth();
  }, []);

  const checkSystemHealth = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/health`);
      setSystemStatus(response.data);
    } catch (error) {
      console.error('Error checking system health:', error);
      setSystemStatus({ status: 'error', error: 'No se puede conectar al servidor' });
    }
  };

  const checkDebugInfo = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/debug`);
      console.log('Debug info:', response.data);
      alert(`Debug Info:\n${JSON.stringify(response.data, null, 2)}`);
    } catch (error) {
      console.error('Error getting debug info:', error);
      alert(`Error getting debug info: ${error.message}`);
    }
  };

  const sendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return;

    const userMessage = {
      id: Date.now(),
      type: 'user',
      content: inputMessage,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsLoading(true);

    try {
      const response = await axios.post(`${API_BASE_URL}/chat`, {
        question: inputMessage,
        k: 6,
        min_similarity: 0.10
      });

      const botMessage = {
        id: Date.now() + 1,
        type: 'bot',
        content: response.data.answer,
        sources: response.data.sources,
        contexts: response.data.contexts,
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, botMessage]);
    } catch (error) {
      console.error('Error sending message:', error);
      
      let errorContent = 'Lo siento, ocurrió un error al procesar tu consulta. Por favor, intenta de nuevo.';
      
      if (error.response) {
        // Error response from server
        const status = error.response.status;
        const detail = error.response.data?.detail || 'Error desconocido';
        errorContent = `Error ${status}: ${detail}`;
        console.error('Server error details:', error.response.data);
      } else if (error.request) {
        // Network error
        errorContent = 'Error de conexión. Verifica tu conexión a internet y que el servidor esté funcionando.';
        console.error('Network error:', error.request);
      } else {
        // Other error
        errorContent = `Error inesperado: ${error.message}`;
        console.error('Unexpected error:', error.message);
      }
      
      const errorMessage = {
        id: Date.now() + 1,
        type: 'bot',
        content: errorContent,
        error: true,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const formatTimestamp = (timestamp) => {
    return timestamp.toLocaleTimeString('es-ES', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  // Función para copiar texto al portapapeles
  const copyToClipboard = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      // Aquí podrías agregar una notificación de éxito
    } catch (err) {
      console.error('Error al copiar al portapapeles:', err);
    }
  };

  // Función para manejar like/dislike
  const handleReaction = (messageId, reactionType) => {
    setMessageReactions(prev => ({
      ...prev,
      [messageId]: {
        ...prev[messageId],
        [reactionType]: !prev[messageId]?.[reactionType],
        // Si se hace like, quitar dislike y viceversa
        [reactionType === 'like' ? 'dislike' : 'like']: false
      }
    }));
  };

  // Función para repetir la pregunta
  const repeatQuestion = (messageId) => {
    // Buscar el mensaje del usuario anterior al bot
    const messageIndex = messages.findIndex(msg => msg.id === messageId);
    if (messageIndex > 0) {
      const previousUserMessage = messages[messageIndex - 1];
      if (previousUserMessage.type === 'user') {
        setInputMessage(previousUserMessage.content);
        inputRef.current?.focus();
      }
    }
  };

  // Función para reproducir por voz
  const speakText = (text) => {
    if ('speechSynthesis' in window) {
      // Detener cualquier síntesis en curso
      window.speechSynthesis.cancel();
      
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'es-ES';
      utterance.rate = 0.9;
      utterance.pitch = 1;
      
      window.speechSynthesis.speak(utterance);
    } else {
      console.error('La síntesis de voz no está soportada en este navegador');
    }
  };

  // Inicializar reconocimiento de voz
  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognitionInstance = new SpeechRecognition();
      
      recognitionInstance.continuous = false;
      recognitionInstance.interimResults = false;
      recognitionInstance.lang = 'es-ES';
      
      recognitionInstance.onstart = () => {
        setIsListening(true);
      };
      
      recognitionInstance.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setInputMessage(transcript);
        setIsListening(false);
      };
      
      recognitionInstance.onerror = (event) => {
        console.error('Error en reconocimiento de voz:', event.error);
        setIsListening(false);
      };
      
      recognitionInstance.onend = () => {
        setIsListening(false);
      };
      
      setRecognition(recognitionInstance);
    }
  }, []);

  // Función para iniciar/detener reconocimiento de voz
  const toggleVoiceRecognition = () => {
    if (!recognition) {
      alert('El reconocimiento de voz no está soportado en este navegador');
      return;
    }

    if (isListening) {
      recognition.stop();
    } else {
      recognition.start();
    }
  };

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-content">
          <div className="header-title">
            <img src="https://i.ibb.co/0pt2SsK1/Logo-Geo-AI-Negro.png" alt="Lito AI Logo" className="header-logo" />
            <h1>Lito AI - Atlántico</h1>
          </div>
          <div className="system-status">
            {systemStatus && (
              <div className={`status-indicator ${systemStatus.status === 'healthy' ? 'healthy' : 'error'}`}>
                <div className="status-dot"></div>
                <span>
                  {systemStatus.status === 'healthy' 
                    ? 'Sistema activo'
                    : 'Sistema desconectado'
                  }
                </span>
              </div>
            )}
            <button 
              className="debug-btn" 
              onClick={checkDebugInfo}
              title="Información de debug"
              style={{
                marginLeft: '10px',
                padding: '5px 10px',
                fontSize: '12px',
                backgroundColor: '#007bff',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer'
              }}
            >
              Debug
            </button>
          </div>
        </div>
      </header>

      <main className="chat-container">
        <div className="messages-container">
          {messages.map((message) => (
            <div key={message.id} className={`message ${message.type}`}>
              <div className="message-avatar">
                {message.type === 'user' ? <User size={20} /> : <img src="https://i.ibb.co/0pt2SsK1/Logo-Geo-AI-Negro.png" alt="Lito AI" style={{width: '28px', height: '28px'}} />}
              </div>
              <div className="message-content">
                <div className="message-bubble">
                  {message.error ? (
                    <div className="error-message">
                      <AlertCircle size={16} />
                      <span>{message.content}</span>
                    </div>
                  ) : (
                    <ReactMarkdown>{message.content}</ReactMarkdown>
                  )}
                  {message.type === 'bot' && !message.error && message.id !== 1 && (
                    <div className="message-actions">
                      <button 
                        className="action-btn" 
                        onClick={() => copyToClipboard(message.content)}
                        title="Copiar respuesta"
                      >
                        <Copy size={14} />
                      </button>
                      <button 
                        className={`action-btn ${messageReactions[message.id]?.like ? 'active' : ''}`}
                        onClick={() => handleReaction(message.id, 'like')}
                        title="Me gusta"
                      >
                        <ThumbsUp size={14} />
                      </button>
                      <button 
                        className={`action-btn ${messageReactions[message.id]?.dislike ? 'active' : ''}`}
                        onClick={() => handleReaction(message.id, 'dislike')}
                        title="No me gusta"
                      >
                        <ThumbsDown size={14} />
                      </button>
                      <button 
                        className="action-btn" 
                        onClick={() => repeatQuestion(message.id)}
                        title="Repetir pregunta"
                      >
                        <RotateCcw size={14} />
                      </button>
                      <button 
                        className="action-btn" 
                        onClick={() => speakText(message.content)}
                        title="Reproducir por voz"
                      >
                        <Volume2 size={14} />
                      </button>
                    </div>
                  )}
                </div>

                <div className="message-timestamp">
                  {formatTimestamp(message.timestamp)}
                </div>
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="message bot">
              <div className="message-avatar">
                <img src="https://i.ibb.co/0pt2SsK1/Logo-Geo-AI-Negro.png" alt="Lito AI" style={{width: '28px', height: '28px'}} />
              </div>
              <div className="message-content">
                <div className="message-bubble loading">
                  <Loader2 className="loading-spinner" size={16} />
                  <span>Procesando tu consulta...</span>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="input-container">
          <div className="input-wrapper">
            <textarea
              ref={inputRef}
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Escribe tu pregunta sobre los documentos del Atlántico..."
              className="message-input"
              rows="1"
              disabled={isLoading}
            />
            <button
              onClick={toggleVoiceRecognition}
              disabled={isLoading}
              className={`voice-button ${isListening ? 'listening' : ''}`}
              title={isListening ? 'Detener grabación' : 'Hablar'}
            >
              <Mic size={20} />
            </button>
            <button
              onClick={sendMessage}
              disabled={!inputMessage.trim() || isLoading}
              className="send-button"
            >
              <Send size={20} />
            </button>
          </div>

        </div>
      </main>
    </div>
  );
}

export default App;