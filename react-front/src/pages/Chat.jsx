import React, { useState, useEffect, useContext, useRef, useCallback, useMemo } from 'react';
import { AppContext } from '../context/AppContext.jsx';
import { v4 as uuidv4 } from 'uuid';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';

dayjs.extend(relativeTime);

const chatStyles = `
  .chat-container {
    height: calc(100vh - 200px);
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }
  .chat-window {
    flex: 1;
    overflow-y: auto;
    padding: 20px;
    display: flex;
    flex-direction: column;
    gap: 16px;
  }
  .message {
    max-width: 80%;
    position: relative;
    padding: 12px 16px;
    border-radius: 16px;
    font-size: 0.95rem;
    line-height: 1.4;
    transition: all 0.3s ease;
  }
  .message-incoming {
    align-self: flex-start;
    background: rgba(255, 255, 255, 0.1);
    color: var(--text-color);
    border-bottom-left-radius: 4px;
    backdrop-filter: blur(10px);
    border: 1px solid rgba(255, 255, 255, 0.05);
  }
  .message-outgoing {
    align-self: flex-end;
    background: var(--primary-color);
    color: white;
    border-bottom-right-radius: 4px;
    box-shadow: 0 4px 15px rgba(var(--primary-rgb), 0.3);
  }
  .message-info {
    font-size: 0.75rem;
    margin-top: 4px;
    opacity: 0.7;
    display: block;
  }
  .message-incoming .message-info {
    text-align: left;
  }
  .message-outgoing .message-info {
    text-align: right;
  }
  .chat-footer {
    padding: 20px;
    background: rgba(255, 255, 255, 0.05);
    border-top: 1px solid rgba(255, 255, 255, 0.1);
  }
  .typing-indicator {
    padding: 10px;
    font-size: 0.85rem;
    color: var(--text-color);
    opacity: 0.7;
    font-style: italic;
  }
  .gladys-avatar {
    width: 30px;
    height: 30px;
    border-radius: 50%;
    margin-right: 10px;
    vertical-align: middle;
  }
`;


const getMessages = (lang) => {
  if (lang === 'fr') {
    return {
      title: 'Chat Gladys',
      whatCanYouAsk: 'Que puis-je demander ?',
      emptyStateMessage: 'Envoyez-moi un message !',
      messagePlaceholder: 'Tapez votre message...',
      sendingInProgress: 'Envoi...',
      typingInProgress: 'Gladys écrit...',
      gpt3Integration: 'Intégration ChatGPT',
      gpt3IntegrationExplanation: 'Gladys est désormais compatible avec ChatGPT, ce qui lui donne une intelligence démesurée ! Pour plus d\'informations,',
      gpt3ClickHere: 'cliquez-ici !',
      examples: {
        whatsTheWeatherLike: '"Quel temps fait-il ?"',
        whatsTheTemperatureKitchen: '"Quelle est la température dans la cuisine ?"',
        showCameraImage: '"Montre-moi l\'image de la caméra dans la cuisine"'
      }
    };
  }
  return {
    title: 'Gladys Chat',
    whatCanYouAsk: 'What can I ask?',
    emptyStateMessage: 'Send me a message!',
    messagePlaceholder: 'Type your message...',
    sendingInProgress: 'Sending...',
    typingInProgress: 'Gladys is typing...',
    gpt3Integration: 'ChatGPT integration',
    gpt3IntegrationExplanation: 'Gladys is now compatible with ChatGPT, which gives her an over-sized intelligence! For more information,',
    gpt3ClickHere: 'click-here!',
    examples: {
      whatsTheWeatherLike: '"What\'s the weather like?"',
      whatsTheTemperatureKitchen: '"What\'s the temperature in the kitchen?"',
      showCameraImage: '"Show me camera image in the kitchen"'
    }
  };
};

export default function Chat() {
  const { state } = useContext(AppContext);
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [loading, setLoading] = useState(true);
  const chatWindowRef = useRef(null);

  const t = useMemo(() => getMessages(state.user?.language || 'en'), [state.user?.language]);

  const scrollToBottom = () => {
    if (chatWindowRef.current) {
      chatWindowRef.current.scrollTo({
        top: chatWindowRef.current.scrollHeight,
        behavior: 'smooth'
      });
    }
  };

  const fetchMessages = useCallback(async () => {
    try {
      setLoading(true);
      const res = await state.httpClient.get('/api/v1/message');
      setMessages(res.sort((a, b) => new Date(a.created_at) - new Date(b.created_at)));
      setTimeout(scrollToBottom, 50);
    } catch (e) {
      console.error('Failed to fetch messages', e);
    } finally {
      setLoading(false);
    }
  }, [state.httpClient]);

  useEffect(() => {
    fetchMessages();

    const handleNewMessage = (payload) => {
      setIsTyping(true);
      setTimeout(() => {
        setMessages(prev => [...prev, payload]);
        setIsTyping(false);
        setTimeout(scrollToBottom, 50);
      }, 500);
    };

    const handleMessageSent = (payload) => {
      setMessages(prev => {
        if (prev.find(m => m.id === payload.id)) return prev;
        return [...prev, payload].sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
      });
      setTimeout(scrollToBottom, 50);
    };

    if (state.session?.dispatcher) {
      state.session.dispatcher.addListener('message.new', handleNewMessage);
      state.session.dispatcher.addListener('message.sent', handleMessageSent);
    }

    return () => {
      if (state.session?.dispatcher) {
        state.session.dispatcher.removeListener('message.new', handleNewMessage);
        state.session.dispatcher.removeListener('message.sent', handleMessageSent);
      }
    };
  }, [state.session, fetchMessages]);

  const handleSendMessage = async (e) => {
    if (e) e.preventDefault();
    if (!inputText.trim()) return;

    const messageText = inputText.trim();
    setInputText('');

    const tempId = uuidv4();
    const newMessage = {
      id: tempId,
      text: messageText,
      created_at: new Date().toISOString(),
      sender_id: state.user?.id
    };

    // Optimistic update
    setMessages(prev => [...prev, newMessage]);
    setTimeout(scrollToBottom, 50);

    try {
      await state.httpClient.post('/api/v1/message', {
        text: messageText,
        id: tempId
      });
    } catch (e) {
      console.error('Failed to send message', e);
    }
  };

  return (
    <>
      <style>{chatStyles}</style>
      <header className="page-header">
        <h1>{t.title}</h1>
      </header>
      <div className="page-body">
        <div className="row">
          <div className="col-lg-8">
            <div className="card glass-card chat-container">
              <div className="chat-window" ref={chatWindowRef}>
                {loading ? (
                  <div className="spinner-wrapper"><div className="spinner"></div></div>
                ) : messages.length === 0 ? (
                  <div className="text-center mt-6 py-6 opacity-80">
                    <img 
                      src="/assets/images/undraw_typing.svg" 
                      style={{ width: '150px', margin: '0 auto 20px', display: 'block' }} 
                      alt="Typing"
                    />
                    <p>{t.emptyStateMessage}</p>
                  </div>
                ) : (
                  messages.map(msg => (
                    <div 
                      key={msg.id || msg.created_at} 
                      className={`message ${msg.sender_id === null ? 'message-incoming' : 'message-outgoing'}`}
                    >
                      {msg.sender_id === null && (
                        <img src="/assets/icons/android-icon-192x192.png" className="gladys-avatar" alt="G" />
                      )}
                      {msg.text}
                      <span className="message-info">{dayjs(msg.created_at).fromNow()}</span>
                    </div>
                  ))
                )}
                {isTyping && (
                  <div className="typing-indicator">
                    <img src="/assets/icons/android-icon-192x192.png" className="gladys-avatar" alt="G" />
                    {t.typingInProgress}
                  </div>
                )}
              </div>
              <form className="chat-footer d-flex gap-3" onSubmit={handleSendMessage}>
                <input 
                  type="text" 
                  className="form-control" 
                  placeholder={t.messagePlaceholder} 
                  value={inputText}
                  onChange={e => setInputText(e.target.value)}
                />
                <button 
                  type="submit" 
                  className="btn btn-primary"
                  disabled={!inputText.trim()}
                >
                  <i className="fe fe-send" />
                </button>
              </form>
            </div>
          </div>
          
          <div className="col-lg-4">
            <div className="card glass-card mb-4">
              <div className="card-header">
                <h3 className="card-title">{t.whatCanYouAsk}</h3>
              </div>
              <div className="card-body">
                <ul className="list-unstyled mb-0 opacity-80">
                  <li className="mb-2">
                    <i className="fe fe-help-circle me-2" />
                    {t.examples.whatsTheWeatherLike}
                  </li>
                  <li className="mb-2">
                    <i className="fe fe-camera me-2" />
                    {t.examples.showCameraImage}
                  </li>
                  <li>
                    <i className="fe fe-thermometer me-2" />
                    {t.examples.whatsTheTemperatureKitchen}
                  </li>
                </ul>
              </div>
            </div>

            <div className="card glass-card">
              <div className="card-header">
                <h3 className="card-title">{t.gpt3Integration}</h3>
              </div>
              <div className="card-body opacity-80">
                <p className="mb-3">
                  {t.gpt3IntegrationExplanation}
                </p>
                <a 
                  href="/dashboard/integration/communication/openai" 
                  className="btn btn-outline-primary btn-sm w-100"
                >
                  {t.gpt3ClickHere}
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
