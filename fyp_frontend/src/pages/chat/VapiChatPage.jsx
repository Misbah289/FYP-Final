import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
    FaMicrophone,
    FaMicrophoneSlash,
    FaPhoneSlash,
    FaRobot,
    FaSpinner,
    FaExclamationCircle,
    FaCheckCircle,
} from 'react-icons/fa';
import Vapi from '@vapi-ai/web';

const VapiChatPage = () => {
    const [vapi, setVapi] = useState(null);
    const [isCallActive, setIsCallActive] = useState(false);
    const [isMuted, setIsMuted] = useState(false);
    const [isConnecting, setIsConnecting] = useState(false);
    const [callStatus, setCallStatus] = useState('idle');
    const [error, setError] = useState(null);
    const [transcript, setTranscript] = useState([]);
    const [volume, setVolume] = useState(0);
    const [textInput, setTextInput] = useState('');
    const [isSending, setIsSending] = useState(false);
    const [chatMode, setChatMode] = useState('text'); // 'voice' or 'text'

    // Initialize Vapi
    useEffect(() => {
        const vapiInstance = new Vapi('b54011a1-8607-44fd-9d54-27d6abd1e0da');
        setVapi(vapiInstance);

        vapiInstance.on('call-start', () => {
            console.log('Call started');
            setCallStatus('active');
            setIsCallActive(true);
            setIsConnecting(false);
            setError(null);
        });

        vapiInstance.on('call-end', () => {
            console.log('Call ended');
            setCallStatus('ended');
            setIsCallActive(false);
            setIsConnecting(false);
            setIsMuted(false);
        });

        vapiInstance.on('message', (message) => {
            console.log('Message:', message);
            if (message.type === 'transcript') {
                setTranscript((prev) => [
                    ...prev,
                    {
                        role: message.role,
                        text: message.transcript,
                        timestamp: new Date().toISOString(),
                    },
                ]);
            }
        });

        vapiInstance.on('error', (error) => {
            console.error('Vapi error:', error);
            setError(error.message || 'An error occurred');
            setIsConnecting(false);
            setIsCallActive(false);
        });

        vapiInstance.on('volume-level', (level) => {
            setVolume(level);
        });

        return () => {
            if (vapiInstance) {
                vapiInstance.stop();
            }
        };
    }, []);

    const startCall = async () => {
        if (!vapi) return;

        try {
            setIsConnecting(true);
            setError(null);
            setCallStatus('connecting');
            setTranscript([]);
            setChatMode('voice'); // Switch to voice mode

            const assistantId = '0e2a0a5c-903e-4af5-8812-02213ad3c34f';
            await vapi.start(assistantId);
        } catch (err) {
            console.error('Failed to start call:', err);
            setError(err.message || 'Failed to start call');
            setIsConnecting(false);
            setCallStatus('idle');
        }
    };

    const endCall = () => {
        if (vapi) {
            vapi.stop();
            setCallStatus('idle');
            setChatMode('text'); // Switch back to text mode
        }
    };

    const toggleMute = () => {
        if (vapi) {
            vapi.setMuted(!isMuted);
            setIsMuted(!isMuted);
        }
    };

    const sendTextMessage = async (e) => {
        e.preventDefault();
        if (!textInput.trim() || isSending) return;

        const messageText = textInput.trim();
        setTextInput('');
        setIsSending(true);

        // Add user message to transcript
        const userMessage = {
            role: 'user',
            text: messageText,
            timestamp: new Date().toISOString(),
        };
        setTranscript((prev) => [...prev, userMessage]);

        try {
            if (!vapi || !isCallActive) {
                // Start call for text-only mode
                const assistantId = '0e2a0a5c-903e-4af5-8812-02213ad3c34f';
                setIsConnecting(true);
                setCallStatus('connecting');

                // Start Vapi call (voice will play but we'll hide the UI)
                await vapi.start(assistantId);

                // Wait for connection then send message
                setTimeout(() => {
                    if (vapi) {
                        vapi.send({
                            type: 'add-message',
                            message: {
                                role: 'user',
                                content: messageText,
                            },
                        });
                    }
                }, 1500);
            } else {
                // Send message during active call
                vapi.send({
                    type: 'add-message',
                    message: {
                        role: 'user',
                        content: messageText,
                    },
                });
            }
        } catch (err) {
            console.error('Failed to send message:', err);
            setError(err.message || 'Failed to send message');
        } finally {
            setIsSending(false);
        }
    };

    const formatTime = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-gray-100">
            <div className="container mx-auto px-4 py-8 max-w-4xl">
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-6"
                >
                    <h1 className="text-4xl font-bold bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent mb-2">
                        Voice AI Assistant
                    </h1>
                    <div className="flex items-center gap-3">
                        <p className="text-gray-400">
                            {chatMode === 'voice' ? 'Voice mode active - Speak to the AI' : 'Text mode - Type your messages below'}
                        </p>
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${chatMode === 'voice'
                            ? 'bg-green-500/20 text-green-400 border border-green-500/50'
                            : 'bg-blue-500/20 text-blue-400 border border-blue-500/50'
                            }`}>
                            {chatMode === 'voice' ? '🎤 Voice' : '💬 Text'}
                        </span>
                    </div>
                </motion.div>

                {error && (
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mb-4 p-4 bg-red-500/20 border border-red-500/50 rounded-lg flex items-center gap-3 text-red-300"
                    >
                        <FaExclamationCircle className="flex-shrink-0" />
                        <span>{error}</span>
                    </motion.div>
                )}

                <div className="grid grid-cols-1 gap-6">
                    {/* Call Control Card */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-8 border border-gray-700"
                    >
                        <div className="flex flex-col items-center justify-center space-y-6">
                            {/* Status Indicator */}
                            <div className="flex items-center gap-3">
                                {callStatus === 'idle' && (
                                    <div className="flex items-center gap-2 text-gray-400">
                                        <div className="w-3 h-3 rounded-full bg-gray-500"></div>
                                        <span>Ready to start</span>
                                    </div>
                                )}
                                {callStatus === 'connecting' && (
                                    <div className="flex items-center gap-2 text-yellow-400">
                                        <FaSpinner className="animate-spin" />
                                        <span>Connecting...</span>
                                    </div>
                                )}
                                {callStatus === 'active' && (
                                    <div className="flex items-center gap-2 text-green-400">
                                        <div className="w-3 h-3 rounded-full bg-green-500 animate-pulse"></div>
                                        <span>Call Active</span>
                                    </div>
                                )}
                                {callStatus === 'ended' && (
                                    <div className="flex items-center gap-2 text-gray-400">
                                        <FaCheckCircle />
                                        <span>Call Ended</span>
                                    </div>
                                )}
                            </div>

                            {/* Volume Indicator */}
                            {isCallActive && (
                                <div className="w-full max-w-xs">
                                    <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
                                        <motion.div
                                            className="h-full bg-gradient-to-r from-cyan-500 to-blue-500"
                                            style={{ width: `${Math.min(volume * 100, 100)}%` }}
                                            transition={{ duration: 0.1 }}
                                        />
                                    </div>
                                    <p className="text-xs text-gray-400 text-center mt-1">Voice Level</p>
                                </div>
                            )}

                            {/* Main Call Button */}
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={isCallActive ? endCall : startCall}
                                disabled={isConnecting}
                                className={`w-32 h-32 rounded-full flex items-center justify-center text-4xl transition-all shadow-2xl ${isCallActive
                                    ? 'bg-gradient-to-br from-red-500 to-red-600 hover:from-red-600 hover:to-red-700'
                                    : 'bg-gradient-to-br from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700'
                                    } ${isConnecting ? 'opacity-50 cursor-not-allowed' : ''}`}
                            >
                                {isConnecting ? (
                                    <FaSpinner className="animate-spin" />
                                ) : isCallActive ? (
                                    <FaPhoneSlash />
                                ) : (
                                    <FaMicrophone />
                                )}
                            </motion.button>

                            <p className="text-sm text-gray-400">
                                {isCallActive ? 'Click to end call' : 'Click to start call'}
                            </p>

                            {/* Mute Button */}
                            {isCallActive && (
                                <motion.button
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    onClick={toggleMute}
                                    className={`px-6 py-3 rounded-lg flex items-center gap-2 transition-all ${isMuted
                                        ? 'bg-red-500/20 border border-red-500/50 text-red-300'
                                        : 'bg-gray-700 hover:bg-gray-600 text-gray-300'
                                        }`}
                                >
                                    {isMuted ? <FaMicrophoneSlash /> : <FaMicrophone />}
                                    <span>{isMuted ? 'Unmute' : 'Mute'}</span>
                                </motion.button>
                            )}
                        </div>
                    </motion.div>

                    {/* Transcript Card */}
                    {transcript.length > 0 && (
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-700"
                        >
                            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                                <FaRobot className="text-cyan-400" />
                                Conversation Transcript
                            </h2>
                            <div className="space-y-3 max-h-96 overflow-y-auto">
                                {transcript.map((item, index) => (
                                    <motion.div
                                        key={index}
                                        initial={{ opacity: 0, x: item.role === 'user' ? 20 : -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        className={`flex ${item.role === 'user' ? 'justify-end' : 'justify-start'}`}
                                    >
                                        <div
                                            className={`max-w-[80%] rounded-lg p-3 ${item.role === 'user'
                                                ? 'bg-gradient-to-r from-cyan-500 to-blue-500 text-white'
                                                : 'bg-gray-700 text-gray-100'
                                                }`}
                                        >
                                            <p className="text-sm font-medium mb-1">
                                                {item.role === 'user' ? 'You' : 'AI Assistant'}
                                            </p>
                                            <p className="whitespace-pre-wrap">{item.text}</p>
                                            <p className="text-xs opacity-70 mt-1">{formatTime(item.timestamp)}</p>
                                        </div>
                                    </motion.div>
                                ))}
                            </div>
                        </motion.div>
                    )}

                    {/* Text Chat Input */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-700"
                    >
                        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                            💬 Text Chat
                        </h2>
                        <form onSubmit={sendTextMessage} className="flex gap-2">
                            <input
                                type="text"
                                value={textInput}
                                onChange={(e) => setTextInput(e.target.value)}
                                placeholder="Type your message..."
                                className="flex-1 px-4 py-3 bg-gray-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500"
                                disabled={isSending}
                            />
                            <button
                                type="submit"
                                disabled={!textInput.trim() || isSending}
                                className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-500 text-white rounded-lg hover:from-cyan-600 hover:to-blue-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                            >
                                {isSending ? (
                                    <FaSpinner className="animate-spin" />
                                ) : (
                                    'Send'
                                )}
                            </button>
                        </form>
                        <p className="text-xs text-gray-400 mt-2">
                            You can use voice (click microphone) or type messages here
                        </p>
                    </motion.div>
                </div>
            </div>
        </div>
    );
};

export default VapiChatPage;
