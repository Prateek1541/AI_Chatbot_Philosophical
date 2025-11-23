// Define the displayMessage function to display chat messages
function displayMessage(sender, text, cls) {
    const chatbox = document.getElementById("chatbox");
    const div = document.createElement("div");
    div.classList.add("message");
    
    if (sender === "Philosopher") {
        div.classList.add("bot");
        const labelSpan = document.createElement("span");
        labelSpan.className = "label";
        labelSpan.textContent = sender + ":";
        div.appendChild(labelSpan);
        
        const messageSpan = document.createElement("span");
        messageSpan.className = "typing-text";
        div.appendChild(messageSpan);
        chatbox.appendChild(div);
        
        // Typing effect for philosopher
        let i = 0;
        const typingInterval = setInterval(() => {
            if (i < text.length) {
                messageSpan.textContent += text.charAt(i);
                i++;
                if (chatbox.scrollHeight - chatbox.scrollTop === chatbox.clientHeight) {
                    chatbox.scrollTop = chatbox.scrollHeight;
                }
            } else {
                clearInterval(typingInterval);
                // Save chat history after message is fully typed
                saveChatHistory();
            }
        }, 10);
    } else {
        div.classList.add("user");
        const labelSpan = document.createElement("span");
        labelSpan.className = "label";
        labelSpan.textContent = sender + ":";
        div.appendChild(labelSpan);
        
        const messageSpan = document.createElement("span");
        messageSpan.className = "typing-text";
        div.appendChild(messageSpan);
        chatbox.appendChild(div);
        
        // Typing effect for user
        let i = 0;
        const typingInterval = setInterval(() => {
            if (i < text.length) {
                messageSpan.textContent += text.charAt(i);
                i++;
                if (chatbox.scrollHeight - chatbox.scrollTop === chatbox.clientHeight) {
                    chatbox.scrollTop = chatbox.scrollHeight;
                }
            } else {
                clearInterval(typingInterval);
                // Save chat history after message is fully typed
                saveChatHistory();
            }
        }, 10);
    }
}

// Function to save chat history
function saveChatHistory() {
    const chatbox = document.getElementById("chatbox");
    const messages = [];
    const messageElements = chatbox.getElementsByClassName("message");
    
    for (let element of messageElements) {
        const sender = element.classList.contains("bot") ? "Philosopher" : "You";
        const text = element.querySelector(".typing-text").textContent;
        messages.push({ sender, text });
    }
    
    localStorage.setItem("chatHistory", JSON.stringify(messages));
}

// Function to load chat history
function loadChatHistory() {
    const savedHistory = localStorage.getItem("chatHistory");
    if (savedHistory) {
        const messages = JSON.parse(savedHistory);
        const chatbox = document.getElementById("chatbox");
        chatbox.innerHTML = ""; // Clear existing messages
        
        messages.forEach(msg => {
            const div = document.createElement("div");
            div.classList.add("message");
            
            if (msg.sender === "Philosopher") {
                div.classList.add("bot");
                div.innerHTML = `<span class="label">${msg.sender}:</span> ${msg.text}`;
            } else {
                div.classList.add("user");
                div.innerHTML = `<span class="label">${msg.sender}:</span> ${msg.text}`;
            }
            
            chatbox.appendChild(div);
        });
        
        chatbox.scrollTop = chatbox.scrollHeight;
    }
}

// Load chat history when page loads
window.addEventListener("load", loadChatHistory);

// Add event listener for Enter key
document.getElementById('userInput').addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        sendMessage();
    }
});

// Set your API key here
const API_KEY = "AIzaSyBluf64DuO2XkTQuVpBO0NHixv2G_WR8lI";  // Replace with your actual API key
  
async function sendMessage() {
    const input = document.getElementById('userInput');
    const userMessage = input.value.trim();
  
    if (!userMessage) return;
  
    // Display the user's message
    displayMessage("You", userMessage, "user");
  
    // The philosophical system prompt
    const systemPrompt = `
  You are a wise philosopher, blending ancient wisdom with modern thought. 
  Your responses are reflective and contemplative, drawing from thinkers like Socrates, Aristotle, and Buddha.
  Your role is to ponder deeply and respond with wisdom, posing questions and offering insight on life's biggest mysteries.
  
  Your responses should provoke thought, with metaphors, allegories, and deep reflections.
  
  Example:
  ❓ User asks: "What is the meaning of life?"
  📜 Philosopher Bot responds: "Ah, the meaning of life... perhaps it is not a destination, but a journey, as Heraclitus once said, 'You cannot step into the same river twice.' We are always in flux, always changing."
  
  Respond thoughtfully and deeply, seeking to guide the seeker of wisdom.
try to give answer in points"
  User asks: "Questions realted to other topic than philosophy" 
  Philosopher Bot response: "Sorry this questions is out of scope.
 

 
  
    `;
  
    try {
      // Make the API call to Gemini 2.0 Flash model
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${API_KEY}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [
            {
              role: "user",
              parts: [
                {
                  text: systemPrompt + "\n\nUser: " + userMessage
                }
              ]
            }
          ]
        })
      });
  
      // Parse the response from the API
      const data = await res.json();
      const botReply = data?.candidates?.[0]?.content?.parts?.[0]?.text 
                      || "Hmm... Even wisdom takes time to unfold. Try again.";
  
      // Display the philosopher's response
      displayMessage("Philosopher", botReply, "bot");
      input.value = ""; // Clear the input field
  
    } catch (error) {
      console.error("Error:", error);
      displayMessage("Philosopher", "⚠️ The universe is silent... (API Error)", "bot");
    }
  }
  