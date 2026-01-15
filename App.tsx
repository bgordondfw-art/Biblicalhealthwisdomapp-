
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Message, Role } from './types';
import { getHealthWisdom } from './services/geminiService';
import Header from './components/Header';
import ChatMessage from './components/ChatMessage';
import ChatInput from './components/ChatInput';
import CategoryButtons from './components/CategoryButtons';
import LoadingSpinner from './components/LoadingSpinner';
import { CATEGORIES, GREETING_MESSAGE } from './constants';
import { CashAppIcon } from './components/Icons';

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    { role: Role.ASSISTANT, content: GREETING_MESSAGE },
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSendMessage = useCallback(async (content: string) => {
    if (!content.trim() || isLoading) return;

    const userMessage: Message = { role: Role.USER, content };
    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);
    setError(null);

    try {
      const assistantResponse = await getHealthWisdom(content, messages);
      if (assistantResponse.startsWith('Failed to get a response')) {
        setError(assistantResponse);
      }
      setMessages(prev => [...prev, { role: Role.ASSISTANT, content: assistantResponse }]);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
      setError(errorMessage);
      setMessages(prev => [...prev, { role: Role.ASSISTANT, content: `I'm sorry, an error occurred: ${errorMessage}` }]);
    } finally {
      setIsLoading(false);
    }
  }, [isLoading, messages]);

  return (
    <div className="flex flex-col h-screen bg-stone-100 font-sans">
      <Header />
      <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
        <div className="max-w-4xl mx-auto space-y-6">
          {messages.map((msg, index) => (
            <ChatMessage key={index} message={msg} />
          ))}
          {isLoading && <LoadingSpinner />}
          <div ref={chatEndRef} />
        </div>
      </main>
      <footer className="bg-stone-100 sticky bottom-0 left-0 right-0 p-4 border-t border-stone-200">
        <div className="max-w-4xl mx-auto">
          {messages.length <= 1 && !isLoading && (
            <CategoryButtons categories={CATEGORIES} onCategoryClick={handleSendMessage} />
          )}
          <ChatInput onSendMessage={handleSendMessage} isLoading={isLoading} />
          {error && <p className="text-red-500 text-center text-sm mt-2">{error}</p>}
          <div className="text-center mt-3">
            <a
                href="https://cash.app/$trillbilldfw"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-full shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-colors"
            >
                <CashAppIcon className="w-5 h-5 mr-2" />
                Support via Cash App
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
