
import React from 'react';
import { Message, Role } from '../types';
import { UserIcon, AssistantIcon } from './Icons';

interface ChatMessageProps {
  message: Message;
}

const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  const isUser = message.role === Role.USER;

  const formatContent = (content: string) => {
    // Basic markdown for bolding (**text**) and lists (* item)
    return content
      .split('\n')
      .map((line, index) => {
        // Handle bold text
        line = line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
        // Handle lists
        if (line.trim().startsWith('* ')) {
          return `<li class="ml-4 list-disc">${line.trim().substring(2)}</li>`;
        }
        return `<p>${line}</p>`;
      })
      .join('')
      .replace(/<\/li><li/g, '</li><li'); // Fix list spacing
  };

  return (
    <div className={`flex items-start gap-4 ${isUser ? 'justify-end' : ''}`}>
      {!isUser && (
        <div className="flex-shrink-0 w-10 h-10 rounded-full bg-stone-700 flex items-center justify-center text-white">
          <AssistantIcon className="w-6 h-6" />
        </div>
      )}
      <div
        className={`max-w-xl rounded-2xl p-4 shadow-sm ${
          isUser
            ? 'bg-sky-800 text-white rounded-br-none'
            : 'bg-white text-stone-800 rounded-bl-none'
        }`}
      >
        <div className="prose prose-stone max-w-none" dangerouslySetInnerHTML={{ __html: formatContent(message.content) }} />
      </div>
      {isUser && (
        <div className="flex-shrink-0 w-10 h-10 rounded-full bg-sky-800 flex items-center justify-center text-white">
          <UserIcon className="w-6 h-6" />
        </div>
      )}
    </div>
  );
};

export default ChatMessage;
