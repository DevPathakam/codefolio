'use client';
import { useEffect, useRef, useState } from 'react';
import { usePortfolioStore } from '@/stores/portfolioStore';
import { Icon, InlineIcon } from '@iconify/react';

import { pipeline, TextGenerationPipeline } from '@huggingface/transformers';
import { chatbotPrompt } from '@/prompts';
import { ScrollbarClasses } from '@/constants/common';

interface ChatbotProps {
  modelLoadingState: (flag: boolean) => void;
  onEnter: (text: string) => void;
  onResponse: (response: string) => void;
}
type ChatMessage = { role: 'user' | 'assistant' | 'system'; content: string };

const greetingMessages = [
  'Welcome to the Local AI, running completely on your browser.',
  "Whatever you ask, will not leave your device - That's a promise. ☺️",
  "NOTE: Remember, As soon as you refresh the page, the model will be reloaded and you'll lose the chat history.",
];

const Greetings = () => {
  return (
    <div className="italic text-gray-500 my-3 text-sm">
      {greetingMessages.map((message, index) => (
        <p key={index} className="flex">
          <InlineIcon
            icon={'akar-icons:arrow-right'}
            className="text-green-400 m-1"
          />
          <span>{message}</span>
        </p>
      ))}
    </div>
  );
};

export const Chatbot = ({ modelLoadingState, onResponse, onEnter }: ChatbotProps) => {
  const [inputText, setInputText] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const showChatbot = usePortfolioStore((state) => state.showChatbot);
  const toggle = usePortfolioStore((state) => state.toggleChatbot);

  const classifierRef = useRef<TextGenerationPipeline>(null);

  const generateResponse = async (textToGenerate: string = inputText) => {
    const sanitizedText = textToGenerate.trim();

    if (sanitizedText === '') return;
    if (!classifierRef.current) {
      console.warn('Chatbot response not started: model is unavailable.');
      return;
    }

    try {
      const messages: {
        role: 'system' | 'user' | 'assistant';
        content: string;
      }[] = [
        {
          role: 'system',
          content: chatbotPrompt.systemInitialPrompt.trim(),
        },
        ...chatHistory,
        { role: 'user', content: sanitizedText },
      ];
      setChatHistory((history) => [
        ...history,
        { role: 'user', content: sanitizedText },
      ]);
      const response = await classifierRef.current(messages);
      const generatedText = response[0].generated_text.at(-1)?.content;
      if (typeof generatedText !== 'string') {
        throw new Error('The model returned no assistant text.');
      }
      setChatHistory((history) => [
        ...history,
        { role: 'assistant', content: generatedText },
      ]);
      onResponse(generatedText);
    } catch (error) {
      console.error('Chatbot response generation failed:', error);
    } finally {
      setIsGenerating(false);
      console.info('Chatbot response generation finished.');
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      setIsGenerating(true);
      event.preventDefault();
      const question = inputText;
      setInputText('');
      onEnter(question);
    }
  };

  // useEffect(() => {
  //   async function loadModel() {
  //     console.info('Chatbot model loading started.');
  //     try {
  //       // Downloads and caches the model locally on first run
  //       modelLoadingState(true);
  //       classifierRef.current = await pipeline(
  //         'text-generation',
  //         'onnx-community/Qwen2.5-0.5B-Instruct',
  //         {
  //           device: 'wasm',
  //           dtype: 'q4',
  //         }
  //       );
  //     } catch (error) {
  //       console.error('Chatbot model loading failed:', error);
  //     } finally {
  //       modelLoadingState(false);
  //     }
  //   }

  //   void loadModel();
  // }, [modelLoadingState]);

  return (
    showChatbot && (
      <div
        className={`bg-brand-primary-dark h-72 border-t border-brand-border p-3 mb-5 overflow-auto ${ScrollbarClasses}`}
      >
        <div className="font-sans mb-3 flex justify-between">
          <span className="text-brand-secondary underline">Local AI</span>
          <button
            className="bg-transparent hover:cursor-pointer hover:opacity-50"
            onClick={toggle}
          >
            <Icon icon="carbon:close-large" className="text-2xl" />
          </button>
        </div>

        <Greetings />

        <div className="min-h-0 flex-1 overflow-y-auto">
          {chatHistory.map((message, index) => (
            <div className="flex gap-2" key={`${message.role}-${index}`}>
              <span
                className={`font-bold ${message.role === 'user' ? 'text-green-500' : 'text-blue-500'}`}
              >
                {message.role === 'user' ? 'Question:' : 'Answer:'}
              </span>
              <span className="w-full whitespace-pre-wrap text-brand-text-light">
                {message.content}
              </span>
            </div>
          ))}
        </div>

        {/* Text input */}
        <div className="flex gap-2 my-5">
          {isGenerating ? (
            <span className="font-bold animate-pulse">Thinking...</span>
          ) : (
            <>
              <span className="text-green-300 font-bold">Ask: </span>
              <span className="text-brand-text-light w-full">
                <input
                  type="text"
                  className="bg-transparent text-brand-text-light focus:outline-none w-full"
                  value={inputText}
                  disabled={isGenerating}
                  onChange={(event) => setInputText(event.target.value)}
                  onKeyDown={handleKeyDown}
                />
              </span>
            </>
          )}
        </div>
      </div>
    )
  );
};
