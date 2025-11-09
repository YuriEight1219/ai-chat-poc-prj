'use client';

import { useChat } from '@ai-sdk/react';
import { useEffect, useMemo, useRef, useState } from 'react';

const statusLabels: Record<string, string> = {
  ready: '送信できます',
  submitted: '送信中…',
  streaming: 'AIが応答しています…',
  error: 'エラーが発生しました',
};

export default function ChatPage() {
  const { messages, sendMessage, status, stop, error, clearError } = useChat();
  const [input, setInput] = useState('');
  const viewportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!viewportRef.current) return;
    viewportRef.current.scrollTop = viewportRef.current.scrollHeight;
  }, [messages]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const text = input.trim();
    if (!text) return;
    await sendMessage({ text });
    setInput('');
  };

  const isStreaming = status === 'submitted' || status === 'streaming';
  const sendDisabled = isStreaming || input.trim().length === 0;
  const statusText = useMemo(() => statusLabels[status] ?? '待機中', [status]);

  return (
    <div className="flex min-h-screen flex-col bg-zinc-50 px-4 py-10 font-sans text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100 sm:px-6">
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 rounded-3xl border border-zinc-200 bg-white/90 p-6 shadow-xl backdrop-blur dark:border-zinc-800 dark:bg-zinc-900/90">
        <header className="flex flex-col gap-1 text-center sm:text-left">
          <p className="text-sm font-medium text-blue-600 dark:text-blue-400">
            Gemini + Vercel AI SDK
          </p>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            AIチャットボット デモ
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Google Gemini API を利用したリアルタイム応答。Vercel AI SDK の
            `useChat` でストリーミング表示します。
          </p>
        </header>

        <section
          ref={viewportRef}
          className="flex h-[50vh] flex-col gap-4 overflow-y-auto rounded-2xl border border-zinc-200 bg-zinc-100/60 p-4 dark:border-zinc-800 dark:bg-zinc-950/60"
        >
          {messages.length === 0 ? (
            <div className="mx-auto flex max-w-xs flex-col items-center gap-2 text-center text-sm text-zinc-500 dark:text-zinc-400">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-blue-500/10 text-blue-500">
                💬
              </span>
              <p>「こんにちは！」など自由に話しかけてください。</p>
            </div>
          ) : (
            messages.map((message) => {
              const textParts = message.parts.filter(
                (part): part is { type: 'text'; text: string } =>
                  part.type === 'text'
              );
              if (textParts.length === 0) {
                return null;
              }

              const isUser = message.role === 'user';

              return (
                <div
                  key={message.id}
                  className={`flex w-full ${
                    isUser ? 'justify-end' : 'justify-start'
                  }`}
                >
                  <div
                    className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed shadow ${
                      isUser
                        ? 'bg-blue-600 text-white'
                        : 'bg-white text-zinc-900 dark:bg-zinc-900 dark:text-zinc-100'
                    }`}
                  >
                    {textParts.map((part, index) => (
                      <span key={index} className="block whitespace-pre-wrap">
                        {part.text}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })
          )}
        </section>

        {error && (
          <div className="rounded-xl border border-red-500/30 bg-red-50/80 px-4 py-3 text-sm text-red-600 dark:border-red-500/20 dark:bg-red-950/40 dark:text-red-200">
            <div className="flex items-start justify-between gap-3">
              <span>{error.message}</span>
              <button
                type="button"
                onClick={clearError}
                className="rounded-md border border-red-500/40 px-2 py-1 text-xs font-semibold transition hover:bg-red-500/10"
              >
                閉じる
              </button>
            </div>
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-3 rounded-2xl border border-zinc-200 bg-white/60 p-4 shadow-inner dark:border-zinc-800 dark:bg-zinc-900/60"
        >
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="メッセージを入力…"
              className="flex-1 rounded-xl border border-transparent bg-zinc-100 px-4 py-3 text-sm transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-400/40 dark:bg-zinc-800"
              autoComplete="off"
              disabled={isStreaming}
            />
            <button
              type="submit"
              disabled={sendDisabled}
              className="inline-flex items-center justify-center rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-400"
            >
              送信
            </button>
          </div>
          <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
            <span>{statusText}</span>
            {isStreaming && (
              <button
                type="button"
                onClick={() => stop()}
                className="rounded-lg border border-zinc-300 px-3 py-1 font-medium transition hover:bg-zinc-200/60 dark:border-zinc-700 dark:hover:bg-zinc-800/60"
              >
                停止
              </button>
            )}
          </div>
        </form>
      </main>
    </div>
  );
}
