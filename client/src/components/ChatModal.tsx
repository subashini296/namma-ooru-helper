import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import api from '../services/api';
import { Message, Booking } from '../types';
import { X, Send, User as UserIcon, MessageSquare } from 'lucide-react';

interface ChatModalProps {
  booking: Booking | null;
  isOpen: boolean;
  onClose: () => void;
}

export const ChatModal: React.FC<ChatModalProps> = ({ booking, isOpen, onClose }) => {
  const { user } = useAuth();
  const { socket } = useSocket();

  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const recipientUser =
    user?.id === booking?.customerId ? booking?.provider : booking?.customer;

  useEffect(() => {
    if (!isOpen || !booking) return;

    // Fetch message history from backend API
    const fetchMessages = async () => {
      try {
        setLoading(true);
        const res = await api.get(`/messages/booking/${booking.id}`);
        setMessages(res.data);
      } catch (err) {
        console.error('Failed to load chat history:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchMessages();

    // Join Socket room for this booking
    if (socket) {
      socket.emit('join_booking_room', booking.id);

      socket.on('receive_message', (newMessage: Message) => {
        setMessages((prev) => [...prev, newMessage]);
      });
    }

    return () => {
      if (socket) {
        socket.off('receive_message');
      }
    };
  }, [isOpen, booking, socket]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  if (!isOpen || !booking || !user) return null;

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !recipientUser) return;

    const content = inputText.trim();
    setInputText('');

    try {
      const res = await api.post('/messages', {
        bookingId: booking.id,
        receiverId: recipientUser.id,
        content,
      });

      const createdMsg = res.data;

      // Broadcast via socket
      if (socket) {
        socket.emit('send_message', {
          bookingId: booking.id,
          senderId: user.id,
          content,
          message: createdMsg,
        });
      }
    } catch (err) {
      console.error('Failed to send chat message:', err);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
      <div className="relative flex h-[580px] w-full max-w-lg flex-col rounded-3xl bg-white shadow-2xl overflow-hidden border border-slate-100">
        
        {/* Chat Header */}
        <div className="flex items-center justify-between border-b border-slate-100 bg-slate-900 px-6 py-4 text-white">
          <div className="flex items-center gap-3">
            <img
              src={recipientUser?.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${recipientUser?.name}`}
              alt={recipientUser?.name}
              className="h-10 w-10 rounded-full bg-slate-800 object-cover ring-2 ring-teal-500"
            />
            <div>
              <h4 className="font-bold text-sm text-white">{recipientUser?.name}</h4>
              <p className="text-[11px] text-teal-400 font-medium">Re: {booking.serviceTitle}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Message Log */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50">
          {loading ? (
            <div className="flex h-full items-center justify-center text-xs text-slate-400">
              Loading chat messages...
            </div>
          ) : messages.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center p-6 text-slate-400">
              <MessageSquare className="h-10 w-10 mb-2 opacity-50" />
              <p className="text-sm font-medium text-slate-600">Start the conversation</p>
              <p className="text-xs">Ask questions regarding arrival time or doorstep location.</p>
            </div>
          ) : (
            messages.map((msg) => {
              const isMine = msg.senderId === user.id;

              return (
                <div
                  key={msg.id}
                  className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm shadow-sm ${
                      isMine
                        ? 'bg-teal-600 text-white rounded-br-none'
                        : 'bg-white text-slate-800 border border-slate-200/80 rounded-bl-none'
                    }`}
                  >
                    <p className="leading-relaxed">{msg.content}</p>
                    <span
                      className={`block text-[10px] mt-1 text-right ${
                        isMine ? 'text-teal-200' : 'text-slate-400'
                      }`}
                    >
                      {new Date(msg.createdAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                </div>
              );
            })
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Bar */}
        <form onSubmit={handleSendMessage} className="border-t border-slate-100 bg-white p-3 flex items-center gap-2">
          <input
            type="text"
            placeholder="Type a message..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            className="flex-1 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-800 focus:bg-white focus:border-teal-600 focus:outline-none"
          />
          <button
            type="submit"
            disabled={!inputText.trim()}
            className="flex h-10 w-10 items-center justify-center rounded-2xl bg-teal-600 text-white shadow-md hover:bg-teal-700 disabled:opacity-40 transition-all"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
