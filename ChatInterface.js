import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import axios from 'axios';
import './ChatInterface.css';

const ChatInterface = () => {
  const dispatch = useDispatch();
  const chat = useSelector((state) => state.chat);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return;

    // Add user message to chat
    dispatch({
      type: 'ADD_MESSAGE',
      payload: {
        type: 'user',
        text: inputValue,
        timestamp: new Date(),
      },
    });

    setIsLoading(true);

    try {
      const response = await axios.post('http://localhost:8000/api/chat', {
        message: inputValue,
      });

      dispatch({
        type: 'ADD_MESSAGE',
        payload: {
          type: 'assistant',
          text: response.data.response,
          timestamp: new Date(),
        },
      });
    } catch (error) {
      dispatch({
        type: 'ADD_MESSAGE',
        payload: {
          type: 'error',
          text: 'Error processing your message. Please try again.',
          timestamp: new Date(),
        },
      });
    } finally {
      setInputValue('');
      setIsLoading(false);
    }
  };

  return (
    <div className="chat-interface">
      <div className="chat-messages">
        {chat.messages.length === 0 ? (
          <div className="chat-empty">
            <p>Start a conversation to log your HCP interaction.</p>
            <p className="hint">Try: "I met with Dr. Smith and discussed product efficacy"</p>
          </div>
        ) : (
          chat.messages.map((msg, idx) => (
            <div key={idx} className={`message ${msg.type}`}>
              <div className="message-content">{msg.text}</div>
              <span className="message-time">
                {new Date(msg.timestamp).toLocaleTimeString()}
              </span>
            </div>
          ))
        )}
        {isLoading && (
          <div className="message assistant loading">
            <div className="typing-indicator">
              <span></span><span></span><span></span>
            </div>
          </div>
        )}
      </div>

      <div className="chat-input-area">
        <textarea
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyPress={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleSendMessage();
            }
          }}
          placeholder="Describe your interaction with the HCP..."
          rows="3"
          disabled={isLoading}
        />
        <button
          onClick={handleSendMessage}
          disabled={!inputValue.trim() || isLoading}
          className="send-btn"
        >
          {isLoading ? '⏳' : '📤'} {isLoading ? 'Processing...' : 'Send'}
        </button>
      </div>
    </div>
  );
};

export default ChatInterface;
