document.addEventListener('DOMContentLoaded', () => {
    const chatContainer = document.getElementById('chat-messages');
    const chatWrapper = document.getElementById('chat-wrapper');
    const welcomeScreen = document.getElementById('welcome-screen');
    const userInput = document.getElementById('user-input');
    const sendBtn = document.getElementById('send-btn');
    const micBtn = document.getElementById('mic-btn'); // Added back
    const sidebar = document.querySelector('.sidebar');
    const sidebarCloseBtn = document.getElementById('sidebar-close-btn');
    const sidebarOpenBtn = document.getElementById('sidebar-open-btn');
    const attachBtn = document.getElementById('attach-btn');
    const fileAttachInput = document.getElementById('file-attach-input');
    const filePreviewContainer = document.getElementById('file-preview-container');
    let attachedFile = null;

    // Track input method to decide whether to speak response
    let lastInputWasVoice = false;

    const sidebarOverlay = document.getElementById('sidebar-overlay');

    // Sidebar Toggle Logic
    function toggleSidebar(show) {
        if (show) {
            sidebar.classList.remove('collapsed');
            sidebarOpenBtn.classList.remove('visible');
            if (window.innerWidth <= 768) {
                sidebarOverlay.classList.add('active');
            }
        } else {
            sidebar.classList.add('collapsed');
            sidebarOpenBtn.classList.add('visible');
            if (window.innerWidth <= 768) {
                sidebarOverlay.classList.remove('active');
            }
        }
    }

    if (sidebarCloseBtn && sidebarOpenBtn) {
        sidebarCloseBtn.addEventListener('click', () => toggleSidebar(false));
        sidebarOpenBtn.addEventListener('click', () => toggleSidebar(true));
        if (sidebarOverlay) {
            sidebarOverlay.addEventListener('click', () => toggleSidebar(false));
        }
    }





    // --- Voice Logic (Externalized) ---
    const voiceAssistant = new VoiceAssistant({
        onStart: () => {
            micBtn.classList.add('recording');
            userInput.placeholder = "Listening...";
        },
        onEnd: () => {
            micBtn.classList.remove('recording');
            userInput.placeholder = "Ask anything";
        },
        onInterim: (transcript) => {
            userInput.value = transcript;
        },
        onResult: (transcript) => {
            console.log("🎤 Voice input received:", transcript);
            userInput.value = transcript;
            lastInputWasVoice = true;
            console.log("✅ lastInputWasVoice flag set to TRUE");
            handleSendMessage();
        },
        onError: (error) => {
            userInput.placeholder = "Error: " + error;
            console.error("Voice Error:", error);
            micBtn.classList.remove('recording');
        }
    });



    let currentChatId = null;
    let chatHistory = JSON.parse(localStorage.getItem('chat_history') || '[]');

    function saveChatToLocalStorage() {
        localStorage.setItem('chat_history', JSON.stringify(chatHistory));
        renderChatHistory();
    }

    function renderChatHistory(filter = '') {
        const historyList = document.getElementById('chat-history-list');
        if (!historyList) return;

        historyList.innerHTML = '';
        const filtered = chatHistory.filter(c => c.title.toLowerCase().includes(filter.toLowerCase()));

        filtered.forEach(chat => {
            const item = document.createElement('div');
            item.className = 'history-item';
            if (chat.id === currentChatId) item.classList.add('active');

            item.innerHTML = `
                <div class="history-item-content">
                    <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2" fill="none">
                        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
                    </svg>
                    <span>${chat.title}</span>
                </div>
                <div class="delete-chat-btn" title="Delete chat">
                    <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" stroke-width="2" fill="none">
                        <polyline points="3 6 5 6 21 6"></polyline>
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                    </svg>
                </div>
            `;

            item.querySelector('.history-item-content').addEventListener('click', () => loadChat(chat.id));
            item.querySelector('.delete-chat-btn').addEventListener('click', (e) => {
                e.stopPropagation();
                deleteChat(chat.id);
            });
            historyList.appendChild(item);
        });
    }

    function deleteChat(chatId) {
        if (!confirm('Are you sure you want to delete this chat?')) return;

        chatHistory = chatHistory.filter(c => c.id !== chatId);
        if (currentChatId === chatId) {
            currentChatId = null;
            chatContainer.innerHTML = '';
            welcomeScreen.style.display = 'flex';
        }
        saveChatToLocalStorage();
    }

    function loadChat(chatId) {
        currentChatId = chatId;
        const chat = chatHistory.find(c => c.id === chatId);
        if (!chat) return;

        chatContainer.innerHTML = '';
        welcomeScreen.style.display = 'none';

        chat.messages.forEach(msg => {
            addMessage(msg.text, msg.isAi, null, true);
        });


        chatWrapper.scrollTop = chatWrapper.scrollHeight;
        renderChatHistory();
    }

    function updateChatHistoryEntry(text, isAi) {
        if (!currentChatId && !isAi) {
            currentChatId = Date.now().toString();
            chatHistory.unshift({
                id: currentChatId,
                title: text.length > 30 ? text.substring(0, 30) + '...' : text,
                messages: []
            });
        }

        const chat = chatHistory.find(c => c.id === currentChatId);
        if (chat) {
            chat.messages.push({ text, isAi });
            saveChatToLocalStorage();
        }
    }

    // Initialize history
    renderChatHistory();

    const historySearch = document.getElementById('history-search');
    if (historySearch) {
        historySearch.addEventListener('input', (e) => {
            renderChatHistory(e.target.value);
        });
    }

    const newChatBtn = document.getElementById('new-chat-btn');
    if (newChatBtn) {
        newChatBtn.addEventListener('click', () => {
            currentChatId = null;
            chatContainer.innerHTML = '';
            welcomeScreen.style.display = 'flex';
            renderChatHistory();
        });
    }

    function addMessage(text, isAi = true, emotion = null, skipTypewriter = false) {
        // Hide welcome screen on first message
        if (welcomeScreen.style.display !== 'none') {
            welcomeScreen.style.display = 'none';
        }

        const messageDiv = document.createElement('div');
        messageDiv.classList.add('message');
        messageDiv.classList.add(isAi ? 'ai-message' : 'user-message');

        if (isAi) {
            messageDiv.innerHTML = `
                <div class="message-content"></div>
                <div class="message-actions" style="opacity: 0;">
                    <button class="msg-action-btn speak-btn" title="Listen to response">
                        <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" stroke-width="2" fill="none">
                            <path d="M11 5L6 9H2v6h4l5 4V5z"></path>
                            <path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"></path>
                        </svg>
                    </button>
                    <button class="msg-action-btn copy-btn" title="Copy to clipboard">
                        <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" stroke-width="2" fill="none">
                            <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                        </svg>
                    </button>
                </div>
            `;

            const contentDiv = messageDiv.querySelector('.message-content');
            const actionsDiv = messageDiv.querySelector('.message-actions');

            // Configure marked with highlight.js
            marked.setOptions({
                highlight: function (code, lang) {
                    if (lang && hljs.getLanguage(lang)) {
                        return hljs.highlight(code, { language: lang }).value;
                    }
                    return hljs.highlightAuto(code).value;
                },
                breaks: true,
                gfm: true
            });

            // Typewriter effect logic
            if (skipTypewriter || text.includes('```')) {
                // For code generation, we render fully or use a faster reveal
                contentDiv.innerHTML = marked.parse(text);
                actionsDiv.style.opacity = '1';
                finalizeMessage();
            } else {
                let i = 0;
                const speed = 10; // slightly faster for markdown

                // If text contains HTML (like video), don't typewriter it or it breaks tags
                if (text.includes('<') && text.includes('>')) {
                    contentDiv.innerHTML = text;
                    actionsDiv.style.opacity = '1';
                    finalizeMessage();
                } else {
                    let currentText = "";
                    function typeWriter() {
                        if (i < text.length) {
                            currentText += text.charAt(i);
                            contentDiv.innerHTML = marked.parse(currentText);
                            i++;
                            chatWrapper.scrollTop = chatWrapper.scrollHeight;
                            setTimeout(typeWriter, speed);
                        } else {
                            actionsDiv.style.opacity = '1';
                            finalizeMessage();
                        }
                    }
                    typeWriter();
                }
            }

            function finalizeMessage() {
                // Ensure all code blocks are highlighted and add top professional headers
                messageDiv.querySelectorAll('pre').forEach((pre) => {
                    if (pre.querySelector('.code-header')) return;

                    const code = pre.querySelector('code');
                    let lang = 'Code';

                    if (code) {
                        hljs.highlightElement(code);
                        // Extract language from class (e.g., "language-python")
                        const langClass = Array.from(code.classList).find(c => c.startsWith('language-'));
                        if (langClass) {
                            lang = langClass.replace('language-', '');
                        }
                    }

                    // Create Header Bar
                    const header = document.createElement('div');
                    header.className = 'code-header';

                    const langSpan = document.createElement('span');
                    langSpan.className = 'code-lang';
                    langSpan.innerText = lang;

                    const copyBtn = document.createElement('button');
                    copyBtn.className = 'code-copy-btn';
                    copyBtn.innerHTML = `
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                        </svg>
                        <span>Copy Code</span>
                    `;

                    copyBtn.addEventListener('click', () => {
                        const textToCopy = code ? code.innerText : pre.innerText;
                        navigator.clipboard.writeText(textToCopy).then(() => {
                            const originalHTML = copyBtn.innerHTML;
                            copyBtn.innerHTML = `
                                <svg viewBox="0 0 24 24" fill="none" stroke="#30d158" stroke-width="2">
                                    <polyline points="20 6 9 17 4 12"></polyline>
                                </svg>
                                <span style="color: #30d158">Copied!</span>
                            `;
                            setTimeout(() => { copyBtn.innerHTML = originalHTML; }, 2000);
                        });
                    });

                    header.appendChild(langSpan);
                    header.appendChild(copyBtn);
                    pre.insertBefore(header, pre.firstChild);
                });

                // Add listeners for the buttons
                const speakBtn = messageDiv.querySelector('.speak-btn');
                if (speakBtn) {
                    speakBtn.addEventListener('click', () => voiceAssistant.speak(text));
                }
                const copyBtn = messageDiv.querySelector('.copy-btn');
                if (copyBtn) {
                    copyBtn.addEventListener('click', () => {
                        const tempText = text.replace(/<[^>]*>/g, '').replace(/```/g, '');
                        navigator.clipboard.writeText(tempText);
                        copyBtn.innerHTML = '<svg viewBox="0 0 24 24" width="14" height="14" stroke="#30d158" stroke-width="2" fill="none"><polyline points="20 6 9 17 4 12"></polyline></svg>';
                        setTimeout(() => {
                            copyBtn.innerHTML = '<svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" stroke-width="2" fill="none"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>';
                        }, 2000);
                    });
                }

                // Speak the AI response if it was triggered by voice
                if (lastInputWasVoice) {
                    console.log("🔊 Auto-speaking AI response...");
                    voiceAssistant.speak(text);
                    lastInputWasVoice = false; // Reset flag after speaking
                }
            }
        } else {
            messageDiv.innerHTML = `<div class="message-content">${text}</div>`;
            finalizeUserMessage();
        }

        chatContainer.appendChild(messageDiv);
        chatWrapper.scrollTop = chatWrapper.scrollHeight;

        function finalizeUserMessage() {
            // Save to history
            updateChatHistoryEntry(text, isAi);
        }
    }


    async function handleSendMessage() {
        const prompt = userInput.value.trim();
        if (!prompt && !attachedFile) return;

        userInput.value = '';
        const displayPrompt = attachedFile ? (prompt || "Attached File") : prompt;
        addMessage(displayPrompt, false);

        // Hide preview
        filePreviewContainer.classList.add('hidden');
        filePreviewContainer.innerHTML = '';

        const thinkingDiv = document.createElement('div');
        thinkingDiv.classList.add('message', 'ai-message', 'thinking');
        thinkingDiv.innerText = 'GlobleXGPT is thinking...';
        chatContainer.appendChild(thinkingDiv);
        chatWrapper.scrollTop = chatWrapper.scrollHeight;

        try {
            const payload = {
                prompt: prompt,
                file: attachedFile ? {
                    name: attachedFile.name,
                    type: attachedFile.type,
                    data: attachedFile.data
                } : null
            };

            attachedFile = null; // Clear after prep

            const response = await fetch('/ask', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });

            const data = await response.json();
            chatContainer.removeChild(thinkingDiv);
            addMessage(data.response, true, data.emotion);

        } catch (error) {
            console.error('Error:', error);
            if (chatContainer.contains(thinkingDiv)) chatContainer.removeChild(thinkingDiv);
            addMessage("I'm sorry, I encountered an internal error. Please check if the server is running.");
        }
    }

    sendBtn.addEventListener('click', () => {
        lastInputWasVoice = false;
        handleSendMessage();
    });

    if (micBtn) {
        micBtn.addEventListener('click', () => {
            voiceAssistant.toggle();
        });
    }

    userInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            lastInputWasVoice = false;
            handleSendMessage();
        }
    });

    if (attachBtn && fileAttachInput) {
        attachBtn.addEventListener('click', () => fileAttachInput.click());

        const handleFileChange = async (files) => {
            if (!files || files.length === 0) return;

            // Handle multiple files (Simulated Folder Upload)
            if (files.length > 1) {
                let combinedText = "--- Combined Files (Folder/Multiple) ---\n\n";
                let hasText = false;
                let processedCount = 0;

                for (let i = 0; i < files.length; i++) {
                    const file = files[i];

                    // Skip implicit hidden files or non-text compatible generally if checking types
                    // For now, try to read as text if not image
                    if (file.type.startsWith('image/')) {
                        // For mixed batch, we skip images or handle single image priority? 
                        // Let's just notify user we are skipping non-text in batch mode for now
                        continue;
                    }

                    try {
                        const text = await file.text();
                        combinedText += `--- File: ${file.name} ---\n${text}\n\n`;
                        hasText = true;
                    } catch (err) {
                        console.warn(`Could not read file ${file.name}`, err);
                    }
                }

                if (hasText) {
                    attachedFile = {
                        name: `Batch_Upload_${files.length}_files.txt`,
                        type: 'text/plain',
                        data: combinedText,
                        isText: true
                    };

                    // Show preview
                    filePreviewContainer.classList.remove('hidden');
                    filePreviewContainer.innerHTML = `
                        <div class="file-preview-item">
                            <div class="file-icon">fp</div>
                            <div class="file-preview-name">${files.length} Files (Batch)</div>
                            <button class="file-remove-btn">×</button>
                        </div>
                    `;

                    filePreviewContainer.querySelector('.file-remove-btn').addEventListener('click', () => {
                        attachedFile = null;
                        filePreviewContainer.classList.add('hidden');
                        filePreviewContainer.innerHTML = '';
                        fileAttachInput.value = '';
                    });

                    userInput.placeholder = "Ask about these files...";
                    userInput.focus();
                    return;
                }
            }

            // Single file processing (Original Logic)
            const file = files[0];
            const isImage = file.type.startsWith('image/');
            const reader = new FileReader();

            reader.onload = (event) => {
                attachedFile = {
                    name: file.name,
                    type: file.type,
                    data: event.target.result, // Base64 for images, raw text for text files
                    isText: !isImage
                };

                // Show preview
                filePreviewContainer.classList.remove('hidden');
                filePreviewContainer.innerHTML = `
                    <div class="file-preview-item">
                        ${isImage ? `<img src="${event.target.result}">` : '<div class="file-icon">📄</div>'}
                        <div class="file-preview-name">${file.name}</div>
                        <button class="file-remove-btn">×</button>
                    </div>
                `;

                filePreviewContainer.querySelector('.file-remove-btn').addEventListener('click', () => {
                    attachedFile = null;
                    filePreviewContainer.classList.add('hidden');
                    filePreviewContainer.innerHTML = '';
                    fileAttachInput.value = '';
                });

                // Clear input after processing
                userInput.placeholder = "Say something about this...";
                userInput.focus();
            };

            if (isImage) {
                reader.readAsDataURL(file);
            } else {
                reader.readAsText(file);
            }
        };

        fileAttachInput.addEventListener('change', (e) => {
            handleFileChange(e.target.files);
        });

        // drag and drop support
        const inputCapsule = document.querySelector('.input-bar-capsule');
        if (inputCapsule) {
            ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
                inputCapsule.addEventListener(eventName, (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                }, false);
            });

            ['dragenter', 'dragover'].forEach(eventName => {
                inputCapsule.addEventListener(eventName, () => {
                    inputCapsule.classList.add('drag-active');
                }, false);
            });

            ['dragleave', 'drop'].forEach(eventName => {
                inputCapsule.addEventListener(eventName, () => {
                    inputCapsule.classList.remove('drag-active');
                }, false);
            });

            inputCapsule.addEventListener('drop', (e) => {
                const dt = e.dataTransfer;
                const files = dt.files;
                if (files && files.length > 0) {
                    handleFileChange(files);
                }
            });
        }
    }



    // Auto-collapse sidebar on mobile
    if (window.innerWidth <= 768 && sidebarCloseBtn) {
        sidebarCloseBtn.click();
    }

    // --- Authentication Logic ---
    const authModal = document.getElementById('auth-modal');
    const closeAuthBtn = document.getElementById('close-auth-btn');
    // const userProfileBtn = document.querySelector('.user-profile'); // Replaced by authTriggerBtns
    const authForm = document.getElementById('auth-form');
    const authTitle = document.getElementById('auth-title');
    const authSubtitle = document.getElementById('auth-subtitle');
    const authSubmitBtn = document.getElementById('auth-submit-btn');
    const toggleAuthModeBtn = document.getElementById('toggle-auth-mode');
    const authSwitchText = document.getElementById('auth-switch-text');
    const authMessage = document.getElementById('auth-message');
    const nameGroup = document.getElementById('name-group');
    const avatarGroup = document.getElementById('avatar-group');
    const profilePicInput = document.getElementById('profile-pic');
    const avatarBase64Input = document.getElementById('avatar-base64');
    const avatarPreview = document.getElementById('avatar-preview');

    let isLoginMode = true;

    function openAuthModal() {
        authModal.classList.remove('hidden');
        authMessage.innerText = '';
        authMessage.className = 'auth-message';
    }

    function closeAuthModal() {
        authModal.classList.add('hidden');
    }

    const authTriggerBtns = document.querySelectorAll('.user-profile, #sidebar-login-btn');

    const userMenu = document.getElementById('user-menu');
    const logoutBtn = document.getElementById('logout-btn');

    function updateUserInterface(user) {
        const proEmails = ['heyhkhimanshu@gmail.com', 'himanshukumar892960@gamil.com', 'himanshukumar892960@gmail.com', 'himanshukuamr892960@gmail.com'];
        const promoUnlocked = localStorage.getItem('pro_unlocked') === 'true';

        // Check if current user's email is in the manually upgraded list
        const manualProEmails = JSON.parse(localStorage.getItem('manual_pro_emails') || '[]');
        const isEmailInManualList = user && manualProEmails.includes(user.email);

        const isPro = user && (proEmails.includes(user.email) || promoUnlocked || isEmailInManualList);

        // 1. Update Sidebar Button
        const sidebarLoginBtn = document.getElementById('sidebar-login-btn');
        if (sidebarLoginBtn) {
            const span = sidebarLoginBtn.querySelector('span');
            const svg = sidebarLoginBtn.querySelector('svg');

            if (user) {
                // Remove existing badge if any
                const existingBadge = sidebarLoginBtn.querySelector('.pro-badge');
                if (existingBadge) existingBadge.remove();

                // Logged In State for Sidebar
                let displayName = user.full_name || "User";
                span.innerText = displayName;

                if (isPro) {
                    const badge = document.createElement('span');
                    badge.className = 'pro-badge';
                    badge.innerText = 'PRO';
                    badge.style.background = 'linear-gradient(135deg, #FFD700, #FFA500)';
                    badge.style.color = '#000';
                    badge.style.fontSize = '10px';
                    badge.style.fontWeight = '800';
                    badge.style.padding = '2px 6px';
                    badge.style.borderRadius = '4px';
                    badge.style.marginLeft = '8px';
                    badge.style.boxShadow = '0 0 10px rgba(255, 215, 0, 0.3)';
                    sidebarLoginBtn.appendChild(badge);
                }

                let img = sidebarLoginBtn.querySelector('img');
                if (user.avatar_url && user.avatar_url.length > 50) {
                    if (!img) {
                        img = document.createElement('img');
                        img.className = 'user-avatar-tiny';
                        if (svg) svg.replaceWith(img);
                        else sidebarLoginBtn.prepend(img);
                    }
                    img.src = user.avatar_url;
                }
            } else {
                // Reset Sidebar
                if (span) span.innerText = 'Log In';
                const existingImg = sidebarLoginBtn.querySelector('img');
                if (existingImg) existingImg.remove();
                const badge = sidebarLoginBtn.querySelector('.pro-badge');
                if (badge) badge.remove();

                if (!sidebarLoginBtn.querySelector('svg')) {
                    const newSvg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
                    newSvg.setAttribute("viewBox", "0 0 24 24");
                    newSvg.setAttribute("stroke", "currentColor");
                    newSvg.setAttribute("stroke-width", "2");
                    newSvg.setAttribute("fill", "none");
                    newSvg.innerHTML = '<path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />';
                    sidebarLoginBtn.prepend(newSvg);
                }
            }
        }

        // 2. Update Header Profile Button
        const headerProfileBtns = document.querySelectorAll('.user-profile');
        headerProfileBtns.forEach(btn => {
            const svg = btn.querySelector('svg');

            if (user) {
                // Add gold border for Pro users in header
                if (isPro) {
                    btn.style.border = '2px solid #FFD700';
                    btn.style.boxShadow = '0 0 10px rgba(255, 215, 0, 0.4)';
                } else {
                    btn.style.border = 'none';
                    btn.style.boxShadow = 'none';
                }

                let img = btn.querySelector('img');
                if (user.avatar_url && user.avatar_url.length > 50) {
                    if (!img) {
                        img = document.createElement('img');
                        img.style.width = '20px';
                        img.style.height = '20px';
                        img.style.borderRadius = '50%';
                        img.style.objectFit = 'cover';

                        if (svg) svg.replaceWith(img);
                        else btn.appendChild(img);
                    }
                    img.src = user.avatar_url;
                }
            } else {
                btn.style.border = 'none';
                btn.style.boxShadow = 'none';
                const existingImg = btn.querySelector('img');
                if (existingImg) existingImg.remove();

                if (!btn.querySelector('svg')) {
                    const newSvg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
                    newSvg.setAttribute("viewBox", "0 0 24 24");
                    newSvg.setAttribute("width", "20");
                    newSvg.setAttribute("height", "20");
                    newSvg.setAttribute("fill", "white");
                    newSvg.innerHTML = '<path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />';
                    btn.appendChild(newSvg);
                }
            }
        });

        // 4. Update Upgrade Buttons & Brand Effects
        const headerProBtn = document.getElementById('header-pro-btn');
        const proPlanBtn = document.getElementById('pro-plan-btn');
        const brandDropdown = document.querySelector('.brand-dropdown');
        const topBar = document.querySelector('.top-bar');

        if (headerProBtn) {
            const btnTextLong = headerProBtn.querySelector('.pro-btn-text');
            const btnTextShort = headerProBtn.querySelector('.pro-btn-text-short');

            if (isPro) {
                // Update text to "Pro" for Pro users
                if (btnTextLong) btnTextLong.innerText = 'Pro Plan';
                if (btnTextShort) btnTextShort.innerText = 'Pro';

                headerProBtn.style.display = 'flex';
                headerProBtn.classList.add('pro-status-mode'); // Disable pulsing in CSS
                headerProBtn.title = 'Active Pro Plan';

                // Add premium effects
                if (brandDropdown) brandDropdown.classList.add('pro-brand-effect');
                if (topBar) topBar.classList.add('pro-header-glow');
            } else {
                // Return to "Upgrade" for free users
                if (btnTextLong) btnTextLong.innerText = 'Upgrade to Pro';
                if (btnTextShort) btnTextShort.innerText = 'Upgrade Now';

                headerProBtn.style.display = 'flex';
                headerProBtn.classList.remove('pro-status-mode');
                headerProBtn.title = 'Upgrade to Pro';

                // Remove premium effects
                if (brandDropdown) brandDropdown.classList.remove('pro-brand-effect');
                if (topBar) topBar.classList.remove('pro-header-glow');
            }
        }

        if (proPlanBtn) {
            // In the menu, we can hide it if Pro, or change text. User said "not show free user pro"
            // Let's keep hiding it in the sidebar menu to avoid clutter if they are already Pro.
            proPlanBtn.style.display = isPro ? 'none' : 'flex';
        }

        // 3. Update Welcome Screen
        const welcomeMessage = document.getElementById('welcome-message');
        const welcomeAvatar = document.getElementById('welcome-avatar');

        if (welcomeMessage) {
            if (user) {
                const name = user.full_name || "User";
                welcomeMessage.innerHTML = isPro ?
                    `Welcome back, ${name} <span class="welcome-pro-tag">PRO</span>` :
                    `Welcome back, ${name}`;

                if (welcomeAvatar) {
                    if (user.avatar_url && user.avatar_url.length > 50) {
                        welcomeAvatar.style.display = 'block';
                        welcomeAvatar.querySelector('img').src = user.avatar_url;
                        if (isPro) {
                            welcomeAvatar.classList.add('pro-border-rainbow');
                        } else {
                            welcomeAvatar.classList.remove('pro-border-rainbow');
                        }
                    } else {
                        welcomeAvatar.style.display = 'none';
                    }
                }
            } else {
                welcomeMessage.innerText = 'Where should we begin?';
                if (welcomeAvatar) {
                    welcomeAvatar.style.display = 'none';
                    welcomeAvatar.classList.remove('pro-border-rainbow');
                }
            }
        }
        // 4. Update Settings Button Visibility
        const settingsTrigger = document.getElementById('settings-trigger');
        if (settingsTrigger) {
            settingsTrigger.style.display = user ? 'flex' : 'none';
        }
    }

    // Check login state on load
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
        try {
            const user = JSON.parse(storedUser);
            updateUserInterface(user);
        } catch (e) {
            console.error("Error parsing user data", e);
        }
    }

    const settingsTrigger = document.getElementById('settings-trigger');
    if (settingsTrigger) {
        settingsTrigger.addEventListener('click', (e) => {
            e.stopPropagation();
            if (userMenu) {
                const isVisible = userMenu.style.display === 'block';
                userMenu.style.display = isVisible ? 'none' : 'block';
            }
        });
    }

    if (authTriggerBtns.length > 0) {
        authTriggerBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const currentUser = localStorage.getItem('user');

                if (currentUser) {
                    // Mobile fix: If sidebar is collapsed and user clicks top profile, open sidebar
                    if (window.innerWidth <= 768 && sidebar.classList.contains('collapsed')) {
                        toggleSidebar(true);
                    }

                    // Toggle User Menu
                    if (userMenu) {
                        const isVisible = userMenu.style.display === 'block';
                        userMenu.style.display = isVisible ? 'none' : 'block';
                    }
                } else {
                    openAuthModal();
                }
            });
        });
    }

    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            localStorage.removeItem('access_token');
            localStorage.removeItem('user');
            updateUserInterface(null);
            if (userMenu) userMenu.style.display = 'none';
        });
    }

    // Change Name Logic
    const changeNameBtn = document.getElementById('change-name-btn');
    if (changeNameBtn) {
        changeNameBtn.addEventListener('click', () => {
            if (userMenu) userMenu.style.display = 'none';

            const storedUser = localStorage.getItem('user');
            if (!storedUser) return;

            const user = JSON.parse(storedUser);
            const currentName = user.full_name || "User";
            const newName = prompt("Enter your new name:", currentName);

            if (newName && newName.trim() !== "" && newName !== currentName) {
                const updatedName = newName.trim();

                // Update Local UI Immediately
                user.full_name = updatedName;
                localStorage.setItem('user', JSON.stringify(user));
                updateUserInterface(user);

                // Send to Backend
                fetch('/update_profile', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        user_id: user.id,
                        full_name: updatedName
                    })
                })
                    .then(res => res.json())
                    .then(data => {
                        console.log("Name updated on server:", data);
                    })
                    .catch(err => console.error("Error updating name:", err));
            }
        });
    }

    // Change Avatar Logic
    const changeAvatarBtn = document.getElementById('change-avatar-btn');
    const updateAvatarInput = document.getElementById('update-avatar-input');

    if (changeAvatarBtn && updateAvatarInput) {
        changeAvatarBtn.addEventListener('click', () => {
            updateAvatarInput.click();
            // Close menu
            if (userMenu) userMenu.style.display = 'none';
        });

        updateAvatarInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (!file) return;

            const reader = new FileReader();
            reader.onload = function (event) {
                const img = new Image();
                img.onload = function () {
                    const canvas = document.createElement('canvas');
                    const ctx = canvas.getContext('2d');

                    // Resize to thumbnail
                    const MAX_SIZE = 150; // Increased resolution slightly
                    let sourceX, sourceY, sourceWidth, sourceHeight;

                    // Calculate crop
                    if (img.width > img.height) {
                        sourceHeight = img.height;
                        sourceWidth = img.height;
                        sourceX = (img.width - img.height) / 2;
                        sourceY = 0;
                    } else {
                        sourceWidth = img.width;
                        sourceHeight = img.width;
                        sourceX = 0;
                        sourceY = (img.height - img.width) / 2;
                    }

                    canvas.width = MAX_SIZE;
                    canvas.height = MAX_SIZE;

                    // Draw cut
                    ctx.drawImage(img, sourceX, sourceY, sourceWidth, sourceHeight, 0, 0, MAX_SIZE, MAX_SIZE);

                    const dataUrl = canvas.toDataURL('image/jpeg', 0.7);

                    // Update Local UI
                    const storedUser = localStorage.getItem('user');
                    if (storedUser) {
                        const user = JSON.parse(storedUser);
                        user.avatar_url = dataUrl;
                        localStorage.setItem('user', JSON.stringify(user));
                        updateUserInterface(user);

                        // Send to Backend
                        fetch('/update_profile', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                                user_id: user.id,
                                avatar_url: dataUrl
                            })
                        }).catch(err => console.error("Error updating profile:", err));
                    }
                };
                img.src = event.target.result;
            };
            reader.readAsDataURL(file);
        });
    }

    // Theme Toggle Logic
    const themeToggleBtn = document.getElementById('theme-toggle-btn');

    function applyTheme(isLight) {
        if (isLight) {
            document.body.classList.add('light-mode');
            if (themeToggleBtn) {
                themeToggleBtn.querySelector('span').innerText = 'Dark Mode';
                // Optionally update icon here if you want to swap sun/moon
            }
        } else {
            document.body.classList.remove('light-mode');
            if (themeToggleBtn) {
                themeToggleBtn.querySelector('span').innerText = 'Light Mode';
            }
        }
    }

    // Check saved theme
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'light') {
        applyTheme(true);
    }

    if (themeToggleBtn) {
        themeToggleBtn.addEventListener('click', () => {
            const isLight = document.body.classList.toggle('light-mode');
            localStorage.setItem('theme', isLight ? 'light' : 'dark');
            applyTheme(isLight);
            // Close menu
            if (userMenu) userMenu.style.display = 'none';
        });
    }

    // Close menu when clicking outside
    window.addEventListener('click', (e) => {
        // If click is NOT inside sidebar footer or button
        if (!e.target.closest('.sidebar-footer') && userMenu && userMenu.style.display === 'block') {
            userMenu.style.display = 'none';
        }
    });

    if (closeAuthBtn) {
        closeAuthBtn.addEventListener('click', closeAuthModal);
    }

    // Close on click outside
    window.addEventListener('click', (e) => {
        if (e.target === authModal) {
            closeAuthModal();
        }
    });

    if (toggleAuthModeBtn) {
        toggleAuthModeBtn.addEventListener('click', () => {
            isLoginMode = !isLoginMode;
            if (isLoginMode) {
                authTitle.innerText = 'Welcome Back';
                authSubtitle.innerText = 'Sign in to continue to GlobleXGPT';
                authSubmitBtn.innerText = 'Sign In';
                toggleAuthModeBtn.innerText = 'Sign up';
                if (authSwitchText.firstChild) authSwitchText.firstChild.textContent = "Don't have an account? ";
                nameGroup.style.display = 'none';
                avatarGroup.style.display = 'none';
                document.getElementById('full-name').removeAttribute('required');
            } else {
                authTitle.innerText = 'Create Account';
                authSubtitle.innerText = 'Join GlobleXGPT today';
                authSubmitBtn.innerText = 'Sign Up';
                toggleAuthModeBtn.innerText = 'Sign in';
                if (authSwitchText.firstChild) authSwitchText.firstChild.textContent = "Already have an account? ";
                nameGroup.style.display = 'flex';
                avatarGroup.style.display = 'flex';
                avatarGroup.style.flexDirection = 'column'; // Ensure vertical layout
                document.getElementById('full-name').setAttribute('required', 'true');
            }
        });
    }

    if (authForm) {
        authForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            const fullName = document.getElementById('full-name').value;
            const avatarUrl = document.getElementById('avatar-base64').value; // Get base64 string

            authMessage.innerText = 'Processing...';
            authMessage.className = 'auth-message';

            const endpoint = isLoginMode ? '/login' : '/signup';
            const payload = { email, password };
            if (!isLoginMode) {
                payload.full_name = fullName;
                payload.avatar_url = avatarUrl;
            }

            try {
                const response = await fetch(endpoint, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });

                const data = await response.json();

                if (response.ok) {
                    authMessage.innerText = data.message || 'Success!';
                    authMessage.className = 'auth-message success';

                    if (isLoginMode) {
                        // Store token
                        localStorage.setItem('access_token', data.access_token);
                        if (data.user) {
                            localStorage.setItem('user', JSON.stringify(data.user));
                            updateUserInterface(data.user);
                        }

                        setTimeout(() => {
                            closeAuthModal();
                        }, 1000);
                    } else {
                        // Signup success - usually requires email verification or auto-login
                        // If auto-login isn't implemented server-side, just tell them to check email
                    }
                } else {
                    authMessage.innerText = data.error || 'An error occurred';
                    authMessage.className = 'auth-message error';
                }
            } catch (err) {
                authMessage.innerText = 'Network error. check console.';
                authMessage.className = 'auth-message error';
                console.error(err);
            }
        });
    }

    // --- Pro Plan Modal Logic ---
    const proModal = document.getElementById('pro-modal');
    const proPlanBtn = document.getElementById('pro-plan-btn');
    const closeProBtn = document.getElementById('close-pro-btn');
    const applyPromoBtn = document.getElementById('apply-promo-btn');
    const promoCodeInput = document.getElementById('promo-code');
    const proMessage = document.getElementById('pro-message');

    if (proPlanBtn) {
        proPlanBtn.addEventListener('click', () => {
            if (userMenu) userMenu.style.display = 'none';
            proModal.classList.remove('hidden');
            proMessage.innerText = '';
            proMessage.className = 'auth-message';
        });
    }

    // Header Pro button (always visible)
    const headerProBtn = document.getElementById('header-pro-btn');
    if (headerProBtn) {
        headerProBtn.addEventListener('click', () => {
            proModal.classList.remove('hidden');
            proMessage.innerText = '';
            proMessage.className = 'auth-message';
        });
    }

    if (closeProBtn) {
        closeProBtn.addEventListener('click', () => {
            proModal.classList.add('hidden');
        });
    }

    window.addEventListener('click', (e) => {
        if (e.target === proModal) {
            proModal.classList.add('hidden');
        }
    });


    // --- Promo Code System with Admin Control ---
    const ADMIN_SECRET_CODE = 'Abinav_9009';

    // Initialize default promo code if not set
    if (!localStorage.getItem('active_promo_code')) {
        localStorage.setItem('active_promo_code', 'HimanshuFree');
    }

    if (applyPromoBtn) {
        applyPromoBtn.addEventListener('click', () => {
            const code = promoCodeInput.value.trim();
            const activePromoCode = localStorage.getItem('active_promo_code') || 'HimanshuFree';

            if (code === activePromoCode) {
                proMessage.innerText = 'Promo code applied! You are now a PRO member.';
                proMessage.className = 'auth-message success';

                const storedUser = localStorage.getItem('user');
                localStorage.setItem('pro_unlocked', 'true');
                if (storedUser) {
                    const user = JSON.parse(storedUser);
                    updateUserInterface(user);
                } else {
                    // Even if not logged in, we set the flag so if they log in it persists
                    // Or just call UI update to show pro elements if possible
                    updateUserInterface(null);
                }

                setTimeout(() => {
                    proModal.classList.add('hidden');
                }, 2000);
            } else if (code === "") {
                proMessage.innerText = 'Please enter a promo code.';
                proMessage.className = 'auth-message error';
            } else {
                proMessage.innerText = 'Invalid promo code. Please try again.';
                proMessage.className = 'auth-message error';
            }
        });
    }

    // --- Admin: Update Promo Code ---
    const updatePromoBtn = document.getElementById('update-promo-btn');
    const secretCodeInput = document.getElementById('secret-code');
    const newPromoCodeInput = document.getElementById('new-promo-code');
    const adminMessage = document.getElementById('admin-message');

    if (updatePromoBtn) {
        updatePromoBtn.addEventListener('click', () => {
            const secretCode = secretCodeInput.value.trim();
            const newPromoCode = newPromoCodeInput.value.trim();

            // Clear previous messages
            adminMessage.innerText = '';
            adminMessage.className = 'auth-message';

            // Validation
            if (!secretCode || !newPromoCode) {
                adminMessage.innerText = 'Please fill in both fields.';
                adminMessage.className = 'auth-message error';
                return;
            }

            // Verify secret code
            if (secretCode !== ADMIN_SECRET_CODE) {
                adminMessage.innerText = '❌ Invalid secret code. Access denied.';
                adminMessage.className = 'auth-message error';

                // Clear secret code field for security
                secretCodeInput.value = '';
                return;
            }

            // Validate new promo code (basic validation)
            if (newPromoCode.length < 3) {
                adminMessage.innerText = 'Promo code must be at least 3 characters long.';
                adminMessage.className = 'auth-message error';
                return;
            }

            // Update promo code
            localStorage.setItem('active_promo_code', newPromoCode);

            adminMessage.innerText = `✅ Promo code successfully updated to: "${newPromoCode}"`;
            adminMessage.className = 'auth-message success';

            // Clear form
            secretCodeInput.value = '';
            newPromoCodeInput.value = '';

            // Log the change
            console.log(`[ADMIN] Promo code changed to: ${newPromoCode}`);
        });
    }


    // --- Payment Screenshot Preview ---
    const paymentScreenshotInput = document.getElementById('payment-screenshot');
    const screenshotPreview = document.getElementById('screenshot-preview');
    let paymentScreenshotData = null;

    if (paymentScreenshotInput) {
        paymentScreenshotInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file && file.type.startsWith('image/')) {
                const reader = new FileReader();
                reader.onload = (event) => {
                    paymentScreenshotData = event.target.result;
                    screenshotPreview.style.display = 'block';
                    screenshotPreview.querySelector('img').src = event.target.result;
                };
                reader.readAsDataURL(file);
            }
        });
    }

    // --- Submit Payment Details ---
    const submitPaymentBtn = document.getElementById('submit-payment-btn');
    if (submitPaymentBtn) {
        submitPaymentBtn.addEventListener('click', async () => {
            const name = document.getElementById('pro-name').value.trim();
            const phone = document.getElementById('pro-phone').value.trim();
            const email = document.getElementById('pro-email').value.trim();

            // Validation
            if (!name || !phone || !email) {
                proMessage.innerText = 'Please fill in all required fields.';
                proMessage.className = 'auth-message error';
                return;
            }

            if (!paymentScreenshotData) {
                proMessage.innerText = 'Please upload a payment screenshot.';
                proMessage.className = 'auth-message error';
                return;
            }

            // Email validation
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(email)) {
                proMessage.innerText = 'Please enter a valid email address.';
                proMessage.className = 'auth-message error';
                return;
            }

            // Phone validation (basic)
            const phoneRegex = /^[\d\s\+\-\(\)]+$/;
            if (!phoneRegex.test(phone) || phone.length < 10) {
                proMessage.innerText = 'Please enter a valid phone number.';
                proMessage.className = 'auth-message error';
                return;
            }

            // Show loading state
            submitPaymentBtn.disabled = true;
            submitPaymentBtn.innerText = 'Submitting...';
            proMessage.innerText = 'Processing your payment details...';
            proMessage.className = 'auth-message';

            try {
                const response = await fetch('/submit_payment', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        name: name,
                        phone: phone,
                        email: email,
                        screenshot: paymentScreenshotData,
                        amount: '₹90',
                        timestamp: new Date().toISOString()
                    })
                });

                const data = await response.json();

                if (response.ok && data.success) {
                    proMessage.innerText = 'Payment details submitted successfully! You will be contacted shortly.';
                    proMessage.className = 'auth-message success';

                    // Clear form
                    document.getElementById('pro-name').value = '';
                    document.getElementById('pro-phone').value = '';
                    document.getElementById('pro-email').value = '';
                    paymentScreenshotInput.value = '';
                    screenshotPreview.style.display = 'none';
                    paymentScreenshotData = null;

                    // Close modal after 3 seconds
                    setTimeout(() => {
                        proModal.classList.add('hidden');
                    }, 3000);
                } else {
                    proMessage.innerText = data.error || 'Failed to submit payment details. Please try again.';
                    proMessage.className = 'auth-message error';
                }
            } catch (error) {
                console.error('Payment submission error:', error);
                proMessage.innerText = 'Network error. Please check your connection and try again.';
                proMessage.className = 'auth-message error';
            } finally {
                submitPaymentBtn.disabled = false;
                submitPaymentBtn.innerText = 'Submit Payment Details';
            }
        });
    }

    // --- Download App Modal Logic ---
    const downloadModal = document.getElementById('download-modal');
    const downloadAppBtn = document.getElementById('download-app-btn');
    const closeDownloadBtn = document.getElementById('close-download-btn');
    const downloadCards = document.querySelectorAll('.download-card');

    if (downloadAppBtn) {
        downloadAppBtn.addEventListener('click', () => {
            if (userMenu) userMenu.style.display = 'none';
            downloadModal.classList.remove('hidden');
        });
    }

    if (closeDownloadBtn) {
        closeDownloadBtn.addEventListener('click', () => {
            downloadModal.classList.add('hidden');
        });
    }

    // Close modal when clicking outside
    window.addEventListener('click', (e) => {
        if (e.target === downloadModal) {
            downloadModal.classList.add('hidden');
        }
    });

    // Handle download clicks
    if (downloadCards.length > 0) {
        downloadCards.forEach(card => {
            card.addEventListener('click', async (e) => {
                e.preventDefault();
                const platform = card.getAttribute('data-platform');

                // Special handling for Web App (PWA)
                if (platform === 'web') {
                    alert('To install GlobleXGPT as a web app:\n\n1. Click the menu button (⋮) in your browser\n2. Select "Install GlobleXGPT" or "Add to Home Screen"\n3. Follow the prompts to install');
                    return;
                }

                // For other platforms, attempt download
                try {
                    const response = await fetch(`/download/${platform}`);

                    if (response.ok) {
                        // Check if it's a file download or JSON response
                        const contentType = response.headers.get('content-type');

                        if (contentType && contentType.includes('application/json')) {
                            const data = await response.json();
                            alert(data.message || `Download for ${platform} is not available yet.`);
                        } else {
                            // Trigger file download
                            const blob = await response.blob();
                            const url = window.URL.createObjectURL(blob);
                            const a = document.createElement('a');
                            a.href = url;

                            // Map extensions correctly
                            const extensions = {
                                'windows': '.zip',
                                'mac': '.dmg',
                                'android': '.apk',
                                'linux': '.AppImage',
                                'ios': '.ipa'
                            };
                            const ext = extensions[platform] || '';
                            a.download = `GlobleXGPT-${platform}${ext}`;

                            document.body.appendChild(a);
                            a.click();
                            window.URL.revokeObjectURL(url);
                            document.body.removeChild(a);

                            // Show success message
                            alert(`Download started for ${platform}!\n\nCheck your downloads folder.`);
                        }
                    } else {
                        const data = await response.json();
                        alert(data.message || `Download for ${platform} is currently unavailable.`);
                    }
                } catch (error) {
                    console.error('Download error:', error);
                    alert(`Unable to download for ${platform}.\n\nPlease contact support for assistance.`);
                }
            });
        });
    }
});
