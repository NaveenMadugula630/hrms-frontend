import React, { useState, useEffect } from 'react';
import { MessageCircle, X, Send, Lightbulb, User, AlertCircle } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { aiService } from '../../services/aiService';

interface ContextualAssistantProps {
  currentModule?: string;
  currentPage?: string;
  contextData?: Record<string, any>;
}

interface ChatMessage {
  id: string;
  type: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  suggestions?: string[];
}

const ContextualAssistant: React.FC<ContextualAssistantProps> = ({
  currentModule = 'dashboard',
  currentPage = 'main',
  contextData = {}
}) => {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [loading, setLoading] = useState(false);
  const [contextualHelp, setContextualHelp] = useState<{
    title: string;
    content: string;
    actions?: string[];
  } | null>(null);

  useEffect(() => {
    loadContextualHelp();
  }, [currentModule, currentPage, user?.role]);

  const loadContextualHelp = async () => {
    try {
      const help = await aiService.getContextualHelp(currentModule, currentPage, user?.role, contextData);
      setContextualHelp(help);
    } catch (error) {
      console.error('Failed to load contextual help:', error);
    }
  };

  const handleSendMessage = async () => {
    if (!inputValue.trim() || loading) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      type: 'user',
      content: inputValue.trim(),
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setLoading(true);

    try {
      const response = await generateAssistantResponse(userMessage.content);
      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        type: 'assistant',
        content: response.content,
        timestamp: new Date(),
        suggestions: response.suggestions
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      console.error('Failed to get assistant response:', error);
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        type: 'assistant',
        content: 'I apologize, but I encountered an error. Please try again or contact support.',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const generateAssistantResponse = async (query: string): Promise<{
    content: string;
    suggestions?: string[];
  }> => {
    const lowerQuery = query.toLowerCase();

    if (lowerQuery.includes('help') || lowerQuery.includes('how')) {
      if (currentModule === 'onboarding') {
        return {
          content: 'I can help you with employee onboarding. Here are the key steps: 1) Fill in employee details, 2) Set up immigration status if needed, 3) Assign equipment, 4) Complete compliance documents.',
          suggestions: ['Show onboarding checklist', 'Help with required fields', 'Immigration requirements']
        };
      } else if (currentModule === 'immigration') {
        return {
          content: 'For immigration records, make sure to: 1) Enter correct visa type, 2) Set expiration dates, 3) Upload required documents, 4) Monitor compliance status.',
          suggestions: ['Visa types explained', 'Document requirements', 'Expiration alerts']
        };
      } else if (currentModule === 'timesheets') {
        return {
          content: 'Timesheet submission requires: 1) Accurate hour tracking, 2) Project/client assignment, 3) Manager approval, 4) Monthly submission deadlines.',
          suggestions: ['Hour tracking tips', 'Approval process', 'Deadline reminders']
        };
      }
    }

    if (lowerQuery.includes('error') || lowerQuery.includes('problem')) {
      return {
        content: 'I can help troubleshoot common issues. What specific error are you encountering? Common problems include validation errors, missing required fields, or permission issues.',
        suggestions: ['Validation errors', 'Permission issues', 'Data entry problems']
      };
    }

    if (lowerQuery.includes('employee') || lowerQuery.includes('find')) {
      return {
        content: 'I can help you find employee information across modules. Use the smart search features or employee ID to link records automatically.',
        suggestions: ['Search by name', 'Search by email', 'Link employee records']
      };
    }

    return {
      content: `I understand you're asking about "${query}". I'm here to help with ${currentModule} tasks. Could you be more specific about what you need assistance with?`,
      suggestions: ['Get help with forms', 'Explain workflow', 'Troubleshoot issues']
    };
  };

  const handleSuggestionClick = (suggestion: string) => {
    setInputValue(suggestion);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <>
      <div className="fixed bottom-6 right-6 z-50">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="bg-blue-600 hover:bg-blue-700 text-white rounded-full p-4 shadow-lg transition-all duration-200 hover:scale-105"
        >
          <MessageCircle className="w-6 h-6" />
        </button>
      </div>

      {isOpen && (
        <div className="fixed bottom-24 right-6 w-96 h-96 bg-white rounded-xl shadow-2xl border border-gray-200 z-50 flex flex-col">
          <div className="flex items-center justify-between p-4 border-b border-gray-200">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                <Lightbulb className="w-4 h-4 text-blue-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">AI Assistant</h3>
                <p className="text-xs text-gray-500">{currentModule} module</p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-gray-400 hover:text-gray-600"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {contextualHelp && messages.length === 0 && (
            <div className="p-4 border-b border-gray-100">
              <div className="flex items-start space-x-2">
                <AlertCircle className="w-4 h-4 text-blue-500 mt-0.5" />
                <div>
                  <h4 className="text-sm font-medium text-gray-900">{contextualHelp.title}</h4>
                  <p className="text-xs text-gray-600 mt-1">{contextualHelp.content}</p>
                  {contextualHelp.actions && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {contextualHelp.actions.map((action, index) => (
                        <button
                          key={index}
                          onClick={() => setInputValue(action)}
                          className="text-xs bg-blue-50 text-blue-600 px-2 py-1 rounded hover:bg-blue-100"
                        >
                          {action}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {messages.length === 0 && (
              <div className="text-center text-gray-500 text-sm">
                <User className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                Ask me anything about {currentModule}!
              </div>
            )}
            
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-xs px-3 py-2 rounded-lg text-sm ${
                    message.type === 'user'
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-900'
                  }`}
                >
                  {message.content}
                  {message.suggestions && (
                    <div className="mt-2 space-y-1">
                      {message.suggestions.map((suggestion, index) => (
                        <button
                          key={index}
                          onClick={() => handleSuggestionClick(suggestion)}
                          className="block w-full text-left text-xs bg-white bg-opacity-20 px-2 py-1 rounded hover:bg-opacity-30"
                        >
                          {suggestion}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
            
            {loading && (
              <div className="flex justify-start">
                <div className="bg-gray-100 px-3 py-2 rounded-lg">
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="p-4 border-t border-gray-200">
            <div className="flex space-x-2">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Ask me anything..."
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                disabled={loading}
              />
              <button
                onClick={handleSendMessage}
                disabled={!inputValue.trim() || loading}
                className="px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ContextualAssistant;
