import * as React from 'react';
import { useState, useRef, useEffect } from 'react';
import { X, Mic, MicOff, Keyboard, Check, AlertCircle } from 'lucide-react';
import { useAppStore } from '../store';
import { voiceRecognition, VoiceRecognitionResult } from '../lib/voice';
import { ParsedTransaction } from '../types';

interface QuickAddProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: 'voice' | 'text' | 'manual';
}

const QuickAdd: React.FC<QuickAddProps> = ({ isOpen, onClose, initialMode = 'text' }) => {
  const { 
    quickAddMode, 
    setQuickAddMode, 
    parseTransactionInput, 
    saveParsedTransaction, 
    parsedTransaction,
    userPreferences,
    error,
    setError
  } = useAppStore();

  const [inputText, setInputText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [showManualForm, setShowManualForm] = useState(false);
  const textInputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (isOpen && textInputRef.current) {
      textInputRef.current.focus();
    }
  }, [isOpen]);

  useEffect(() => {
    setQuickAddMode(initialMode as 'voice' | 'text' | 'manual');
  }, [initialMode, setQuickAddMode]);

  const handleVoiceStart = async () => {
    if (!voiceRecognition.supported) {
      setError('Voice recognition is not supported in your browser');
      return;
    }

    try {
      setIsListening(true);
      setTranscript('');
      setError(null);

      await voiceRecognition.startListening(
        (result: VoiceRecognitionResult) => {
          setTranscript(result.transcript);
          setInputText(result.transcript);

          if (result.isFinal) {
            setIsListening(false);
            handleTextSubmit(result.transcript);
          }
        },
        (error) => {
          setIsListening(false);
          setError(`Voice recognition error: ${error.message}`);
        },
        () => {
          setIsListening(false);
        }
      );
    } catch (error) {
      setIsListening(false);
      setError('Failed to start voice recognition');
    }
  };

  const handleVoiceStop = async () => {
    try {
      await voiceRecognition.stopListening();
      setIsListening(false);
    } catch (error) {
      console.error('Failed to stop voice recognition:', error);
    }
  };

  const handleTextSubmit = (text: string) => {
    if (!text.trim()) return;

    setIsProcessing(true);
    try {
      const parsed = parseTransactionInput(text);
      
      if (parsed.confidence > (userPreferences?.parserSettings.confidenceThreshold || 0.7)) {
        // Auto-save if confidence is high enough and auto-confirm is enabled
        if (userPreferences?.parserSettings.autoConfirm) {
          saveParsedTransaction(parsed);
        }
      }
    } catch (error) {
      setError('Failed to parse transaction');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (parsedTransaction) {
      saveParsedTransaction(parsedTransaction);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const text = e.target.value;
    setInputText(text);
    
    if (quickAddMode === 'text' && text.trim()) {
      parseTransactionInput(text);
    }
  };

  const handleSave = () => {
    if (parsedTransaction) {
      saveParsedTransaction(parsedTransaction);
    }
  };

  const handleModeChange = (mode: 'voice' | 'text' | 'manual') => {
    setQuickAddMode(mode);
    setIsListening(false);
    if (mode === 'manual') {
      setShowManualForm(true);
      // Parse current text to populate manual form
      if (inputText.trim()) {
        parseTransactionInput(inputText);
      }
    } else {
      setShowManualForm(false);
    }
  };

  const resetForm = () => {
    setInputText('');
    setTranscript('');
    setShowManualForm(false);
    setError(null);
  };

  const handleClose = () => {
    setIsListening(false);
    resetForm();
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="fixed inset-0 bg-gray-900 bg-opacity-75 transition-opacity" onClick={handleClose} />
        
        <div className="relative w-full max-w-lg transform rounded-3xl glass-strong shadow-2xl transition-all animate-bounce-in">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-white/20 dark:border-gray-700/50 px-6 py-4">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              Add Transaction
            </h2>
            <button
              onClick={handleClose}
              className="btn btn-ghost ripple animate-scale-in hover-lift p-2"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Mode Selector */}
          <div className="flex border-b border-white/20 dark:border-gray-700/50">
            <button
              onClick={() => handleModeChange('voice')}
              className={`flex-1 flex items-center justify-center py-3 px-4 text-sm font-semibold transition-all duration-300 animate-fade-in ${
                quickAddMode === 'voice'
                  ? 'border-b-2 border-primary-500 text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-900/30'
                  : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
              }`}
              style={{ animationDelay: '0ms' }}
            >
              <Mic className="mr-2 h-4 w-4 animate-float" style={{ animationDelay: '0.2s' }} />
              Voice
            </button>
            <button
              onClick={() => handleModeChange('text')}
              className={`flex-1 flex items-center justify-center py-3 px-4 text-sm font-semibold transition-all duration-300 animate-fade-in ${
                quickAddMode === 'text'
                  ? 'border-b-2 border-primary-500 text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-900/30'
                  : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
              }`}
              style={{ animationDelay: '100ms' }}
            >
              <Keyboard className="mr-2 h-4 w-4 animate-float" style={{ animationDelay: '0.3s' }} />
              Text
            </button>
            <button
              onClick={() => handleModeChange('manual')}
              className={`flex-1 flex items-center justify-center py-3 px-4 text-sm font-semibold transition-all duration-300 animate-fade-in ${
                quickAddMode === 'manual'
                  ? 'border-b-2 border-primary-500 text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-900/30'
                  : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
              }`}
              style={{ animationDelay: '200ms' }}
            >
              <AlertCircle className="mr-2 h-4 w-4 animate-float" style={{ animationDelay: '0.4s' }} />
              Manual
            </button>
          </div>

          {/* Content */}
          <div className="px-6 py-4">
            {error && (
              <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-800 dark:bg-red-900/20 dark:text-red-400">
                {error}
              </div>
            )}

            {quickAddMode === 'voice' && (
              <div className="space-y-4">
                <div className="text-center">
                  <button
                    onClick={isListening ? handleVoiceStop : handleVoiceStart}
                    className={`mx-auto flex h-24 w-24 items-center justify-center rounded-full transition-all duration-300 animate-bounce-in ripple ${
                      isListening
                        ? 'bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white shadow-lg shadow-red-500/25 hover:shadow-xl hover:shadow-red-500/40 hover:scale-110'
                        : 'gradient-primary text-white shadow-lg shadow-primary-500/25 hover:shadow-xl hover:shadow-primary-500/40 hover:scale-110'
                    }`}
                  >
                    {isListening ? <MicOff className="h-10 w-10 animate-pulse" /> : <Mic className="h-10 w-10 animate-float" />}
                  </button>
                  <p className="mt-4 text-sm font-medium text-gray-600 dark:text-gray-400">
                    {isListening ? 'Listening...' : 'Tap to start speaking'}
                  </p>
                </div>

                {(transcript || inputText) && (
                  <div className="rounded-2xl bg-gray-50 dark:bg-gray-700/50 backdrop-blur-sm p-4 border border-gray-200 dark:border-gray-600 animate-slide-up">
                    <p className="text-sm text-gray-900 dark:text-white">
                      {transcript || inputText}
                    </p>
                  </div>
                )}

                {!voiceRecognition.supported && (
                  <div className="rounded-2xl bg-yellow-50 dark:bg-yellow-900/20 backdrop-blur-sm p-4 border border-yellow-200 dark:border-yellow-800 animate-fade-in">
                    <p className="text-sm text-yellow-800 dark:text-yellow-400">
                      Voice recognition is not supported in your browser. Try using Chrome or Edge.
                    </p>
                  </div>
                )}
              </div>
            )}

            {(quickAddMode === 'text' || showManualForm) && (
              <div className="space-y-4">
                <div>
                  <textarea
                    ref={textInputRef}
                    value={inputText}
                    onChange={handleInputChange}
                    placeholder="Enter expense (e.g., 'Coffee 60', 'Lunch 120 at cafe', 'Salary 15000')"
                    className="input animate-fade-in"
                    rows={3}
                  />
                </div>

                {parsedTransaction && (
                  <div className="rounded-2xl border border-white/20 dark:border-gray-600 bg-gray-50 dark:bg-gray-700/50 backdrop-blur-sm p-4 animate-slide-up">
                    <h4 className="mb-3 text-sm font-semibold text-gray-900 dark:text-white">
                      Parsed Transaction
                    </h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600 dark:text-gray-400">Type:</span>
                        <span className="font-medium text-gray-900 dark:text-white capitalize">
                          {parsedTransaction.type}
                        </span>
                      </div>
                      {parsedTransaction.amount && (
                        <div className="flex justify-between">
                          <span className="text-gray-600 dark:text-gray-400">Amount:</span>
                          <span className="font-medium text-gray-900 dark:text-white">
                            {parsedTransaction.currency || 'USD'} {parsedTransaction.amount}
                          </span>
                        </div>
                      )}
                      {parsedTransaction.category && (
                        <div className="flex justify-between">
                          <span className="text-gray-600 dark:text-gray-400">Category:</span>
                          <span className="font-medium text-gray-900 dark:text-white">
                            {parsedTransaction.category}
                          </span>
                        </div>
                      )}
                      {parsedTransaction.merchant && (
                        <div className="flex justify-between">
                          <span className="text-gray-600 dark:text-gray-400">Merchant:</span>
                          <span className="font-medium text-gray-900 dark:text-white">
                            {parsedTransaction.merchant}
                          </span>
                        </div>
                      )}
                      {parsedTransaction.account && (
                        <div className="flex justify-between">
                          <span className="text-gray-600 dark:text-gray-400">Account:</span>
                          <span className="font-medium text-gray-900 dark:text-white">
                            {parsedTransaction.account}
                          </span>
                        </div>
                      )}
                      <div className="flex justify-between">
                        <span className="text-gray-600 dark:text-gray-400">Confidence:</span>
                        <span className="font-medium text-gray-900 dark:text-white">
                          {Math.round(parsedTransaction.confidence * 100)}%
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex justify-end gap-3 border-t border-white/20 dark:border-gray-700/50 px-6 py-4">
            <button
              onClick={handleClose}
              className="btn btn-secondary ripple animate-scale-in hover-lift"
            >
              Cancel
            </button>
            {quickAddMode === 'text' && parsedTransaction && (
              <button
                onClick={handleSave}
                disabled={isProcessing}
                className="btn btn-primary ripple animate-bounce-in hover-glow"
              >
                {isProcessing ? 'Processing...' : 'Save Transaction'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuickAdd;
