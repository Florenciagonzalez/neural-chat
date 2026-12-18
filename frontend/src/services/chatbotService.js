
const API_URL = import.meta.env.VITE_API_URL;

export async function sendMessage(sessionId, query, onChunk) {
  const params = new URLSearchParams({
    sessionId,
    query,
  });

  const response = await fetch(
    `${API_URL}/api/chatbot/ask?${params.toString()}`
  );

  if (!response.ok) {
    throw new Error("No se pudo obtener una respuesta del servidor");
  }

  if (!response.body) {
    throw new Error("El servidor no devolvió un flujo de datos");
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();

  let buffer = "";

  while (true) {
    const { value, done } = await reader.read();

    buffer += decoder.decode(value || new Uint8Array(), {
      stream: !done,
    });

    // Procesamos los eventos SSE completos.
    const events = buffer.split(/\r?\n\r?\n/);
    buffer = events.pop() ?? "";

    for (const event of events) {
      const data = event
        .split(/\r?\n/)
        .filter(line => line.startsWith("data:"))
        .map(line => line.slice(5).replace(/^ /, ""))
        .join("\n");

      if (data) {
        onChunk(data);
      }
    }

    if (done) break;
  }
}
