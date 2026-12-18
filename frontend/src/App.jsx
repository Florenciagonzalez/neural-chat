
import { useState } from "react";
import {
  Bot, Plus, MessageSquare,
  Send, PanelLeftClose, Sparkles,
  User, Menu
} from "lucide-react";

import { sendMessage as streamMessage } from "./services/chatbotService";

const initialChats = [
  { id: 1, title: "Aprendiendo Spring Boot" },
  { id: 2, title: "Consultas sobre Java" },
  { id: 3, title: "Arquitectura de microservicios" },
];

function App() {
  const [chats, setChats] = useState([]);
  const [activeChat, setActiveChat] = useState(null);
  const [query, setQuery] = useState("");

  const [isLoading, setIsLoading] = useState(false);

  const currentChat = chats.find(chat => chat.id === activeChat);
  const messages = currentChat?.messages ?? [];

  function newChat() {
    setActiveChat(null);
    setQuery("");
  }

  function selectChat(chat) {
    setActiveChat(chat.id);
    setQuery("");
  }

  async function sendMessage(e) {
    e.preventDefault();

    const userQuery = query.trim();

    if (!userQuery || isLoading) return;

    // Si todavía no hay una conversación activa, creamos una.
    let chat = currentChat;

    if (!chat) {
      chat = {
        id: crypto.randomUUID(),
        sessionId: crypto.randomUUID(),
        title: userQuery.slice(0, 35),
        messages: [],
      };

      setChats(prev => [...prev, chat]);
      setActiveChat(chat.id);
    }

    const userMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content: userQuery,
    };

    const assistantMessage = {
      id: crypto.randomUUID(),
      role: "assistant",
      content: "",
    };

    const chatId = chat.id;
    const sessionId = chat.sessionId;
    const assistantMessageId = assistantMessage.id;

    // Agregamos ambos mensajes a la conversación.
    setChats(prev =>
      prev.map(c =>
        c.id === chatId
          ? {
            ...c,
            messages: [...c.messages, userMessage, assistantMessage],
          }
          : c
      )
    );

    setQuery("");
    setIsLoading(true);

    try {
      await streamMessage(sessionId, userQuery, (chunk) => {
        // Cada fragmento recibido actualiza la respuesta del asistente.
        setChats(prev =>
          prev.map(c =>
            c.id === chatId
              ? {
                ...c,
                messages: c.messages.map(message =>
                  message.id === assistantMessageId
                    ? {
                      ...message,
                      content: message.content + chunk,
                    }
                    : message
                ),
              }
              : c
          )
        );
      });
    } catch (error) {
      console.error("Error al comunicarse con el chatbot:", error);

      setChats(prev =>
        prev.map(c =>
          c.id === chatId
            ? {
              ...c,
              messages: c.messages.map(message =>
                message.id === assistantMessageId
                  ? {
                    ...message,
                    content: "No pude obtener una respuesta. Intentá nuevamente.",
                  }
                  : message
              ),
            }
            : c
        )
      );
    } finally {
      setIsLoading(false);
    }
  }


  return (
    <div className="flex h-screen overflow-hidden bg-[#0d0d12] text-gray-100">

      {/* MAIN */}
      <main className="flex min-w-0 flex-1 flex-col">

        <header className="flex h-[72px] shrink-0 items-center justify-between border-b border-white/10 px-6">
          <div className="flex items-center gap-3">


            <div>
              <h2 className="text-sm font-semibold">Neural Chat</h2>
              <p className="text-xs text-gray-500">
                Asistente inteligente
              </p>
            </div>
          </div>

          <button
            onClick={newChat}
            className="flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2 text-sm font-medium text-white hover:bg-violet-500 transition"
          >
            <Plus size={18} />
            Nueva conversación
          </button>
        </header>

        {/* MESSAGES */}
        <section className="flex flex-1 flex-col overflow-y-auto">

          {messages.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
              <div className="mb-6 rounded-2xl border border-violet-500/20 bg-violet-500/10 p-5">
                <Sparkles size={34} className="text-violet-400" />
              </div>

              <h1 className="mb-3 text-3xl font-semibold tracking-tight sm:text-4xl">
                ¿En qué puedo ayudarte?
              </h1>

              <p className="max-w-md text-sm leading-6 text-gray-500">
                Preguntame lo que quieras. Estoy acá para ayudarte
                a aprender, explorar ideas y resolver problemas.
              </p>

              <div className="mt-10 grid w-full max-w-xl gap-3 sm:grid-cols-2">
                {[
                  "¿Qué es Spring Boot?",
                  "Explicame qué son las APIs REST",
                  "¿Cómo funcionan los microservicios?",
                  "Ayudame a aprender Java",
                ].map((suggestion) => (
                  <button
                    key={suggestion}
                    onClick={() => setQuery(suggestion)}
                    className="rounded-xl border border-white/10 bg-white/[0.03] p-4 text-left text-sm text-gray-400 transition hover:border-violet-500/40 hover:bg-violet-500/5 hover:text-white"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="mx-auto w-full max-w-3xl space-y-8 px-5 py-10">
              {messages.map((message) => (
                <div key={message.id} className="flex gap-4">
                  <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${message.role === "user"
                    ? "bg-white/10"
                    : "bg-violet-600"
                    }`}>
                    {message.role === "user"
                      ? <User size={18} />
                      : <Bot size={19} />
                    }
                  </div>

                  <div className="min-w-0 flex-1 pt-1">
                    <p className="mb-2 text-sm font-semibold">
                      {message.role === "user" ? "Vos" : "Asistente"}
                    </p>
                    <p className="whitespace-pre-wrap text-sm leading-7 text-gray-300">
                      {message.content}
                    </p>
                  </div>
                </div>
              ))}
              {isLoading && (
                <p className="ml-13 text-sm text-violet-400 animate-pulse">
                  El asistente está escribiendo...
                </p>
              )}
            </div>
          )}

        </section>

        {/* INPUT */}
        <footer className="shrink-0 px-5 pb-6 pt-3">
          <form
            onSubmit={sendMessage}
            className="mx-auto flex max-w-3xl items-end gap-3 rounded-2xl border border-white/10 bg-[#17171e] p-3 shadow-xl transition focus-within:border-violet-500/50"
          >
            <textarea
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  sendMessage(e);
                }
              }}
              placeholder="Escribí tu mensaje..."
              rows={1}
              className="max-h-36 min-h-10 flex-1 resize-none bg-transparent px-2 py-2 text-sm text-white outline-none placeholder:text-gray-600"
            />

            <button
              type="submit"
              disabled={!query.trim() || isLoading}
              className="rounded-xl bg-violet-600 p-3 text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-30"
            >
              <Send size={18} />
            </button>
          </form>

          <p className="mt-3 text-center text-[11px] text-gray-600">
            Las respuestas del asistente pueden contener errores.
          </p>
        </footer>

      </main>
    </div>
  );
}

export default App;
