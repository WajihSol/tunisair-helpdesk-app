import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class ChatbotService {
  private rules: { pattern: RegExp; response: string }[] = [];

  constructor() {
    this.initializeRules();
  }

  // Ajouter des règles au chatbot
  private initializeRules(): void {
    this.rules = [
      { pattern: /bonjour/i, response: 'Bonjour ! Comment puis-je vous aider ?' },
      { pattern: /problème de réseau/i, response: 'Avez-vous essayé de redémarrer votre routeur ?' },
      { pattern: /merci/i, response: 'Avec plaisir !' },
      { pattern: /.*(heure|temps).*/i, response: 'Je suis une IA, je n’ai pas de montre, désolé 😅.' },
    ];
  }

  // Obtenir une réponse en fonction de l'entrée utilisateur
  getResponse(userInput: string): string {
    for (const rule of this.rules) {
      if (rule.pattern.test(userInput)) {
        return rule.response;
      }
    }
    return "Je ne suis pas sûr de comprendre. Pouvez-vous reformuler ?";
  }
}
