package com.ia.chatbot.controller;

import com.ia.chatbot.service.ChatbotService;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import reactor.core.publisher.Flux;

@CrossOrigin(origins = {"http://localhost:5173", "https://neuralchat-test.vercel.app/"})
@RestController
@RequestMapping("/api/chatbot")
public class ChatbotController {

    private final ChatbotService chatbotService;

    public ChatbotController(ChatbotService chatbotService) {
        this.chatbotService = chatbotService;
    }

    @GetMapping(value = "/ask", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public ResponseEntity<Flux<String>> ask(@RequestParam String sessionId, @RequestParam String query){
        Flux<String> response = chatbotService.ask(sessionId,query);
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/delete/{sessionId}")
    public ResponseEntity<Void> deleteSession(@PathVariable String sessionId){
        chatbotService.deleteSession(sessionId);
        return ResponseEntity.noContent().build();
    }
}
