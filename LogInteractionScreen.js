import React, { useState } from 'react';
import StructuredForm from './StructuredForm';
import ChatInterface from './ChatInterface';
import './LogInteractionScreen.css';

const LogInteractionScreen = () => {
  const [mode, setMode] = useState('form'); // 'form' or 'chat'

  const handleModeSwitch = (newMode) => {
    setMode(newMode);
  };

  return (
    <div className="log-interaction-container">
      <div className="header">
        <h1>Log HCP Interaction</h1>
        <p className="subtitle">
          Log your interactions with Healthcare Professionals via form or chat
        </p>
      </div>

      <div className="mode-switcher">
        <button
          className={`mode-btn ${mode === 'form' ? 'active' : ''}`}
          onClick={() => handleModeSwitch('form')}
        >
          📋 Structured Form
        </button>
        <button
          className={`mode-btn ${mode === 'chat' ? 'active' : ''}`}
          onClick={() => handleModeSwitch('chat')}
        >
          💬 Chat Interface
        </button>
      </div>

      <div className="content-wrapper">
        {mode === 'form' ? <StructuredForm /> : <ChatInterface />}
        
        {mode === 'form' && (
          <div className="ai-assistant-panel">
            <div className="assistant-header">
              <span className="icon">🤖</span>
              <span className="title">AI Assistant</span>
            </div>
            <div className="assistant-content">
              <p>Log interaction details here via chat</p>
              <div className="chat-placeholder">
                Log interaction details here (e.g., "Met Dr. Smith, discussed Prodo-X efficacy, positive sentiment, shared brochure") or ask for help.
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default LogInteractionScreen;
