const messagesDiv = document.getElementById('messages');
const userInput = document.getElementById('userInput');

function handleEnter(e) {
    if (e.key === 'Enter') sendMessage();
}

async function sendMessage() {
    const text = userInput.value.trim();
    if (!text) return;

    // Mostrar mensaje del usuario
    addMessage(text, 'user-msg');
    userInput.value = '';
    
    // Mostrar indicador de carga
    const loadingId = addLoadingMessage();

    try {
        // Apuntar a la URL absoluta para que funcione si se abre localmente
        const response = await fetch('https://ia.uocra.net/AgentePresmed/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message: text })
        });

        const data = await response.json();
        
        // Remover loading
        document.getElementById(loadingId).remove();
        
        if (response.ok) {
            // Formatear fuentes
            const uniqueSources = [...new Set(data.sources)];
            let sourcesHtml = '';
            if (uniqueSources.length > 0) {
                const linksHtml = uniqueSources.map(src => 
                    `<a href="https://ia.uocra.net/AgentePresmed/api/download/${encodeURIComponent(src)}" target="_blank" class="source-link">${src}</a>`
                ).join('');
                sourcesHtml = `<div class="sources"><span style="font-weight:600; width:100%; margin-bottom:4px; display:block;">Fuentes:</span> ${linksHtml}</div>`;
            }

            // Mostrar respuesta del bot
            addMessage(data.response + sourcesHtml, 'bot-msg', true);
        } else {
            addMessage('❌ Error: ' + data.error, 'bot-msg');
        }
    } catch (error) {
        document.getElementById(loadingId).remove();
        addMessage('❌ Error de conexión al servidor. Verifica que estés dentro de la red corporativa.', 'bot-msg');
    }
}

function addMessage(text, className, isHtml = false) {
    const msgDiv = document.createElement('div');
    msgDiv.className = `message ${className}`;
    
    const contentDiv = document.createElement('div');
    contentDiv.className = 'msg-content';

    if (isHtml) {
        contentDiv.innerHTML = marked.parse(text); 
    } else {
        contentDiv.textContent = text;
    }
    
    msgDiv.appendChild(contentDiv);
    
    const id = 'msg-' + Date.now();
    msgDiv.id = id;
    
    messagesDiv.appendChild(msgDiv);
    messagesDiv.scrollTop = messagesDiv.scrollHeight;
    return id;
}

function addLoadingMessage() {
    const msgDiv = document.createElement('div');
    msgDiv.className = `message bot-msg loading`;
    
    const contentDiv = document.createElement('div');
    contentDiv.className = 'msg-content';
    contentDiv.innerHTML = `Pensando <div class="typing-dots"><span></span><span></span><span></span></div>`;
    
    msgDiv.appendChild(contentDiv);
    
    const id = 'msg-loading';
    msgDiv.id = id;
    
    messagesDiv.appendChild(msgDiv);
    messagesDiv.scrollTop = messagesDiv.scrollHeight;
    return id;
}