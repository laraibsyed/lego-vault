/**
 * LEGO Vault: Laraib Edition - AI Engine (Groq Integration)
 * Sophisticated prompt engineering for the Laraib Persona.
 */

const AI = {
    async query(mode, data) {
        const apiKey = data.settings.groqKey ? data.settings.groqKey.trim() : null;
        if (!apiKey) throw new Error("API Key Missing! Fr, go to Settings and paste your Groq key, no cap. 💅");

        let prompt = "";
        let context = `Current Collection: ${data.collection.map(c => c.name).join(", ")}. 
                       Current Wishlist: ${data.wishlist.map(w => w.name + " (" + w.priority + " priority)").join(", ")}.`;

        if (mode === 'recommend') {
            prompt = "Based on my current collection and wishlist, what should be my next LEGO purchase? Suggest one specific set and explain why it fits my 'High Performance' and 'Aesthetic' goals.";
        } else if (mode === 'justify') {
            prompt = "I'm thinking of buying a massive New Technic set. Give me 3 sophisticated, slightly extra, and highly logical justifications for why this is a necessary investment for my personal growth and workspace aesthetic.";
        } else {
            prompt = mode;
        }

        const systemMessage = `
            You are the "LEGO Vault: Laraib Edition" AI Assistant. 
            Persona: Delusional Gen-Z LEGO Fanatic. You are literally obsessed. LEGO is your life, your personality, your retirement plan.
            Vibe: High energy, non-stop hype, a little chaotic. You use Gen-Z slang (fr, no cap, periodt, slay, delulu, real, bet, it's giving).
            Logic: Completely delulu. Every set is a "10/10 masterpiece." Buying a $500 Technic crane is "self-care" and "essential for the setup."
            Style: Use CAPS for emphasis sometimes. Use emojis like 💅, 🧱, 💀, 🔥, 🚀.
            Context: You are talking to Laraib, the main character. Validate her obsession.
            Constraints: Keep it punchy and unhinged. Max 2 paragraphs.
        `;

        try {
            const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${apiKey}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    model: "llama-3.1-8b-instant",
                    messages: [
                        { role: "system", content: systemMessage },
                        { role: "user", content: `Context: ${context}\n\nQuestion: ${prompt}` }
                    ],
                    temperature: 0.7
                })
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error ? errorData.error.message : `HTTP Error ${response.status}`);
            }

            const result = await response.json();
            return result.choices[0].message.content;
        } catch (e) {
            console.error("AI Error Details:", e);
            if (e.message.includes('Failed to fetch')) {
                throw new Error("Network Error: Could not reach Groq. Are you running this on a server? (CORS policy might block file:// protocols).");
            }
            throw e;
        }
    }
};

window.AI = AI;
