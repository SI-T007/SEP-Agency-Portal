import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface Message {
    text: string;
    sender: 'user' | 'bot';
    timestamp: Date;
}

@Injectable({ providedIn: 'root' })
export class ChatService {
    private messagesSubject = new BehaviorSubject<Message[]>([
        { text: '👋 Hi! I am the Realtors Portal Assistant. How can I help you today?', sender: 'bot', timestamp: new Date() }
    ]);
    public messages$ = this.messagesSubject.asObservable();

    private isTypingSubject = new BehaviorSubject<boolean>(false);
    public isTyping$ = this.isTypingSubject.asObservable();

    // Expanded simple knowledge base
    private knowledgeBase: { [key: string]: string } = {
        'default': "I can help you with finding properties, listing your home, searching for agents, and general questions. What are you looking for today?",
        
        // Greetings & Chat
        'hello': "Hello there! How can I assist you with your real estate needs?",
        'hi': "Hi! What can I help you find today?",
        'how are you': "I'm doing well, thank you! I'm here to help you find your dream property. What are you looking for?",
        'who are you': "I'm the digital assistant for Realtors Portal, here to help you navigate our properties, agents, and services.",
        'thanks': "You're very welcome! Let me know if you need anything else.",
        'thank you': "Happy to help!",
        'good': "Great! How can I assist you?",

        // Real Estate Core
        'buy': "Looking to buy? We have some amazing listings. You can head over to our **Search** page to filter by location, price, and category.",
        'sell': "Selling your property is easy! Once you create an account, go to your Dashboard and click **Create Listing**.",
        'rent': "We have many rental properties available! Go to the home page and select 'For Rent' in the search bar.",
        'price': "Prices vary by location and property type. Use the filters on our Search page to find properties within your budget.",
        'property': "We offer houses, apartments, commercial spaces, and more. Check our listings to see what's available!",
        'listing': "If you want to view a listing, click on any property card. To create one, you need a Seller or Agent account.",
        
        // Location specific
        'karachi': "We have many properties in Karachi! From Clifton to DHA, just type 'Karachi' in the main search bar.",
        'lahore': "Lahore has great options! Search for 'Lahore' in our listings section.",
        'islamabad': "Looking for a peaceful spot in Islamabad? Head to the search page and select Islamabad as your city.",
        
        // Admin & Portal
        'agent': "Our professional agents can help you close deals faster! You can contact them directly from any property page.",
        'admin': "If you need support or have a subscription issue, please send a message through the 'Contact Us' page.",
        'contact': "You can use the 'Contact Us' page, or send an inquiry directly to an agent on their property listing.",
        'mortgage': "Did you know we have a Mortgage Calculator? Open any property detail page and scroll down to calculate your financing options!",
        'subscription': "We offer Free, Premium, and Pro plans for agents and sellers. Upgrade from your dashboard to post more listings!",
        'login': "Click 'Sign In' at the top right to access your dashboard.",
        'register': "Create a new account by clicking 'Register' at the top right. You can join as a Buyer, Seller, or Agent!"
    };

    constructor() {}

    sendMessage(text: string) {
        const msgs = this.messagesSubject.value;
        this.messagesSubject.next([...msgs, { text, sender: 'user', timestamp: new Date() }]);
        
        this.processBotResponse(text);
    }

    clearChat() {
        this.messagesSubject.next([
            { text: '🔄 Chat cleared! How can I help you?', sender: 'bot', timestamp: new Date() }
        ]);
    }

    private processBotResponse(userText: string) {
        this.isTypingSubject.next(true);

        // Simulate thinking time (1 to 2 seconds)
        const delayMs = Math.floor(Math.random() * 1000) + 1000;
        
        setTimeout(() => {
            const reply = this.getBotResponse(userText);
            const botMsg: Message = { text: reply, sender: 'bot', timestamp: new Date() };

            this.messagesSubject.next([...this.messagesSubject.value, botMsg]);
            this.isTypingSubject.next(false);
        }, delayMs);
    }

    private getBotResponse(text: string): string {
        const lowerText = text.toLowerCase().trim();

        // Check for specific multi-word phrases first
        if (lowerText.includes('how are you')) return this.knowledgeBase['how are you'];
        if (lowerText.includes('who are you')) return this.knowledgeBase['who are you'];
        if (lowerText.includes('thank you') || lowerText.includes('thanks')) return this.knowledgeBase['thanks'];

        // Sort keys by length descending to match longest specific words first
        const keys = Object.keys(this.knowledgeBase).sort((a, b) => b.length - a.length);

        for (const key of keys) {
            if (key !== 'default' && !key.includes(' ')) {
                // If the user's text contains this keyword anywhere
                if (lowerText.includes(key)) {
                    return this.knowledgeBase[key];
                }
            }
        }

        return this.knowledgeBase['default'];
    }
}

