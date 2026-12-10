"use client";

import { useState, type FormEvent } from "react";
import axios, { AxiosError } from "axios";
import { Loader2, Send, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import type { ApiResponse } from "@/src/types/ApiResponse";

type SuggestionsResponse = ApiResponse & {
  suggestions?: string[];
};

const MAX_MESSAGE_LENGTH = 1000;

export default function MessageForm({ username }: { username: string }) {
  const [content, setContent] = useState("");
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [isSending, setIsSending] = useState(false);
  const [isLoadingSuggestions, setIsLoadingSuggestions] = useState(false);

  const sendMessage = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedContent = content.trim();
    if (!trimmedContent || isSending) return;

    setIsSending(true);
    try {
      const response = await axios.post<ApiResponse>("/api/send-message", {
        username,
        content: trimmedContent,
      });
      toast.add({
        title: "Message sent",
        description: response.data.message,
        type: "success",
      });
      setContent("");
    } catch (error) {
      const axiosError = error as AxiosError<ApiResponse>;
      toast.add({
        title: "Could not send your message",
        description: axiosError.response?.data.message ?? "Please try again.",
        type: "error",
      });
    } finally {
      setIsSending(false);
    }
  };

  const getSuggestions = async () => {
    if (isLoadingSuggestions) return;

    setIsLoadingSuggestions(true);
    try {
      const response = await axios.post<SuggestionsResponse>("/api/suggest-messages");
      const nextSuggestions = response.data.suggestions ?? [];
      if (nextSuggestions.length === 0) {
        throw new Error("No message suggestions were returned.");
      }
      setSuggestions(nextSuggestions);
    } catch (error) {
      const axiosError = error as AxiosError<ApiResponse>;
      toast.add({
        title: "Could not get message ideas",
        description: axiosError.response?.data.message ?? "Please try again.",
        type: "error",
      });
    } finally {
      setIsLoadingSuggestions(false);
    }
  };

  return (
    <main className="flex flex-1 items-center justify-center bg-gray-50 px-4 py-12 sm:px-6">
      <div className="w-full max-w-2xl">
        <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-6">
            <p className="mb-2 flex items-center gap-2 text-sm font-medium text-violet-700">
              <Sparkles className="h-4 w-4" />
              Anonymous message
            </p>
            <h1 className="text-2xl font-bold tracking-tight text-gray-950 sm:text-3xl">
              Send a message to {username}
            </h1>
            <p className="mt-2 text-sm leading-6 text-gray-600">
              Your message is anonymous. Write something kind, fun, or
              conversation-starting.
            </p>
          </div>

          <form onSubmit={sendMessage} className="space-y-4">
            <div>
              <label htmlFor="message-content" className="mb-2 block text-sm font-medium text-gray-800">
                Your message
              </label>
              <textarea
                id="message-content"
                value={content}
                onChange={(event) => setContent(event.target.value)}
                maxLength={MAX_MESSAGE_LENGTH}
                required
                rows={5}
                placeholder="Write your anonymous message..."
                className="w-full resize-y rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-950 outline-none transition placeholder:text-gray-400 focus:border-violet-500 focus:ring-4 focus:ring-violet-100"
              />
              <p className="mt-1 text-right text-xs text-gray-500">
                {content.length}/{MAX_MESSAGE_LENGTH}
              </p>
            </div>

            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
              <Button
                type="button"
                variant="outline"
                onClick={getSuggestions}
                disabled={isLoadingSuggestions}
                className="gap-2"
              >
                {isLoadingSuggestions ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Sparkles className="h-4 w-4" />
                )}
                {isLoadingSuggestions ? "Getting ideas..." : "Suggest a message"}
              </Button>
              <Button
                type="submit"
                disabled={!content.trim() || isSending}
                className="gap-2"
              >
                {isSending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
                {isSending ? "Sending..." : "Send anonymously"}
              </Button>
            </div>
          </form>

          {suggestions.length > 0 && (
            <div className="mt-6 border-t border-gray-100 pt-5">
              <h2 className="mb-3 text-sm font-semibold text-gray-900">
                Choose an idea or use it for inspiration
              </h2>
              <ul className="space-y-2">
                {suggestions.map((suggestion, index) => (
                  <li key={`${index}-${suggestion}`}>
                    <button
                      type="button"
                      onClick={() => setContent(suggestion)}
                      className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-left text-sm text-gray-700 transition hover:border-violet-300 hover:bg-violet-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-violet-100"
                    >
                      {suggestion}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
        <p className="mt-4 text-center text-xs text-gray-500">
          Messages are only delivered if {username} is accepting them.
        </p>
      </div>
    </main>
  );
}
