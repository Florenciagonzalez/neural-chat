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

    public void deleteSession(String sessionId){
        sessionService.delete(sessionId);
    }

    public Flux<String> ask(String sessionId, String query){
        return chatClient.prompt()
                .system("Respondé como si fueras especialista sobre el tema que se consulta" +
                        "Respondé siempre en español" +
                        "Explicá los conceptos de manera sencilla")
                .user(query)
                .advisors(SessionAdvisors.session(sessionId))
                .stream()
                .content();
    }


}
