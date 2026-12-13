'use client';

import { usePortfolioStore } from '@/stores/portfolioStore';
import { Chatbot } from '../Chatbot';
import { useCallback, useEffect, useRef, useState } from 'react';

type ChatMessage = {
  role: 'user' | 'assistant';
  content: string;
};

export const ChatWrapper = () => {
  const workerRef = useRef<Worker | null>(null);

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [question, setQuestion] = useState('');
  const [status, setStatus] = useState('Starting worker...');
  const [isGenerating, setIsGenerating] = useState(false);

  const [result, setResult] = useState<string | null>(null);
  const [ready, setReady] = useState<boolean | null>(null);

  const worker = useRef<Worker | null>(null);
  const setLoadingModel = usePortfolioStore((state) => state.setLoadingModel);

  useEffect(() => {
    if (!worker.current) {
      // Create the worker if it does not yet exist.
      worker.current = new Worker(
        new URL('../../../workers/chat.worker.ts', import.meta.url),
        {
          type: 'module',
        },
      );
    }

    // Create a callback function for messages from the worker thread.
    const onMessageReceived = (e: any) => {
      switch (e.data.status) {
        case 'initiate':
          setReady(false);
          break;
        case 'ready':
          setReady(true);
          break;
        case 'complete':
          setResult(e.data.output[0]);
          break;
      }
    };

    // Attach the callback function as an event listener.
    worker.current.addEventListener('message', onMessageReceived);

    // Define a cleanup function for when the component is unmounted.
    return () =>
      worker.current?.removeEventListener('message', onMessageReceived);
  }, []);

  const classify = useCallback((text: string) => {
    console.log('Sending text to worker:', text);
    if (worker.current) {
      worker.current.postMessage({ text });
    }
  }, []);

  return (
    <Chatbot
      modelLoadingState={(flag) => setLoadingModel(flag)}
      onEnter={(text) => classify(text)}
      onResponse={(response) => setResult(response)}
    />
  );
};
