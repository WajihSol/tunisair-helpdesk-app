import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ChatbotService } from '../../chatbot.service';
import { ActivatedRoute, RouterLink } from '@angular/router';

@Component({
  selector: 'app-ia',
  standalone: true,
  imports: [FormsModule,RouterLink],
  templateUrl: './ia.component.html',
  styleUrl: './ia.component.css'
})
export class IAComponent implements OnInit{
  messages: { sender: string; text: string;}[] = []; // Liste des messages
  userInput: string = ''; // Texte saisi par l'utilisateur
  isWaitingFeedback: boolean = false; // Attente de feedback
  lastTopic: string = ''; // Dernier sujet abordé
  feedbackAttempts: number = 0; // Tentatives de feedback
  id: string | null = null;
  nontrouve=false;

  constructor(private route: ActivatedRoute) {
    // Message d'accueil de Tunisair-Bot
    this.messages.push({
      sender: 'Tunisair-Bot',
      text: 'Bonjour, je suis Tunisair-Bot. Je suis là pour vous aider avec vos problèmes techniques !',
    });
  }

  ngOnInit(): void {
    this.id = this.route.parent?.snapshot.params['idu']; // Get the 'idu' parameter from the route
  }

  // Fonction appelée lors de l'envoi d'un message
  sendMessage(): void {
    const userInput = this.userInput.trim();
    if (!userInput) return; // Ne rien faire si l'entrée utilisateur est vide

    // Ajouter le message de l'utilisateur à la liste des messages
    this.messages.push({ sender: 'MOI', text: userInput });
    this.userInput = ''; // Réinitialiser le champ de saisie

    // Appeler la fonction pour générer une réponse
    setTimeout(() => this.generateResponse(userInput), 1500); // Simule un délai pour la réponse
  }

  // Génération de la réponse de Tunisair-Bot
  generateResponse(userInput: string): void {
    if (this.isWaitingFeedback) {
      if (userInput.toLowerCase().includes('oui')) {
        this.messages.push({
          sender: 'Tunisair-Bot',
          text: 'Parfait ! Je suis ravi que cela fonctionne 😊',
        });
        this.isWaitingFeedback = false;
        this.feedbackAttempts = 0; // Réinitialiser les tentatives
      } else if (userInput.toLowerCase().includes('non')) {
        this.feedbackAttempts++;
        if (this.feedbackAttempts === 2) {
          this.messages.push({
            sender: 'Tunisair-Bot',
            text: 'Je suis désolé que mes solutions n’aient pas fonctionné. Je vous recommande de contacter le support technique pour une assistance plus approfondie. Merci pour votre patience !',
          });
          this.nontrouve=true;
          this.messages.push({
            sender: 'Tunisair-Bot',
            text: 'Puis-je vous aider sur autre chose ? 😊',
          });
          this.isWaitingFeedback = false;
          this.feedbackAttempts = 0; // Réinitialiser après le conseil
        } else {
          this.giveMoreDetails(); // Fournir des détails supplémentaires
        }
      } else {
        this.messages.push({
          sender: 'Tunisair-Bot',
          text: "Je n’ai pas compris. Pouvez-vous dire 'Oui' ou 'Non' ?",
        });
      }
      return;
    }

    // Réponses basées sur des mots-clés
    let response = '';
    if (userInput.toLowerCase().includes('bonjour')) {
      response = 'Bonjour, comment puis-je vous aider aujourd’hui ?';
    } else if (userInput.toLowerCase().includes('heure')) {
      const currentTime = new Date().toLocaleTimeString();
      response = `Il est ${currentTime}.`;
    } else if (userInput.toLowerCase().includes('connexion')) {
      response = 'Vérifiez si votre câble Ethernet est bien connecté ou si votre Wi-Fi est activé.';
      this.lastTopic = 'connexion';
    } else if (userInput.toLowerCase().includes('dns')) {
      response = 'Essayez de changer vos serveurs DNS en utilisant ceux de Google (8.8.8.8, 8.8.4.4).';
      this.lastTopic = 'dns';
    } else if (userInput.toLowerCase().includes('routeur')) {
      response = 'Redémarrez votre routeur ou vérifiez la configuration dans son interface web.';
      this.lastTopic = 'routeur';
    } else if (userInput.toLowerCase().includes('erp')) {
      response = 'Assurez-vous que l’ERP est accessible sur le réseau. Essayez également de vider le cache de votre navigateur ou d’utiliser un autre navigateur.';
      this.lastTopic = 'erp';
    } else if (userInput.toLowerCase().includes('pc')) {
      response = 'Vérifiez si votre PC est bien alimenté. Si le problème persiste, essayez de redémarrer ou de vérifier les périphériques connectés.';
      this.lastTopic = 'pc';
    } else if (userInput.toLowerCase().includes('mail')) {
      response = 'Vérifiez vos paramètres de messagerie. Si vous utilisez Outlook, essayez de redémarrer l’application ou de vérifier la configuration du serveur SMTP.';
      this.lastTopic = 'mail';
    } else if (userInput.toLowerCase().includes('sigga')) {
      response = 'Assurez-vous que SIGGA est accessible sur votre réseau. Si le problème persiste, vérifiez avec l’équipe informatique pour confirmer l’état des serveurs.';
      this.lastTopic = 'sigga';
    } else {
      response = 'Je ne comprends pas votre demande. Pouvez-vous reformuler ou donner plus de détails ?';
      this.lastTopic = '';
    }

    this.messages.push({ sender: 'Tunisair-Bot', text: response });

    if (this.lastTopic) {
      this.messages.push({
        sender: 'Tunisair-Bot',
        text: "Est-ce que ça marche ? (Répondez par 'Oui' ou 'Non')",
      });
      this.isWaitingFeedback = true;
    }
  }

  // Fournir plus de détails si l'utilisateur dit "Non"
  giveMoreDetails(): void {
    let moreDetails = '';
    switch (this.lastTopic) {
      case 'connexion':
        moreDetails = 'Assurez-vous que votre modem ou routeur est bien allumé. Essayez de redémarrer vos équipements.';
        break;
      case 'dns':
        moreDetails = 'Essayez de vider le cache DNS en utilisant la commande `ipconfig /flushdns` (Windows).';
        break;
      case 'routeur':
        moreDetails = 'Vérifiez si le firmware de votre routeur est à jour. Consultez le manuel pour plus d’informations.';
        break;
      case 'erp':
        moreDetails = 'Essayez de vous connecter à l’ERP depuis un autre appareil pour vérifier si le problème est local. Contactez également l’équipe technique pour confirmer l’état des serveurs.';
        break;
      case 'pc':
        moreDetails = 'Vérifiez si votre disque dur ou SSD est détecté dans le BIOS. Si le problème persiste, consultez un technicien pour un diagnostic approfondi.';
        break;
      case 'mail':
        moreDetails = 'Vérifiez si votre boîte mail est pleine ou si votre connexion réseau est stable. Essayez également de reconfigurer votre client de messagerie.';
        break;
      case 'sigga':
        moreDetails = 'Redémarrez votre poste et vérifiez si SIGGA est bloqué par le pare-feu ou l’antivirus. Contactez votre administrateur système si le problème persiste.';
        break;
      default:
        moreDetails = 'Je ne suis pas sûr de pouvoir donner plus d’informations sur ce sujet.';
        break;
    }

    this.messages.push({ sender: 'Tunisair-Bot', text: moreDetails });
    this.messages.push({
      sender: 'Tunisair-Bot',
      text: "Est-ce que cette nouvelle information vous aide ? (Répondez par 'Oui' ou 'Non')",
    });
  }
}
