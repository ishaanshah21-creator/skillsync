import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { messageAPI, userAPI } from '../utils/api';
import { getAvatarUrl } from '../utils/constants';
import { Sidebar } from '../components/Sidebar';
import { Loader } from '../components/Loader';
import toast from 'react-hot-toast';
import { useSearchParams } from 'react-router-dom';
import styles from './Chat.module.css';

export const Chat = () => {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const [conversations, setConversations] = useState([]);
  const [connections, setConnections] = useState([]);
  const [selectedChat, setSelectedChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef(null);
  const userIdParam = searchParams.get('user');

  // Fetch conversations and connections on mount
  useEffect(() => {
    fetchConversationsAndConnections();
    
    // Listen for conversation updates from other pages
    const handleUpdate = () => {
      fetchConversationsAndConnections();
    };
    
    window.addEventListener('conversationsUpdated', handleUpdate);
    return () => window.removeEventListener('conversationsUpdated', handleUpdate);
  }, []);

  // Handle URL parameter to start new conversation
  useEffect(() => {
    if (userIdParam && conversations.length > 0) {
      const existingConv = conversations.find(conv => conv.user._id === userIdParam);
      if (existingConv) {
        setSelectedChat(existingConv);
      } else {
        // Start new conversation with the user
        initializeNewConversation(userIdParam);
      }
    }
  }, [userIdParam, conversations]);

  // Fetch messages when selected chat changes
  useEffect(() => {
    if (selectedChat) {
      fetchMessages(selectedChat.user._id);
    }
  }, [selectedChat]);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const fetchConversationsAndConnections = async () => {
    try {
      setLoading(true);
      
      // Fetch conversations
      const res = await messageAPI.getConversations();
      const convs = res.data.data || [];
      setConversations(convs);

      // Fetch user connections
      if (user?._id) {
        try {
          const userRes = await userAPI.getUserById(user._id);
          const userData = userRes.data.data;
          const conns = userData.connections || [];
          setConnections(conns);
        } catch (err) {
          console.error('Failed to fetch connections:', err);
          setConnections([]);
        }
      }

      if (!selectedChat && convs.length > 0) {
        setSelectedChat(convs[0]);
      }
    } catch (error) {
      console.error('Failed to fetch conversations:', error);
      setConversations([]);
      setConnections([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchMessages = async (userId) => {
    try {
      const res = await messageAPI.getMessages(userId);
      setMessages(res.data.data || []);
    } catch (error) {
      console.error('Failed to fetch messages:', error);
      toast.error('Failed to load messages');
      setMessages([]);
    }
  };

  const initializeNewConversation = async (userId) => {
    try {
      const userRes = await userAPI.getUserById(userId);
      const userData = userRes.data.data;
      const newChat = {
        user: {
          _id: userData._id,
          name: userData.name,
          profilePicture: userData.profilePicture,
          email: userData.email,
        },
        lastMessage: 'Start a conversation',
        lastMessageTime: new Date(),
      };
      setSelectedChat(newChat);
      setMessages([]);
    } catch (error) {
      console.error('Failed to initialize conversation:', error);
      toast.error('Failed to start conversation');
    }
  };

  const handleSend = async () => {
    if (!inputValue.trim() || !selectedChat) return;

    const messageContent = inputValue;
    setInputValue('');
    setSending(true);

    try {
      const res = await messageAPI.sendMessage({
        receiverId: selectedChat.user._id,
        content: messageContent,
      });
      
      // Add message to local state immediately
      setMessages([...messages, res.data.data]);
      
      // Update conversation list to show this conversation on top
      const updatedConversations = conversations.map(conv => {
        if (conv.user._id === selectedChat.user._id) {
          return {
            ...conv,
            lastMessage: messageContent,
            lastMessageTime: new Date(),
          };
        }
        return conv;
      });
      
      // If conversation doesn't exist, add it
      if (!updatedConversations.find(c => c.user._id === selectedChat.user._id)) {
        updatedConversations.push({
          user: selectedChat.user,
          lastMessage: messageContent,
          lastMessageTime: new Date(),
        });
      }
      
      setConversations(updatedConversations.sort((a, b) => 
        new Date(b.lastMessageTime) - new Date(a.lastMessageTime)
      ));
    } catch (error) {
      console.error('Failed to send message:', error);
      setInputValue(messageContent); // Restore input on error
      toast.error('Failed to send message');
    } finally {
      setSending(false);
    }
  };

  if (loading) return <Loader />;

  return (
    <div className={styles.chatPage}>
      <Sidebar active="chat" />

      <main className={styles.content}>
        <div className={styles.chatLayout}>
          {/* Sidebar */}
          <aside className={styles.sidebar}>
            <div className={styles.sidebarHeader}>
              <h2>💬 Messages</h2>
            </div>
            <div className={styles.chatList}>
              {conversations.length > 0 || connections.length > 0 ? (
                <>
                  {/* Existing Conversations */}
                  {conversations.length > 0 && (
                    <>
                      {conversations.map((conv) => (
                        <motion.div
                          key={conv.user._id}
                          className={`${styles.chatItem} ${selectedChat?.user._id === conv.user._id ? styles.active : ''}`}
                          onClick={() => setSelectedChat(conv)}
                          whileHover={{ x: 4 }}
                        >
                          <img 
                            src={getAvatarUrl(conv.user.profilePicture)} 
                            alt={conv.user.name}
                            className={styles.chatAvatar}
                          />
                          <div className={styles.chatInfo}>
                            <h4>{conv.user.name}</h4>
                            <p>{conv.lastMessage?.substring(0, 40)}...</p>
                          </div>
                        </motion.div>
                      ))}
                    </>
                  )}

                  {/* Accepted Connections (without messages) */}
                  {connections.length > 0 && connections.filter(conn => !conversations.find(c => c.user._id === conn._id)).length > 0 && (
                    <>
                      <div className={styles.connectionHeader}>
                        <small>✅ ACCEPTED CONNECTIONS</small>
                      </div>
                      {connections
                        .filter(conn => !conversations.find(c => c.user._id === conn._id))
                        .map((conn) => (
                          <motion.div
                            key={conn._id}
                            className={`${styles.chatItem} ${selectedChat?.user._id === conn._id ? styles.active : ''}`}
                            onClick={() => {
                              setSelectedChat({
                                user: {
                                  _id: conn._id,
                                  name: conn.name,
                                  profilePicture: conn.profilePicture,
                                  email: conn.email,
                                },
                                lastMessage: 'Start a conversation',
                                lastMessageTime: new Date(),
                              });
                            }}
                            whileHover={{ x: 4 }}
                          >
                            <img 
                              src={getAvatarUrl(conn.profilePicture)} 
                              alt={conn.name}
                              className={styles.chatAvatar}
                            />
                            <div className={styles.chatInfo}>
                              <h4>{conn.name}</h4>
                              <p className={styles.newConnection}>💬 Start conversation</p>
                            </div>
                          </motion.div>
                        ))}
                    </>
                  )}
                </>
              ) : (
                <div className={styles.emptyState}>
                  <p>No connections yet</p>
                  <small>Accept requests to start messaging</small>
                </div>
              )}
            </div>
          </aside>

          {/* Chat Area */}
          <div className={styles.chatArea}>
            {selectedChat ? (
              <>
                {/* Chat Header */}
                <div className={styles.chatHeader}>
                  <img 
                    src={getAvatarUrl(selectedChat.user.profilePicture)} 
                    alt={selectedChat.user.name}
                    className={styles.headerAvatar}
                  />
                  <div>
                    <h2>{selectedChat.user.name}</h2>
                    <p>Active now</p>
                  </div>
                </div>

                {/* Messages */}
                <div className={styles.messagesContainer}>
                  {messages.length > 0 ? (
                    messages.map((msg) => {
                      const isSent = msg.sender._id === user?._id;
                      return (
                        <motion.div
                          key={msg._id}
                          className={`${styles.message} ${isSent ? styles.sent : styles.received}`}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                        >
                          {!isSent && (
                            <img 
                              src={getAvatarUrl(msg.sender.profilePicture)}
                              alt={msg.sender.name}
                              className={styles.messageAvatar}
                            />
                          )}
                          <div className={styles.messageBubble}>
                            {msg.content}
                          </div>
                          {isSent && (
                            <img 
                              src={getAvatarUrl(msg.sender.profilePicture)}
                              alt={msg.sender.name}
                              className={styles.messageAvatar}
                            />
                          )}
                          <p className={styles.messageTime}>
                            {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </p>
                        </motion.div>
                      );
                    })
                  ) : (
                    <div className={styles.emptyMessages}>
                      <p>No messages yet. Start a conversation!</p>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>

                {/* Input Area */}
                <div className={styles.inputArea}>
                  <div className={styles.inputContainer}>
                    <input
                      type="text"
                      placeholder="Type your message here..."
                      value={inputValue}
                      onChange={(e) => setInputValue(e.target.value)}
                      onKeyPress={(e) => {
                        if (e.key === 'Enter' && !sending && inputValue.trim()) {
                          e.preventDefault();
                          handleSend();
                        }
                      }}
                      disabled={sending}
                      className={styles.messageInput}
                    />
                    <button 
                      onClick={handleSend} 
                      className={styles.sendBtn}
                      disabled={!inputValue.trim() || sending}
                      title="Send message"
                    >
                      {sending ? '⏳ Sending...' : '📤 Send'}
                    </button>
                  </div>
                  <small className={styles.hint}>Press Enter or click Send</small>
                </div>
              </>
            ) : (
              <div className={styles.noChatSelected}>
                <p>Select a conversation to start chatting</p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

