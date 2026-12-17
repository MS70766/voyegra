import { useState } from 'react';
import { MessageCircle, X, Send, Bot, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { aiApi } from '@/lib/apiClient';
const quickActions = [
    'Tell me about Taj Mahal',
    'Hotels in Udaipur',
    'Flights from Delhi to Mumbai',
    'Konark Sun Temple architecture',
    'Find guides in Jaipur'
];
const botResponses = {
    'hello': 'Hello! Welcome to Voyagera. I\'m here to help you plan your perfect journey. What can I assist you with today?',
    'hotels': 'I can help you find amazing accommodations worldwide! Which destination are you interested in?',
    'flights': 'Looking for flight deals? I can compare prices from multiple airlines. Where would you like to go?',
    'guide': 'Our local guides are experts in their regions. Would you prefer a human guide or an AI-powered guide experience?',
    'help': 'I\'m here to help with:\n• Finding accommodations\n• Booking flights\n• Local guide recommendations\n• AI travel suggestions\n• General travel advice\n\nWhat would you like to know?',
    'default': 'I understand you\'re looking for travel assistance. Could you be more specific about what you need help with? I can help with hotels, flights, guides, or recommendations!'
};
export function VoyageraChatbot() {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        {
            id: '1',
            type: 'bot',
            content: 'Hello! I\'m your Voyagera AI assistant. How can I help you plan your next adventure?',
            timestamp: new Date()
        }
    ]);
    const [inputValue, setInputValue] = useState('');
    const [isSending, setIsSending] = useState(false);
    const handleSendMessage = async (overrideText) => {
        const textToSend = (typeof overrideText === 'string' ? overrideText : inputValue).trim();
        if (!textToSend || isSending)
            return;
        const userMessage = {
            id: Date.now().toString(),
            type: 'user',
            content: textToSend,
            timestamp: new Date()
        };
        setMessages(prev => [...prev, userMessage]);
        setInputValue('');
        setIsSending(true);
        try {
            const res = await aiApi.post('/ask', { question: textToSend });
            const sourcesText = Array.isArray(res.sources) && res.sources.length > 0
                ? `\n\nSources: ${res.sources.slice(0, 2).map(s => s.monumentName).join(', ')}`
                : '';
            setMessages(prev => [...prev, {
                id: (Date.now() + 1).toString(),
                type: 'bot',
                content: ((res.answer || botResponses.default).replace(/\*\*/g, '')) + sourcesText,
                timestamp: new Date()
            }]);
        }
        catch (err) {
            setMessages(prev => [...prev, {
                id: (Date.now() + 1).toString(),
                type: 'bot',
                content: `AI Engine notice: ${err.message}`,
                timestamp: new Date()
            }]);
        }
        finally {
            setIsSending(false);
        }
    };
    const handleQuickAction = (action) => {
        handleSendMessage(action);
    };
    return (<>
      {/* Chat Button */}
      {!isOpen && (<Button onClick={() => setIsOpen(true)} className="fixed bottom-6 right-6 z-50 w-16 h-16 rounded-full bg-gradient-to-r from-sapphire to-emerald hover:from-sapphire-dark hover:to-emerald-dark shadow-lg cursor-pointer">
          <MessageCircle className="h-8 w-8 text-white"/>
        </Button>)}

      {/* Chat Window */}
      {isOpen && (<Card className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 w-[calc(100vw-2rem)] sm:w-96 h-[min(500px,calc(100dvh-5.5rem))] glass border border-sapphire/30 shadow-2xl">
          <CardHeader className="flex flex-row items-center justify-between p-4 border-b border-sapphire/20">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-sapphire to-emerald rounded-full flex items-center justify-center">
                <Bot className="h-6 w-6 text-white"/>
              </div>
              <div>
                <h3 className="font-haglos font-bold text-foreground">VOYAGERA AI</h3>
                <p className="text-xs text-muted-foreground">Travel Assistant</p>
              </div>
            </div>
            <Button variant="ghost" size="icon" onClick={() => setIsOpen(false)} className="hover:bg-sapphire/10 rounded-full cursor-pointer">
              <X className="h-5 w-5"/>
            </Button>
          </CardHeader>

          <CardContent className="p-0 flex flex-col h-[calc(500px-80px)]">
            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map((message) => (<div key={message.id} className={`flex gap-3 ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}>
                  {message.type === 'bot' && (<div className="w-8 h-8 bg-gradient-to-br from-sapphire to-emerald rounded-full flex items-center justify-center flex-shrink-0">
                      <Bot className="h-4 w-4 text-white"/>
                    </div>)}
                  <div className={`max-w-[80%] p-3 rounded-xl ${message.type === 'user'
                    ? 'bg-gradient-to-r from-sapphire to-emerald text-white'
                    : 'bg-muted text-foreground'}`}>
                    <p className="text-sm whitespace-pre-line">{message.content}</p>
                  </div>
                  {message.type === 'user' && (<div className="w-8 h-8 bg-gradient-to-br from-emerald-light to-sapphire-light rounded-full flex items-center justify-center flex-shrink-0">
                      <User className="h-4 w-4 text-obsidian"/>
                    </div>)}
                </div>))}
            </div>

            {/* Quick Actions */}
            {messages.length <= 1 && (<div className="p-4 border-t border-sapphire/20">
                <p className="text-xs text-muted-foreground mb-3">Quick actions:</p>
                <div className="flex flex-wrap gap-2">
                  {quickActions.map((action, index) => (<Button key={index} variant="outline" size="sm" onClick={() => handleQuickAction(action)} className="text-xs border-sapphire/30 hover:bg-sapphire/10 cursor-pointer">
                      {action}
                    </Button>))}
                </div>
              </div>)}

            {/* Input */}
            <div className="p-4 border-t border-sapphire/20">
              <div className="flex gap-2">
                <Input value={inputValue} onChange={(e) => setInputValue(e.target.value)} onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()} placeholder="Ask me anything about travel..." className="flex-1 border-sapphire/30 focus:border-sapphire"/>
                <Button onClick={handleSendMessage} disabled={!inputValue.trim()} className="bg-gradient-to-r from-sapphire to-emerald hover:from-sapphire-dark hover:to-emerald-dark cursor-pointer">
                  <Send className="h-4 w-4"/>
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>)}
    </>);
}
