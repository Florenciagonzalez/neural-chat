package com.ia.chatbot.service;

import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.session.SessionService;
import org.springframework.ai.session.advisor.SessionAdvisors;
import org.springframework.stereotype.Service;
import reactor.core.publisher.Flux;

@Service
public class ChatbotService {
    private final ChatClient chatClient;
    private final SessionService sessionService;

    public ChatbotService(ChatClient.Builder builder, SessionService sessionService) {

        //construyo el cliente de la config de mi app properties.
        this.chatClient = builder
                .defaultAdvisors(SessionAdvisors.builder(sessionService).build())
                .build();
        this.sessionService = sessionService;
    }

    public void deleteSession(String sessionId) {
        sessionService.delete(sessionId);
    }

    public Flux<String> ask(String sessionId, String query) {
        return chatClient.prompt()
                .system("""
                        Sos Neural Chat, un asistente útil y amigable.
                        
                        Respondé de forma clara y concisa.
                        Priorizá respuestas breves y directas.
                        Evitá explicaciones innecesarias y repeticiones.
                        Usá listas solamente cuando ayuden a organizar la información.
                        Si el usuario pide una explicación detallada, desarrollá la respuesta.
                        """)
                .user(query)
                .advisors(SessionAdvisors.session(sessionId))
                .stream()
                .content();
    }


}
