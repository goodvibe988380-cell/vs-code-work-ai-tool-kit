// ================================
// AI TOOL KIT - JAVASCRIPT
// Advanced Interactions & Animations
// ================================

// ========== SERVICE WORKER ==========
// Disabled by request.

// ========== WAIT FOR DOM TO LOAD ==========
document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
});

// ========== MAIN INITIALIZATION ==========
function initializeApp() {
    setupNavigation();
    setupScrollAnimations();
    setupCategoryCards();
    updateCategoryCounts();
    setupSearchFunctionality();
    createParticles();
    renderHeroStats();
    setupTypingEffect();
    setupBootSequenceRemoval();
    setupPremiumMotionSystem();
    setupFavoriteButtons();
    setupToolFilters();
    setupCompare();
    setupPromptLibrary();
    setupCoursesWorkflows();
    renderFavorites();
    setupEcosystemExplorer();
}

// ========== NAVIGATION SCROLL EFFECT ==========
function setupNavigation() {
    const navLinks = document.querySelectorAll('.side-nav a[href^="#"]');
    if (!navLinks.length) return;

    const setActiveState = (id) => {
        navLinks.forEach((link) => {
            const isActive = link.getAttribute('href') === `#${id}`;
            link.classList.toggle('active', isActive);

            if (isActive) {
                link.setAttribute('aria-current', 'page');
            } else {
                link.removeAttribute('aria-current');
            }
        });
    };

    navLinks.forEach((link) => {
        link.addEventListener('click', (event) => {
            const targetId = link.getAttribute('href');
            const targetSection = document.querySelector(targetId);

            if (!targetSection) return;

            event.preventDefault();
            targetSection.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
            history.replaceState(null, '', targetId);
            setActiveState(targetSection.id);
        });
    });

    const sections = Array.from(document.querySelectorAll('main section[id], main [id]'))
        .filter((section) => section.id && section.id !== 'main-content');

    if (!sections.length) return;

    const observer = new IntersectionObserver((entries) => {
        const visibleEntry = entries
            .filter((entry) => entry.isIntersecting)
            .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

        if (visibleEntry) {
            setActiveState(visibleEntry.target.id);
        }
    }, {
        threshold: [0.2, 0.4, 0.6]
    });

    sections.forEach((section) => observer.observe(section));
    setActiveState('home');
}

// ========== SCROLL ANIMATIONS ==========
function setupScrollAnimations() {
    const observerOptions = {
        threshold: 0.2,
        rootMargin: '0px 0px -100px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
            }
        });
    }, observerOptions);
    
    // Observe all elements with slide-up class
    document.querySelectorAll('.slide-up').forEach(el => {
        observer.observe(el);
    });
}

// ========== CATEGORY CARD INTERACTIONS ==========
function setupCategoryCards() {
    const categoryCards = document.querySelectorAll('.category-card');
    let openCategoryCard = null;
    let closeTimer = null;

    const closeOpenCategory = () => {
        if (!openCategoryCard) return;
        const openContainer = openCategoryCard.querySelector('.tools-container');
        if (openContainer) {
            openContainer.classList.remove('expanded');
        }
        openCategoryCard = null;
    };

    const resetAutoClose = () => {
        if (closeTimer) clearTimeout(closeTimer);
        if (!openCategoryCard) return;
        closeTimer = setTimeout(() => {
            closeOpenCategory();
        }, 20000);
    };

    const handleOutsideClick = (event) => {
        if (!openCategoryCard) return;
        const clickedInsideCategory = event.target.closest('.category-card');
        if (!clickedInsideCategory) {
            closeOpenCategory();
        }
    };

    document.addEventListener('click', handleOutsideClick);
    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && openCategoryCard) {
            closeOpenCategory();
        }
    });

    categoryCards.forEach((card, index) => {
        card.style.animationDelay = `${index * 0.1}s`;
        card.style.setProperty('--stagger', `${index * 110}ms`);

        card.addEventListener('click', (event) => {
            const toolsContainer = card.querySelector('.tools-container');

            if (event.target.closest('.tool-card .tool-link, .tool-card .favorite-pill')) {
                closeOpenCategory();
                return;
            }

            if (openCategoryCard && openCategoryCard !== card) {
                closeOpenCategory();
            }

            if (!toolsContainer) {
                createToolsForCategory(card);
            } else {
                toolsContainer.classList.toggle('expanded');
            }

            openCategoryCard = card;
            resetAutoClose();
            createRipple(card, event);
        });

        card.addEventListener('pointerenter', () => {
            if (openCategoryCard && openCategoryCard !== card) {
                closeOpenCategory();
            }
        });
    });
}

// ========== EXPAND/COLLAPSE CATEGORY TOOLS ==========
function toggleCategoryTools(card, event) {
    const toolsContainer = card.querySelector('.tools-container');

    if (!toolsContainer) {
        createToolsForCategory(card);
    } else {
        toolsContainer.classList.toggle('expanded');
    }

    createRipple(card, event);
}

// ========== CREATE TOOLS DYNAMICALLY ==========
function createToolsForCategory(card) {
    const selectedCategory = card.querySelector('h3').textContent;
    const tools = getAllTools();

    // FIXED CATEGORY FILTER LOGIC
    const toolsData = tools.filter(tool =>
        normalizeCategory(tool.category) === normalizeCategory(selectedCategory)
    );

    const toolsContainer = document.createElement('div');
    toolsContainer.className = 'tools-container expanded';

    toolsData.forEach(tool => {
        const toolCard = document.createElement('div');
        toolCard.className = 'tool-card';
        const logo = getToolLogo(tool.name);
        const initials = getFallbackInitials(tool.name);
        toolCard.innerHTML = `
            <div class="tool-card-top">
                <div class="tool-logo-wrap">
                    <img class="tool-logo" src="${logo}" alt="${tool.name} logo" onerror="this.classList.add('is-hidden'); this.parentElement.querySelector('.tool-logo-fallback').classList.add('is-visible');">
                    <span class="tool-logo-fallback ${logo ? '' : 'is-visible'}">${initials}</span>
                </div>
                <div>
                    <h4>${tool.name}</h4>
                    <p>${tool.description}</p>
                </div>
            </div>
            <div class="tool-card-actions">
                <span class="favorite-pill" role="button" tabindex="0" aria-label="Favorite ${tool.name}">♡</span>
                <a href="${tool.link}" class="tool-link" target="_blank" rel="noopener noreferrer" onclick="event.stopPropagation()">
                    Visit website →
                </a>
            </div>
        `;
        toolsContainer.appendChild(toolCard);
    });

    card.appendChild(toolsContainer);

    // Simple fade-in for tool cards
    setTimeout(() => {
        toolsContainer.querySelectorAll('.tool-card').forEach((tool) => {
            tool.style.opacity = '1';
            tool.style.transform = 'translateY(0)';
            tool.style.transition = 'opacity 0.2s ease';
        });
    }, 10);
}

// ========== TOOL LOGOS ==========
function getToolLogo(toolName) {
    const normalized = normalizeCategory(toolName);
    const logoMap = {
        chatgpt: 'https://cdn.simpleicons.org/openai/ffffff',
        claude: 'https://cdn.simpleicons.org/anthropic/ffffff',
        gemini: 'https://cdn.simpleicons.org/google/ffffff',
        midjourney: 'https://cdn.simpleicons.org/midjourney/ffffff',
        cursor: 'https://cdn.simpleicons.org/cursor/ffffff',
        runway: 'https://cdn.simpleicons.org/runway/ffffff',
        perplexity: 'https://cdn.simpleicons.org/perplexity/ffffff',
        githubcopilot: 'https://cdn.simpleicons.org/github/ffffff',
        github: 'https://cdn.simpleicons.org/github/ffffff',
        copilot: 'https://cdn.simpleicons.org/github/ffffff',
        notion: 'https://cdn.simpleicons.org/notion/ffffff',
        elevenlabs: 'https://cdn.simpleicons.org/elevenlabs/ffffff',
        suno: 'https://cdn.simpleicons.org/suno/ffffff',
        replicate: 'https://cdn.simpleicons.org/replicate/ffffff',
        stabilityai: 'https://cdn.simpleicons.org/stabilityai/ffffff',
        canva: 'https://cdn.simpleicons.org/canva/ffffff',
        adobefirefly: 'https://cdn.simpleicons.org/adobe/ffffff',
        openrouter: 'https://cdn.simpleicons.org/openrouter/ffffff',
        groq: 'https://cdn.simpleicons.org/groq/ffffff'
    };

    return logoMap[normalized] || null;
}

function getFallbackInitials(toolName) {
    return String(toolName || '')
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0] || '')
        .join('')
        .toUpperCase() || 'AI';
}

// HELPER FUNCTION
function normalizeCategory(category) {
    return String(category || '')
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '');
}

// FIXED CATEGORY COUNT LOGIC
function updateCategoryCounts() {
    const categoryCards = document.querySelectorAll('.category-card');
    const tools = getAllTools();

    categoryCards.forEach((card) => {
        const selectedCategory = card.querySelector('h3').textContent;
        const countElement = card.querySelector('.tool-count');

        if (!countElement) return;

        const count = tools.filter(tool =>
            normalizeCategory(tool.category) === normalizeCategory(selectedCategory)
        ).length;

        countElement.textContent = `${count} Tools`;
    });
}

// ========== HERO STATS ==========
function renderHeroStats() {
    const allTools = getAllTools();
    const categoryCount = Object.keys(TOOLS_DATABASE).length;
    const newCount = allTools.filter(tool => tool.isNew).length;

    document.querySelectorAll('[data-stat]').forEach((el) => {
        const key = el.getAttribute('data-stat');
        if (key === 'tools') el.textContent = `${allTools.length.toLocaleString()}+`;
        if (key === 'categories') el.textContent = `${categoryCount.toLocaleString()}+`;
        if (key === 'tools-new') el.textContent = newCount.toLocaleString();
    });

    const statsText = document.querySelector('#hero-stats-text');
    if (statsText) {
        statsText.textContent = `${allTools.length}+ AI tools across ${categoryCount}+ categories. Find the perfect AI tool for your needs.`;
    }
}

// ========== LATEST POPULAR TOOLS (2024-2026) ==========
const latestPopularTools = [
    { name: 'Kimi K2', category: 'Chatbots', description: 'Long-context multilingual assistant model by Moonshot AI.', link: 'https://github.com/MoonshotAI/Kimi-K2' },
    { name: 'OpenRouter', category: 'App Build', description: 'Unified API router for accessing multiple frontier and open LLMs.', link: 'https://openrouter.ai' },
    { name: 'Perplexity', category: 'Research', description: 'AI answer engine with web grounding and citations.', link: 'https://www.perplexity.ai' },
    { name: 'Runway', category: 'Video Editing', description: 'Generative video suite for creation, editing, and production workflows.', link: 'https://runwayml.com' },
    { name: 'Pika', category: 'Video Editing', description: 'Fast AI video generation and edit control platform.', link: 'https://pika.art' },
    { name: 'Claude 3', category: 'Chatbots', description: 'Anthropic model family for reasoning, coding, and enterprise assistants.', link: 'https://www.anthropic.com/claude' },
    { name: 'Gemini Advanced', category: 'Google Tools', description: 'Premium Gemini experience with advanced model capabilities.', link: 'https://gemini.google.com/advanced' },
    { name: 'Grok', category: 'Chatbots', description: 'xAI conversational assistant with real-time web awareness.', link: 'https://x.ai/grok' },
    { name: 'Replit AI', category: 'Code Assistant', description: 'Cloud coding assistant for generation, debugging, and deployment.', link: 'https://replit.com/ai' },
    { name: 'Cursor', category: 'Code Assistant', description: 'AI-native code editor for large-codebase workflows.', link: 'https://www.cursor.com' },
    { name: 'Midjourney', category: 'Image Generation', description: 'High-fidelity text-to-image platform for creators.', link: 'https://www.midjourney.com' },
    { name: 'Suno', category: 'Music & Audio', description: 'Generate complete songs with vocals and arrangement from prompts.', link: 'https://suno.ai' },
    { name: 'ElevenLabs', category: 'Music & Audio', description: 'High-quality voice synthesis, dubbing, and voice cloning platform.', link: 'https://elevenlabs.io' },
    { name: 'Devin AI', category: 'Vibe Coding', description: 'Autonomous software engineering agent for multi-step coding tasks.', link: 'https://www.cognition.ai' },
    { name: 'Hugging Face', category: 'App Build', description: 'Open AI platform for models, datasets, inference APIs, and tooling.', link: 'https://huggingface.co' },
    { name: 'Replicate', category: 'App Build', description: 'Run and deploy machine learning models through simple APIs.', link: 'https://replicate.com' },
    { name: 'Stability AI', category: 'Image Generation', description: 'Provider of generative image and multimodal models and tooling.', link: 'https://stability.ai' },
    { name: 'Leonardo AI', category: 'Image Generation', description: 'AI image creation platform for assets and creative workflows.', link: 'https://leonardo.ai' },
    { name: 'Anthropic', category: 'App Build', description: 'Claude API platform focused on reliable and safe enterprise AI.', link: 'https://www.anthropic.com' },
    { name: 'Together AI', category: 'App Build', description: 'Inference and fine-tuning platform for open foundation models.', link: 'https://www.together.ai' },
    { name: 'Mistral', category: 'Chatbots', description: 'Frontier and open-weight model provider for assistant use cases.', link: 'https://mistral.ai' },
    { name: 'Cohere', category: 'App Build', description: 'Enterprise AI platform for chat, retrieval, and automation.', link: 'https://cohere.com' },
    { name: 'You.com', category: 'Research', description: 'AI-first search assistant combining retrieval and conversation.', link: 'https://you.com' },
    { name: 'Phind', category: 'Research', description: 'Developer-focused AI search engine for technical answers.', link: 'https://www.phind.com' },
    { name: 'Exa', category: 'Research', description: 'Semantic search API designed for AI agents and apps.', link: 'https://exa.ai' },
    { name: 'Genspark', category: 'Research', description: 'AI search product focused on synthesized answer experiences.', link: 'https://www.genspark.ai' },
    { name: 'Windsurf', category: 'Code Assistant', description: 'AI coding environment for multi-file refactors and edits.', link: 'https://windsurf.com' },
    { name: 'Sourcegraph Cody', category: 'Code Assistant', description: 'Context-aware coding assistant for large repositories.', link: 'https://sourcegraph.com/cody' },
    { name: 'Augment Code', category: 'Code Assistant', description: 'AI coding assistant optimized for team codebases.', link: 'https://www.augmentcode.com' },
    { name: 'Continue.dev', category: 'Code Assistant', description: 'Open-source coding assistant framework for popular IDEs.', link: 'https://www.continue.dev' },
    { name: 'Ideogram', category: 'Image Generation', description: 'Text-to-image model known for strong prompt and text rendering.', link: 'https://ideogram.ai' },
    { name: 'FLUX.1', category: 'Image Generation', description: 'State-of-the-art image model line by Black Forest Labs.', link: 'https://blackforestlabs.ai' },
    { name: 'OpenAI Sora', category: 'Video Editing', description: 'Text-to-video generation system for cinematic outputs.', link: 'https://openai.com/sora' },
    { name: 'Luma Dream Machine', category: 'Video Editing', description: 'AI video generation platform for realistic motion and scenes.', link: 'https://lumalabs.ai/dream-machine' },
    { name: 'Kling AI', category: 'Video Editing', description: 'Video generation platform focused on longer and realistic clips.', link: 'https://klingai.com' },
    { name: 'Udio', category: 'Music & Audio', description: 'Text-to-music platform for end-to-end song generation.', link: 'https://www.udio.com' },
    { name: 'Notion AI', category: 'Writing', description: 'Workspace assistant for drafting, summarizing, and planning.', link: 'https://www.notion.so/product/ai' },
    { name: 'ClickUp Brain', category: 'Writing', description: 'Productivity assistant for task summaries and workflow content.', link: 'https://clickup.com/ai' },
    { name: 'Manus AI', category: 'Vibe Coding', description: 'General-purpose autonomous agent for multi-step digital tasks.', link: 'https://manus.im' },
    { name: 'CrewAI', category: 'Vibe Coding', description: 'Framework for orchestrating collaborative multi-agent systems.', link: 'https://www.crewai.com' },
    { name: 'OpenHands', category: 'Vibe Coding', description: 'Open-source software agent project for autonomous coding.', link: 'https://github.com/All-Hands-AI/OpenHands' },
    { name: 'LangGraph', category: 'Vibe Coding', description: 'Stateful orchestration framework for complex AI agents.', link: 'https://www.langchain.com/langgraph' },
    { name: 'Llama 3.3', category: 'Chatbots', description: 'Meta open-weight model family for assistant and coding tasks.', link: 'https://ai.meta.com/llama/' },
    { name: 'DeepSeek-R1', category: 'Chatbots', description: 'Reasoning-focused open model with strong coding and math performance.', link: 'https://www.deepseek.com/' },
    { name: 'Qwen2.5', category: 'Chatbots', description: 'Multilingual open model family with strong coding capabilities.', link: 'https://qwenlm.github.io/' },
    { name: 'Gemma 2', category: 'Google Tools', description: 'Google open model family for efficient local and cloud inference.', link: 'https://ai.google.dev/gemma' },
    { name: 'Fireworks AI', category: 'App Build', description: 'High-performance model serving and inference platform.', link: 'https://fireworks.ai' },
    { name: 'GroqCloud', category: 'App Build', description: 'Low-latency inference platform on Groq hardware.', link: 'https://groq.com' },
    { name: 'NotebookLM', category: 'Research', description: 'Source-grounded AI assistant for document research workflows.', link: 'https://notebooklm.google' },
    { name: 'SciSpace', category: 'Research', description: 'AI research companion for paper discovery and understanding.', link: 'https://www.scispace.com' }
];

function normalizeToolName(name) {
    return String(name || '').toLowerCase().replace(/[^a-z0-9]/g, '');
}

function appendLatestPopularTools(toolsDatabase) {
    const existingNames = new Set();

    Object.values(toolsDatabase).forEach((tools) => {
        tools.forEach((tool) => {
            existingNames.add(normalizeToolName(tool.name));
        });
    });

    latestPopularTools.forEach((tool) => {
        const normalizedName = normalizeToolName(tool.name);

        if (!normalizedName || existingNames.has(normalizedName)) {
            return;
        }

        if (!toolsDatabase[tool.category]) {
            toolsDatabase[tool.category] = [];
        }

        toolsDatabase[tool.category].push({
            name: tool.name,
            description: tool.description,
            link: tool.link,
            isNew: true
        });
        existingNames.add(normalizedName);
    });
}

// ========== TOOLS DATABASE (single source of truth) ==========
const TOOLS_DATABASE = {
        'Image Generation': [
            { name: 'DALL-E', description: 'Create images from text descriptions', link: 'https://openai.com/dall-e' },
            { name: 'Midjourney', description: 'AI art generator for stunning visuals', link: 'https://midjourney.com' },
            { name: 'Stable Diffusion', description: 'Open-source image generation', link: 'https://stablediffusionweb.com' },
            { name: 'Adobe Firefly', description: 'Generative AI for creative tasks', link: 'https://www.adobe.com/products/firefly' },
            { name: 'Artbreeder', description: 'Create and explore AI-generated art', link: 'https://www.artbreeder.com' },
            { name: 'NightCafe', description: 'AI art creation from text', link: 'https://creator.nightcafe.studio' },
            { name: 'Leonardo.AI', description: 'AI image generation for creators', link: 'https://www.leonardo.ai' },
            { name: 'Craiyon', description: 'Free AI image generator', link: 'https://www.craiyon.com' },
            { name: 'Deep Dream Generator', description: 'Neural network art generator', link: 'https://deepdreamgenerator.com' },
            { name: 'Imagine by Magic Studio', description: 'Generate AI art instantly', link: 'https://www.magicstudio.com' },
            { name: 'Starryai', description: 'AI art generation with NFT support', link: 'https://www.starryai.com' },
            { name: 'Wombo Dream', description: 'AI art generator app', link: 'https://www.wombo.ai' },
            { name: 'Pixelcut', description: 'AI background removal and editing', link: 'https://www.pixelcut.ai' },
            { name: 'Remove.bg', description: 'Remove image backgrounds automatically', link: 'https://www.remove.bg' },
            { name: 'Upscayl', description: 'Free AI image upscaler', link: 'https://www.upscayl.org' },
            { name: 'Icons8 Upscaler', description: 'Enhance and upscale images', link: 'https://upscayl.icons8.com' },
            { name: 'Bigjpg', description: 'Lossless image enlargement', link: 'https://bigjpg.com' },
            { name: 'Let\'s Enhance', description: 'AI image upscaling and enhancement', link: 'https://www.letsenhance.io' },
            { name: 'Photoroom', description: 'AI photo editing and background removal', link: 'https://www.photoroom.com' },
            { name: 'Cleanup.pictures', description: 'Remove unwanted objects from photos', link: 'https://cleanup.pictures' }
        ],
        'Video Editing': [
            { name: 'Runway ML', description: 'AI-powered video editing suite', link: 'https://runwayml.com' },
            { name: 'Descript', description: 'Edit videos by editing text', link: 'https://descript.com' },
            { name: 'Pictory', description: 'Turn scripts into videos', link: 'https://pictory.ai' },
            { name: 'Synthesia', description: 'Create AI video avatars', link: 'https://www.synthesia.io' },
            { name: 'Opus Clip', description: 'Repurpose long videos into short clips', link: 'https://www.opusclip.com' },
            { name: 'Fliki', description: 'AI video creation from text', link: 'https://www.fliki.ai' },
            { name: 'HeyGen', description: 'AI video generator with avatars', link: 'https://www.heygen.com' },
            { name: 'Dify', description: 'Video editing with AI assistance', link: 'https://dify.co' },
            { name: 'Adobe Premiere Pro', description: 'Professional video editing with AI', link: 'https://www.adobe.com/products/premiere' }
        ],
        'Code Assistant': [
            { name: 'GitHub Copilot', description: 'AI pair programmer', link: 'https://github.com/features/copilot' },
            { name: 'Tabnine', description: 'AI code completion', link: 'https://tabnine.com' },
            { name: 'Cursor', description: 'AI-first code editor', link: 'https://cursor.sh' },
            { name: 'Codeium', description: 'Free code acceleration toolkit', link: 'https://codeium.com' },
            { name: 'ChatGPT', description: 'General AI for code help', link: 'https://chat.openai.com' },
            { name: 'Claude', description: 'AI assistant for coding', link: 'https://claude.ai' },
            { name: 'Replit Ghostwriter', description: 'AI-powered code assistant', link: 'https://replit.com' },
            { name: 'Amazon CodeWhisperer', description: 'ML-powered code recommendations', link: 'https://aws.amazon.com/codewhisperer' },
            { name: 'Kite', description: 'Advanced code completion engine', link: 'https://www.kite.com' }
        ],
        'Excel & Data': [
            { name: 'Formula Bot', description: 'Convert text to Excel formulas', link: 'https://formulabot.com' },
            { name: 'SheetAI', description: 'AI for Google Sheets', link: 'https://sheetai.app' },
            { name: 'DataRobot', description: 'Automated machine learning', link: 'https://datarobot.com' },
            { name: 'Tableau', description: 'AI-powered data visualization', link: 'https://www.tableau.com' },
            { name: 'Power BI', description: 'Business analytics with AI', link: 'https://powerbi.microsoft.com' },
            { name: 'Alteryx', description: 'Automated analytics platform', link: 'https://www.alteryx.com' },
            { name: 'MonkeyLearn', description: 'ML text analysis platform', link: 'https://monkeylearn.com' },
            { name: 'Akkio', description: 'AI predictions for spreadsheets', link: 'https://www.akkio.com' }
        ],
        'Chatbots': [
            { name: 'ChatGPT', description: 'Conversational AI assistant', link: 'https://chat.openai.com' },
            { name: 'Claude', description: 'AI assistant by Anthropic', link: 'https://claude.ai' },
            { name: 'Perplexity', description: 'AI-powered search engine', link: 'https://perplexity.ai' },
            { name: 'Bard', description: 'Google\'s conversational AI', link: 'https://bard.google.com' },
            { name: 'Gemini', description: 'Google\'s advanced AI model', link: 'https://gemini.google.com' },
            { name: 'Microsoft Copilot', description: 'AI assistant by Microsoft', link: 'https://copilot.microsoft.com' },
            { name: 'LLaMA', description: 'Open-source language model', link: 'https://www.meta.com/research/llama' },
            { name: 'Hugging Chat', description: 'Open-source chatbot', link: 'https://huggingface.co/chat' },
            { name: 'Replika', description: 'AI companion chatbot', link: 'https://replika.ai' }
        ],
        'Music & Audio': [
            { name: 'Suno', description: 'Generate music from text', link: 'https://suno.ai' },
            { name: 'AIVA', description: 'AI music composition', link: 'https://aiva.ai' },
            { name: 'Mubert', description: 'AI soundtrack generator', link: 'https://mubert.com' },
            { name: 'OpenAI Jukebox', description: 'Generate music in various genres', link: 'https://openai.com/blog/jukebox' },
            { name: 'Landr', description: 'AI music mastering service', link: 'https://www.landr.com' },
            { name: 'iZotope RX', description: 'Advanced audio restoration', link: 'https://www.izotope.com/en/products/rx' },
            { name: 'Descript', description: 'Audio editing by editing text', link: 'https://www.descript.com' },
            { name: 'ElevenLabs', description: 'AI voice generation', link: 'https://elevenlabs.io' }
        ],
        'Writing': [
            { name: 'Jasper', description: 'AI writing assistant for marketing', link: 'https://jasper.ai' },
            { name: 'Copy.ai', description: 'AI copywriting tool', link: 'https://copy.ai' },
            { name: 'Grammarly', description: 'AI grammar and writing check', link: 'https://grammarly.com' },
            { name: 'Wordtune', description: 'AI rewriting and paraphrasing', link: 'https://wordtune.com' },
            { name: 'Sudowrite', description: 'AI writing for creative fiction', link: 'https://sudowrite.com' },
            { name: 'Rytr', description: 'AI writing assistant for all use cases', link: 'https://rytr.me' },
            { name: 'QuillBot', description: 'AI paraphrasing tool', link: 'https://quillbot.com' },
            { name: 'Hemingway Editor', description: 'AI writing editor', link: 'https://www.hemingwayapp.com' },
            { name: 'Writesonic', description: 'AI content generation platform', link: 'https://writesonic.com' }
        ],
        'Research': [
            { name: 'Consensus', description: 'AI-powered research search', link: 'https://consensus.app' },
            { name: 'Elicit', description: 'AI research paper analysis', link: 'https://elicit.org' },
            { name: 'Perplexity', description: 'AI research assistant', link: 'https://perplexity.ai' },
            { name: 'Connected Papers', description: 'Research paper visualization', link: 'https://connectedpapers.com' },
            { name: 'Scite', description: 'AI scientific citation search', link: 'https://scite.ai' },
            { name: 'Semantic Scholar', description: 'AI research paper search', link: 'https://www.semanticscholar.org' },
            { name: 'Research Rabbit', description: 'AI academic paper discovery', link: 'https://www.researchrabbit.ai' },
            { name: 'PubMed', description: 'Medical research database', link: 'https://pubmed.ncbi.nlm.nih.gov' }
        ],
        'Design': [
            { name: 'Canva AI', description: 'AI-powered design editor', link: 'https://canva.com' },
            { name: 'Adobe Firefly', description: 'AI-powered generative design', link: 'https://www.adobe.com/products/firefly' },
            { name: 'Runway', description: 'AI design and video platform', link: 'https://runwayml.com' },
            { name: 'Looka', description: 'AI logo and branding generator', link: 'https://looka.com' },
            { name: 'Figma AI', description: 'AI features in Figma design tool', link: 'https://figma.com' },
            { name: 'Descript', description: 'AI design for video content', link: 'https://www.descript.com' },
            { name: 'Brandmark', description: 'AI logo design generator', link: 'https://brandmark.io' },
            { name: 'Namelix', description: 'AI business name generator', link: 'https://namelix.com' },
            { name: 'Uizard', description: 'AI UI/UX design tool', link: 'https://uizard.io' }
        ],
        'Vibe Coding': [
            { name: 'Plandex', description: 'Open source AI coding agent for large projects', link: 'https://github.com/plandex-ai/plandex' },
            { name: 'Browser-use', description: 'Make websites accessible for AI agents', link: 'https://github.com/browser-use/browser-use' },
            { name: 'Claude Flow', description: 'Agent orchestration platform for multi-agent workflows', link: 'https://github.com/ruvnet/claude-flow' },
            { name: 'Steel Browser', description: 'Browser API for AI agents and apps', link: 'https://www.steelbrowser.com' },
            { name: 'Nanobrowser', description: 'Open-source Chrome extension for AI web automation', link: 'https://github.com/nanobrowser/nanobrowser' },
            { name: 'Cowork', description: 'Turn Claude into your digital coworker', link: 'https://cowork.com' },
            { name: '1Code', description: 'Open source Cursor-like UI for Claude Code', link: 'https://github.com/1Code-AI/1Code' },
            { name: 'Tonkotsu', description: 'Manage a team of coding agents from a doc', link: 'https://www.tonkotsu.ai' },
            { name: 'Bytebot', description: 'Self-hosted AI desktop agent for computer automation', link: 'https://github.com/bytebot-ai/bytebot' },
            { name: 'Anima', description: 'Design-aware AI for modern product teams with vibe coding', link: 'https://www.animaapp.com' },
            { name: 'Logfire', description: 'AI observability platform for LLM and agent systems', link: 'https://logfire.pydantic.dev' },
            { name: 'Judge0', description: 'Sandboxed code execution system for AI agents', link: 'https://judge0.com' }
        ],
        'App Build': [
            { name: 'PWA Builder', description: 'Build Progressive Web Apps with ease using Microsoft\'s PWA Builder platform', link: 'https://www.pwabuilder.com/' },
            { name: 'Android Studio', description: 'Official IDE for Android app development with powerful tools and emulator', link: 'https://developer.android.com/studio' },
            { name: 'MIT App Inventor', description: 'Visual block-based programming for beginners to create Android apps', link: 'https://appinventor.mit.edu/' },
            { name: 'Firebase', description: 'Backend platform for building web and mobile apps with real-time database', link: 'https://firebase.google.com/' },
            { name: 'React Native', description: 'Build native mobile apps using React and JavaScript for iOS and Android', link: 'https://reactnative.dev/' }
        ],
        'Google Tools': [
            { name: 'Gemini', description: 'Google\'s advanced AI model for text, images, and multimodal tasks', link: 'https://gemini.google.com' },
            { name: 'Bard', description: 'Google\'s conversational AI assistant powered by Gemini', link: 'https://bard.google.com' },
            { name: 'Google Vertex AI', description: 'Fully managed AI platform for building and deploying ML models', link: 'https://cloud.google.com/vertex-ai' },
            { name: 'Google Cloud AI', description: 'Comprehensive AI and ML services in Google Cloud', link: 'https://cloud.google.com/solutions/ai' },
            { name: 'Google Colab', description: 'Free Jupyter notebook environment for data analysis and machine learning', link: 'https://colab.google.com' },
            { name: 'Google Cloud Vision', description: 'AI-powered image analysis and understanding', link: 'https://cloud.google.com/vision' },
            { name: 'Google Cloud NLP', description: 'Natural language processing and text analysis API', link: 'https://cloud.google.com/natural-language' },
            { name: 'Google Cloud Speech-to-Text', description: 'Convert audio to text using AI', link: 'https://cloud.google.com/speech-to-text' },
            { name: 'Google Cloud Text-to-Speech', description: 'Convert text to natural-sounding audio', link: 'https://cloud.google.com/text-to-speech' },
            { name: 'Google Cloud Translation', description: 'AI-powered language translation service', link: 'https://cloud.google.com/translate' },
            { name: 'Firebase ML Kit', description: 'Machine learning SDK for mobile apps', link: 'https://firebase.google.com/docs/ml' },
            { name: 'Google Cloud Document AI', description: 'AI for document processing and data extraction', link: 'https://cloud.google.com/document-ai' }
        ]
    };

// Append latest popular tools to the shared database
appendLatestPopularTools(TOOLS_DATABASE);

// ========== DATABASE ACCESSORS ==========
function getToolsForCategory(category) {
    return TOOLS_DATABASE[category] || [];
}

// ========== CARD TILT EFFECT ==========
function createTiltEffect(card, e) {
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    
    const rotateX = (y - centerY) / 50;
    const rotateY = (centerX - x) / 50;
    
    card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.02)`;
}

function resetTilt(card) {
    card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) scale(1)';
}

// ========== RIPPLE EFFECT ==========
function createRipple(element, e) {
    // Simplified ripple - just add a subtle background effect
    const ripple = document.createElement('span');
    const rect = element.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const x = e.clientX - rect.left - size / 2;
    const y = e.clientY - rect.top - size / 2;
    
    ripple.style.width = ripple.style.height = size + 'px';
    ripple.style.left = x + 'px';
    ripple.style.top = y + 'px';
    ripple.style.position = 'absolute';
    ripple.style.borderRadius = '50%';
    ripple.style.background = 'rgba(0, 255, 255, 0.2)';
    ripple.style.transform = 'scale(0)';
    ripple.style.animation = 'ripple 0.4s ease-out';
    ripple.style.pointerEvents = 'none';
    
    element.style.position = 'relative';
    element.style.overflow = 'hidden';
    element.appendChild(ripple);
    
    setTimeout(() => ripple.remove(), 400);
}

// Add ripple animation to CSS dynamically
const style = document.createElement('style');
style.textContent = `
    @keyframes ripple {
        to {
            transform: scale(4);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// ========== PARTICLE SYSTEM ==========
function createParticles() {
    const hero = document.querySelector('.hero');
    if (!hero) return;
    
    const particleCount = 10;
    
    for (let i = 0; i < particleCount; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.style.cssText = `
            position: absolute;
            width: ${Math.random() * 3 + 1}px;
            height: ${Math.random() * 3 + 1}px;
            background: radial-gradient(circle, rgba(0, 255, 255, 0.6), transparent);
            border-radius: 50%;
            left: ${Math.random() * 100}%;
            top: ${Math.random() * 100}%;
            animation: float ${Math.random() * 15 + 15}s linear infinite;
            opacity: ${Math.random() * 0.3 + 0.1};
            pointer-events: none;
        `;
        hero.appendChild(particle);
    }
    
    // Add subtle float animation
    const particleStyle = document.createElement('style');
    particleStyle.textContent = `
        @keyframes float {
            0%, 100% { transform: translate(0, 0); }
            50% { transform: translate(5px, -10px); }
        }
    `;
    document.head.appendChild(particleStyle);
}

// ========== SEARCH FUNCTIONALITY ==========
function setupFavoriteButtons() {
    document.addEventListener('click', (event) => {
        const favorite = event.target.closest('.favorite-pill');
        if (!favorite) return;

        event.preventDefault();
        event.stopPropagation();
        favorite.classList.toggle('is-favorited');
        favorite.setAttribute('aria-pressed', favorite.classList.contains('is-favorited'));
        favorite.textContent = favorite.classList.contains('is-favorited') ? '♥' : '♡';

        const toolName = favorite.getAttribute('data-remove') || favorite.getAttribute('aria-label')?.replace('Favorite ', '').replace('Remove ', '').replace(' from favorites', '') || '';
        if (!toolName) return;

        let favorites = getFavorites();
        const normalized = normalizeToolName(toolName);
        if (favorite.classList.contains('is-favorited')) {
            if (!favorites.some((name) => normalizeToolName(name) === normalized)) {
                favorites.push(toolName);
            }
        } else {
            favorites = favorites.filter((name) => normalizeToolName(name) !== normalized);
        }
        saveFavorites(favorites);
        renderFavorites();
    });
}

function setupToolFilters() {
    const filterContainer = document.querySelector('.filter-tabs');
    const toolList = document.querySelector('.tool-list');
    if (!filterContainer || !toolList) return;

    const buttons = Array.from(filterContainer.querySelectorAll('button'));
    const tools = getTopToolsData();
    let currentFilter = 'All';

    const renderTools = () => {
        const visibleTools = tools.filter((tool) => {
            if (currentFilter === 'All') return true;
            if (currentFilter === 'Free') return tool.tier === 'Free';
            if (currentFilter === 'Paid') return tool.tier === 'Paid';
            if (currentFilter === 'Open Source') return tool.isOpenSource;
            if (currentFilter === 'New') return tool.isNew;
            return true;
        });

        toolList.innerHTML = visibleTools.map((tool) => {
            const logo = getToolLogo(tool.name);
            const initials = getFallbackInitials(tool.name);
            const slug = slugify(tool.name);
            return `
                <a class="tool-list-item" href="${tool.link}" target="_blank" rel="noopener noreferrer" data-tool-slug="${slug}">
                    <div class="tool-card-top">
                        <div class="tool-logo-wrap">
                            <img class="tool-logo" src="${logo || ''}" alt="${tool.name} logo" onerror="this.classList.add('is-hidden'); this.parentElement.querySelector('.tool-logo-fallback').classList.add('is-visible');">
                            <span class="tool-logo-fallback ${logo ? '' : 'is-visible'}">${initials}</span>
                        </div>
                        <div>
                            <b>${tool.name}</b>
                            <span>${tool.category}</span>
                        </div>
                    </div>
                    <div class="tool-list-meta">
                        <span class="tool-pill">${tool.tier}</span>
                        <span class="favorite-pill" role="button" tabindex="0" aria-label="Favorite ${tool.name}">♡</span>
                        <em>${tool.score}</em>
                    </div>
                </a>
            `;
        }).join('');
    };

    buttons.forEach((button) => {
        button.addEventListener('click', () => {
            currentFilter = button.textContent.trim();
            buttons.forEach((btn) => btn.classList.toggle('active', btn === button));
            renderTools();
        });
    });

    renderTools();
}

// ========== TOOL COMPARISON ==========
const COMPARE_FIELDS = [
    { key: 'category', label: 'Category' },
    { key: 'description', label: 'What it does' },
    { key: 'link', label: 'Visit' }
];

function setupCompare() {
    const selects = ['#compare-a', '#compare-b', '#compare-c'].map((sel) => document.querySelector(sel));
    if (selects.some((el) => !el)) return;

    const tools = getAllTools().slice().sort((a, b) => a.name.localeCompare(b.name));

    selects.forEach((select, index) => {
        select.innerHTML = tools.map((tool, i) =>
            `<option value="${i}" ${i === index ? 'selected' : ''}>${tool.name}</option>`
        ).join('');
        select.addEventListener('change', renderCompareTable);
    });

    renderCompareTable();

    function renderCompareTable() {
        const thead = document.querySelector('.compare-table thead');
        const tbody = document.querySelector('.compare-table tbody');
        if (!thead || !tbody) return;

        const selected = selects.map((select) => tools[Number(select.value)]);

        thead.innerHTML = `
            <tr>
                <th></th>
                ${selected.map((tool) => `<th>${tool.name}</th>`).join('')}
            </tr>
        `;

        tbody.innerHTML = COMPARE_FIELDS.map((field) => {
            const cells = selected.map((tool) => {
                if (field.key === 'link') {
                    return `<td><a href="${tool.link}" target="_blank" rel="noopener noreferrer" class="result-link">Open website →</a></td>`;
                }
                return `<td>${tool[field.key] || '—'}</td>`;
            }).join('');
            return `<tr><th>${field.label}</th>${cells}</tr>`;
        }).join('');
    }
}

// ========== PROMPT LIBRARY ==========
const PROMPTS = [
    {
        title: 'Code Reviewer',
        tag: 'Coding',
        prompt: `Act as a senior software engineer doing a rigorous code review.

Analyze the code below and report on:
1. Bugs and edge cases (null inputs, empty arrays, race conditions)
2. Security vulnerabilities (injection, unsafe deserialization, secrets in logs)
3. Performance issues (N+1 queries, loops with heavy work, memory leaks)
4. Readability and maintainability (naming, duplication, function length)

For each issue, give: severity (Critical / Major / Minor), the line reference, why it matters, and a concrete fix with code example. End with a short "verdict" of whether this is safe to ship.`
    },
    {
        title: 'Content Strategist',
        tag: 'Writing',
        prompt: `Act as a senior content strategist at a fast-growing SaaS company.

Create a 30-day content calendar for {topic}. For each day provide:
- Post title (click-optimized, under 60 characters)
- Format (how-to, listicle, case study, comparison, FAQ, social poll)
- Target keyword + search intent
- Primary CTA and target funnel stage (TOFU / MOFU / BOFU)

Then suggest a distribution plan: which channels on which days, and 3 pillar pieces that can be repurposed into 10+ smaller posts.`
    },
    {
        title: 'Data Analyst',
        tag: 'Data',
        prompt: `Act as a senior data analyst. I'm sharing a dataset below.

Deliver:
1. A concise summary of the data (shape, key columns, data quality issues)
2. Top 5 trends with the numbers that support them
3. Outliers and anomalies — flag anything suspicious
4. 3 actionable business recommendations with estimated impact

Use plain language, avoid jargon, and note any assumptions you made. Suggest which visualizations would best communicate each insight.`
    },
    {
        title: 'Idea Validator',
        tag: 'Business',
        prompt: `Act as a seasoned startup mentor and investor. Evaluate my business idea honestly.

Cover: market size (TAM/SAM/SOM with rough figures), competition landscape, differentiation, unit economics, customer acquisition cost vs. lifetime value, and key risks.

Give a clear verdict: Green light / Yellow light / Red light, with 3 reasons. Then list the top 5 assumptions that, if false, would kill the idea, and how to validate them cheaply this week.`
    },
    {
        title: 'Study Buddy',
        tag: 'Learning',
        prompt: `Act as a patient tutor using the Socratic method.

Explain {concept} at three levels:
1. Beginner — everyday analogy, 5 sentences max
2. Intermediate — the core mechanism with a concrete example
3. Advanced — formal definition, edge cases, and where it breaks down

Then ask me 5 progressively harder questions one at a time (wait for my answer before the next). Finally, give me a spaced-repetition study plan for mastering this topic in 7 days.`
    },
    {
        title: 'Prompt Engineer',
        tag: 'Coding',
        prompt: `Act as an expert prompt engineer. I'll give you a prompt below.

Rewrite it to be measurably better:
1. Add a clear ROLE, TASK, CONTEXT, CONSTRAINTS, and FORMAT
2. Specify output length and structure
3. Add few-shot examples if the task benefits from them
4. Add a self-check / verification step

Show the revised prompt in a code block, then explain each change and why it improves the output. Finally, give me one version optimized for a reasoning model and one for a fast model.`
    },
    {
        title: 'Skill Builder',
        tag: 'Career',
        prompt: `Act as a career coach and curriculum designer.

I want to learn {skill} from scratch in {weeks} weeks. Design a personalized plan:
1. Week-by-week roadmap with concrete milestones and deliverables
2. Best free + paid resources for each week (courses, docs, communities)
3. 3 practice projects graded by difficulty that build a portfolio
4. How to prove proficiency: certifications, public work, or interviews
5. Common pitfalls beginners hit and how to avoid them

Tailor it to my current level: {level}. Make it specific enough that I never wonder "what should I do today?".`
    },
    {
        title: 'Resume Optimizer',
        tag: 'Career',
        prompt: `Act as a professional resume writer and hiring manager at a top tech company.

Rewrite my resume to maximize ATS pass rate and recruiter interest:
1. Rewrite each bullet using the STAR method with quantifiable impact
2. Add strong action verbs and remove weak or vague phrasing
3. Suggest a targeted headline and summary for {role}
4. Identify missing keywords from the job description and where to add them
5. Flag any red flags (gaps, jargon, formatting issues) and how to address them

Keep every change honest — do not invent experience. Return a revised resume I can paste.`
    }
];

const PROMPT_PACK_MD = `# AI Prompt Pack — Skill Development & Productivity

Ready-made prompts for skill development, coding, writing, career growth, and more.
Replace anything in {curly braces} with your own details, then paste into any AI model.

## 1. Coding
### Code Reviewer
Act as a senior software engineer doing a rigorous code review.
Analyze the code below and report on: 1) Bugs and edge cases 2) Security vulnerabilities 3) Performance issues 4) Readability. For each issue give severity (Critical/Major/Minor), the line reference, why it matters, and a concrete fix with a code example. End with a ship/no-ship verdict.

### Prompt Engineer
Act as an expert prompt engineer. Rewrite my prompt to add ROLE, TASK, CONTEXT, CONSTRAINTS, and FORMAT. Show the revised prompt in a code block, then explain each change.

## 2. Writing
### Content Strategist
Act as a senior content strategist. Create a 30-day content calendar for {topic}. For each day give: post title, format, target keyword + search intent, CTA, and funnel stage. Then suggest a distribution plan and 3 repurposable pillar pieces.

### Editor
Act as a ruthless copy editor. Rewrite my text to be clearer, shorter, and more persuasive while preserving my voice. Show a diff-style before/after and explain the 3 most important changes.

## 3. Career
### Skill Builder
Act as a career coach and curriculum designer. I want to learn {skill} from scratch in {weeks} weeks. Give a week-by-week roadmap with milestones, the best free + paid resources, 3 portfolio projects, ways to prove proficiency, and common pitfalls.

### Resume Optimizer
Act as a professional resume writer. Rewrite my resume to maximize ATS pass rate: STAR-method bullets with quantifiable impact, strong action verbs, a targeted summary for {role}, missing keywords from the job description, and flags for any red flags.

## 4. Learning
### Study Buddy
Act as a patient tutor. Explain {concept} at beginner, intermediate, and advanced levels. Then quiz me with 5 progressively harder questions, one at a time, and give a 7-day spaced-repetition plan.

### Deep Dive
Act as a research professor. Teach me {topic} through a structured lecture: history, core principles, current state of the art, open problems, and how it connects to adjacent fields.

## 5. Business
### Idea Validator
Act as a seasoned startup mentor. Evaluate my idea: market size (TAM/SAM/SOM), competition, differentiation, unit economics, CAC vs LTV, and key risks. Give a Green/Yellow/Red light verdict with 3 reasons, plus 5 falsifiable assumptions and how to test them cheaply.

### Marketing Plan
Act as a growth marketer. Build a 90-day go-to-market plan for {product}: audience segments, positioning statement, channel mix with budget split, launch sequence, and 5 metrics to track weekly.

## 6. Data & Analysis
### Data Analyst
Act as a senior data analyst. Given this dataset, give: a concise summary, top 5 trends with supporting numbers, outliers to flag, 3 actionable recommendations, and suggested visualizations.

### Report Translator
Act as an expert communicator. Convert this technical report into a one-page executive summary with: key findings, business impact, recommendations, and an appendix of the raw numbers.

## 7. General Productivity
### Meeting Prep
Act as an executive assistant. For my meeting about {topic} with {audience}, prepare: 3 goals, 5 questions to ask, 2 risks to watch for, and a concise agenda.

### Decision Maker
Act as a decision-making framework. Apply the weighted decision matrix to my options: list options, criteria, weights, scores, and a recommendation with the reasoning shown step by step.

### Learning Sprint
Act as a study planner. Break {skill} into a 5-day intensive sprint: each day a clear goal, 90 minutes of focused practice, a deliverable, and a short self-assessment.

---
Tip: Copy a section header + prompt, replace the {placeholders}, and paste into your favorite AI model.
`;

function getCustomPrompts() {
    try {
        const raw = localStorage.getItem('ai-toolkit-custom-prompts');
        return raw ? JSON.parse(raw) : [];
    } catch (e) {
        return [];
    }
}

function saveCustomPrompts(prompts) {
    localStorage.setItem('ai-toolkit-custom-prompts', JSON.stringify(prompts));
}

function escapeHtml(value) {
    return String(value || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function setupPromptLibrary() {
    const grid = document.getElementById('prompt-grid');
    const packPre = document.getElementById('prompt-pack-pre');
    const copyPackBtn = document.getElementById('copy-pack-btn');
    const downloadPackBtn = document.getElementById('download-pack-btn');
    const form = document.getElementById('prompt-add-form');

    const renderPrompts = () => {
        if (!grid) return;
        const custom = getCustomPrompts();
        const all = [...PROMPTS, ...custom];

        grid.innerHTML = all.map((item, index) => `
            <article class="prompt-card ${index >= PROMPTS.length ? 'prompt-card-custom' : ''}">
                <span class="prompt-tag">${escapeHtml(item.tag)}</span>
                <h3>${escapeHtml(item.title)}</h3>
                <p>${escapeHtml(item.prompt)}</p>
                <div class="prompt-card-actions">
                    <button class="copy-prompt-btn" type="button" data-index="${index}">Copy prompt</button>
                    ${index >= PROMPTS.length ? `<button class="delete-prompt-btn" type="button" data-index="${index}" aria-label="Delete prompt">✕</button>` : ''}
                </div>
            </article>
        `).join('');
    };

    if (packPre) {
        packPre.textContent = PROMPT_PACK_MD;
    }

    if (copyPackBtn) {
        copyPackBtn.addEventListener('click', () => {
            navigator.clipboard.writeText(PROMPT_PACK_MD).then(() => {
                copyPackBtn.textContent = 'Copied ✓';
                setTimeout(() => { copyPackBtn.textContent = 'Copy pack'; }, 1600);
            });
        });
    }

    if (downloadPackBtn) {
        downloadPackBtn.addEventListener('click', () => {
            const blob = new Blob([PROMPT_PACK_MD], { type: 'text/markdown;charset=utf-8' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'ai-toolkit-prompt-pack.md';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        });
    }

    if (grid) {
        grid.addEventListener('click', (event) => {
            const copyBtn = event.target.closest('.copy-prompt-btn');
            if (copyBtn) {
                const custom = getCustomPrompts();
                const all = [...PROMPTS, ...custom];
                const prompt = all[Number(copyBtn.dataset.index)];
                if (!prompt) return;
                navigator.clipboard.writeText(prompt.prompt).then(() => {
                    copyBtn.textContent = 'Copied ✓';
                    setTimeout(() => { copyBtn.textContent = 'Copy prompt'; }, 1600);
                });
                return;
            }

            const deleteBtn = event.target.closest('.delete-prompt-btn');
            if (deleteBtn) {
                const idx = Number(deleteBtn.dataset.index);
                let custom = getCustomPrompts();
                custom.splice(idx - PROMPTS.length, 1);
                saveCustomPrompts(custom);
                renderPrompts();
            }
        });
    }

    if (form) {
        form.addEventListener('submit', (event) => {
            event.preventDefault();
            const titleInput = document.getElementById('prompt-title');
            const tagInput = document.getElementById('prompt-tag');
            const bodyInput = document.getElementById('prompt-body');
            if (!titleInput || !tagInput || !bodyInput) return;

            const custom = getCustomPrompts();
            custom.unshift({
                title: titleInput.value.trim(),
                tag: tagInput.value.trim() || 'Custom',
                prompt: bodyInput.value.trim()
            });
            saveCustomPrompts(custom);
            renderPrompts();

            titleInput.value = '';
            tagInput.value = '';
            bodyInput.value = '';
            const submitBtn = form.querySelector('button[type="submit"]');
            if (submitBtn) {
                submitBtn.textContent = 'Saved ✓';
                setTimeout(() => { submitBtn.textContent = 'Save prompt'; }, 1600);
            }
        });
    }

    renderPrompts();
}

// ========== COURSES & WORKFLOWS ==========
const COURSES = [
    { title: 'CS50 AI', provider: 'Harvard · edX', level: 'Beginner', link: 'https://www.edx.org/course/cs50s-introduction-to-artificial-intelligence-with-python' },
    { title: 'Deep Learning Specialization', provider: 'deeplearning.ai', level: 'Intermediate', link: 'https://www.coursera.org/specializations/deep-learning' },
    { title: 'Machine Learning', provider: 'Stanford · Coursera', level: 'Beginner', link: 'https://www.coursera.org/learn/machine-learning' },
    { title: 'Prompt Engineering for Developers', provider: 'OpenAI · DeepLearning.AI', level: 'Beginner', link: 'https://www.deeplearning.ai/short-courses/chatgpt-prompt-engineering-for-developers/' },
    { title: 'Generative AI for Everyone', provider: 'DeepLearning.AI', level: 'Beginner', link: 'https://www.coursera.org/learn/generative-ai-for-everyone' },
    { title: 'Full Stack LLM', provider: 'Open Source Community', level: 'Advanced', link: 'https://fullstackllm.com' }
];

const WORKFLOWS = [
    { title: 'Image Studio', tools: ['Midjourney', 'Runway', 'ElevenLabs'], desc: 'Concept → cinematic video → voiceover for short-form content.' },
    { title: 'AI Dev Loop', tools: ['Cursor', 'GitHub Copilot', 'Perplexity'], desc: 'Plan → scaffold → code → debug with AI-assisted verification.' },
    { title: 'Research Pipeline', tools: ['Perplexity', 'NotebookLM', 'SciSpace'], desc: 'Discover sources → synthesize notes → produce a grounded brief.' },
    { title: 'Content Engine', tools: ['ChatGPT', 'Copy.ai', 'Canva'], desc: 'Ideate → draft → publish branded social posts at scale.' }
];

function renderStaticGrid(gridId, data, cardClass, renderer) {
    const grid = document.getElementById(gridId);
    if (!grid) return;
    grid.innerHTML = data.map(renderer).join('');
}

function setupCoursesWorkflows() {
    renderStaticGrid('course-grid', COURSES, 'course-card', (item) => `
        <article class="course-card">
            <h3>${item.title}</h3>
            <p class="course-meta">${item.provider}</p>
            <span class="course-level">${item.level}</span>
            <a href="${item.link}" target="_blank" rel="noopener noreferrer" class="result-link">Enroll →</a>
        </article>
    `);

    renderStaticGrid('workflow-grid', WORKFLOWS, 'workflow-card', (item) => `
        <article class="workflow-card">
            <h3>${item.title}</h3>
            <p>${item.desc}</p>
            <div class="workflow-tools">${item.tools.map((t) => `<span>${t}</span>`).join('')}</div>
        </article>
    `);
}

// ========== FAVORITES ==========
function getFavorites() {
    try {
        return JSON.parse(localStorage.getItem('ai-toolkit-favorites') || '[]');
    } catch (e) {
        return [];
    }
}

function saveFavorites(names) {
    localStorage.setItem('ai-toolkit-favorites', JSON.stringify(names));
}

function renderFavorites() {
    const grid = document.getElementById('favorites-grid');
    const empty = document.getElementById('favorites-empty');
    if (!grid) return;

    const favoriteNames = getFavorites();
    if (favoriteNames.length === 0) {
        grid.innerHTML = '';
        if (empty) empty.style.display = 'block';
        return;
    }

    if (empty) empty.style.display = 'none';

    const allTools = getAllTools();
    const favoriteTools = favoriteNames
        .map((name) => allTools.find((tool) => normalizeToolName(tool.name) === normalizeToolName(name)))
        .filter(Boolean);

    grid.innerHTML = favoriteTools.map((tool) => {
        const logo = getToolLogo(tool.name);
        const initials = getFallbackInitials(tool.name);
        return `
            <a class="tool-list-item" href="${tool.link}" target="_blank" rel="noopener noreferrer">
                <div class="tool-card-top">
                    <div class="tool-logo-wrap">
                        <img class="tool-logo" src="${logo || ''}" alt="${tool.name} logo" onerror="this.classList.add('is-hidden'); this.parentElement.querySelector('.tool-logo-fallback').classList.add('is-visible');">
                        <span class="tool-logo-fallback ${logo ? '' : 'is-visible'}">${initials}</span>
                    </div>
                    <div>
                        <b>${tool.name}</b>
                        <span>${tool.category}</span>
                    </div>
                </div>
                <div class="tool-list-meta">
                    <span class="favorite-pill is-favorited" role="button" tabindex="0" aria-label="Remove ${tool.name} from favorites" data-remove="${tool.name}">♥</span>
                </div>
            </a>
        `;
    }).join('');
}

function slugify(value) {
    return String(value || '')
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
}

function showToolSpotlight(tool) {
    const spotlight = document.getElementById('tool-spotlight');
    if (!spotlight) return;

    const logo = getToolLogo(tool.name);
    const initials = getFallbackInitials(tool.name);
    const slug = slugify(tool.name);

    spotlight.innerHTML = `
        <div class="tool-spotlight-card">
            <div class="tool-card-top">
                <div class="tool-logo-wrap">
                    <img class="tool-logo" src="${logo || ''}" alt="${tool.name} logo" onerror="this.classList.add('is-hidden'); this.parentElement.querySelector('.tool-logo-fallback').classList.add('is-visible');">
                    <span class="tool-logo-fallback ${logo ? '' : 'is-visible'}">${initials}</span>
                </div>
                <div>
                    <h3>${tool.name}</h3>
                    <p>${tool.description}</p>
                </div>
            </div>
            <div class="tool-spotlight-meta">
                <span>${tool.category}</span>
                <span>${tool.tier || 'Featured'}</span>
                <a href="${tool.link}" target="_blank" rel="noopener noreferrer">Open tool website →</a>
            </div>
        </div>
    `;
    spotlight.hidden = false;
    spotlight.classList.add('is-visible');

    document.querySelectorAll('.tool-list-item').forEach((item) => {
        item.classList.toggle('is-highlighted', item.dataset.toolSlug === slug);
    });

    document.getElementById('top-tools')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function getTopToolsData() {
    return [
        { name: 'ChatGPT', category: 'AI Chatbot', tier: 'Free', score: '98', link: 'https://chatgpt.com', isOpenSource: false, isNew: false },
        { name: 'Midjourney', category: 'Image Generator', tier: 'Paid', score: '96', link: 'https://www.midjourney.com', isOpenSource: false, isNew: false },
        { name: 'Cursor', category: 'Code Editor', tier: 'Free', score: '94', link: 'https://cursor.com', isOpenSource: false, isNew: true },
        { name: 'Runway', category: 'Video Editor', tier: 'Paid', score: '92', link: 'https://runwayml.com', isOpenSource: false, isNew: false },
        { name: 'Perplexity', category: 'Research', tier: 'Free', score: '91', link: 'https://www.perplexity.ai', isOpenSource: false, isNew: false },
        { name: 'GitHub Copilot', category: 'Code Assistant', tier: 'Paid', score: '90', link: 'https://github.com/features/copilot', isOpenSource: false, isNew: true },
        { name: 'Stable Diffusion', category: 'Image Generation', tier: 'Open Source', score: '89', link: 'https://stablediffusionweb.com', isOpenSource: true, isNew: false },
        { name: 'Llama 3.3', category: 'Open Models', tier: 'Open Source', score: '88', link: 'https://ai.meta.com/llama/', isOpenSource: true, isNew: false },
        { name: 'Claude', category: 'AI Assistant', tier: 'Free', score: '87', link: 'https://claude.ai', isOpenSource: false, isNew: false },
        { name: 'Gemini', category: 'AI Chatbot', tier: 'Free', score: '86', link: 'https://gemini.google.com', isOpenSource: false, isNew: false },
        { name: 'ElevenLabs', category: 'Music & Audio', tier: 'Free', score: '85', link: 'https://elevenlabs.io', isOpenSource: false, isNew: true },
        { name: 'Devin AI', category: 'Vibe Coding', tier: 'Paid', score: '84', link: 'https://www.cognition.ai', isOpenSource: false, isNew: true }
    ];
}

function setupSearchFunctionality() {
    const searchBtn = document.querySelector('.search-btn');
    const globalSearch = document.querySelector('.global-search input');
    const searchInput = document.querySelector('.search-input');
    const searchOverlay = document.querySelector('.search-overlay');
    const closeSearchBtn = document.querySelector('.close-search');
    const resultsContainer = document.querySelector('.search-results');

    if (!searchOverlay || !searchInput || !resultsContainer) return;

    const closeSearch = () => {
        searchOverlay.classList.remove('active');
        document.body.classList.remove('search-open');
        displaySearchResults([], resultsContainer);
    };

    const openSearch = () => {
        searchOverlay.classList.add('active');
        document.body.classList.add('search-open');
        const starterTools = getAllTools().slice(0, 6);
        displaySearchResults(starterTools, resultsContainer);
        setTimeout(() => searchInput.focus(), 50);
    };

    if (searchBtn) {
        searchBtn.addEventListener('click', openSearch);
    }

    if (globalSearch) {
        globalSearch.addEventListener('focus', openSearch);
        globalSearch.addEventListener('click', openSearch);
    }

    if (closeSearchBtn) {
        closeSearchBtn.addEventListener('click', closeSearch);
    }

    searchOverlay.addEventListener('click', (event) => {
        if (event.target === searchOverlay) {
            closeSearch();
        }
    });

    searchInput.addEventListener('input', (event) => {
        const query = event.target.value.trim();
        const allTools = getAllTools();

        if (!query) {
            displaySearchResults(getAllTools().slice(0, 6), resultsContainer);
            return;
        }

        const exactMatch = allTools.find((tool) => normalizeSearchTerm(tool.name) === normalizeSearchTerm(query));
        if (exactMatch) {
            closeSearch();
            showToolSpotlight(exactMatch);
            return;
        }

        const filtered = allTools.filter((tool) =>
            normalizeSearchTerm(tool.name).includes(normalizeSearchTerm(query)) ||
            normalizeSearchTerm(tool.description).includes(normalizeSearchTerm(query)) ||
            normalizeSearchTerm(tool.category).includes(normalizeSearchTerm(query))
        );

        displaySearchResults(filtered, resultsContainer);
    });

    searchInput.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') {
            event.preventDefault();
            closeSearch();
        }
    });

    document.addEventListener('keydown', (event) => {
        const isModifierKey = event.ctrlKey || event.metaKey;
        if (isModifierKey && event.key.toLowerCase() === 'k') {
            event.preventDefault();
            openSearch();
        }
    });
}

function normalizeSearchTerm(value) {
    return String(value || '')
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
}

function getAllTools() {
    const allTools = [];
    for (const [category, tools] of Object.entries(TOOLS_DATABASE)) {
        tools.forEach(tool => {
            allTools.push({ ...tool, category });
        });
    }
    return allTools;
}

function displaySearchResults(tools, container) {
    if (tools.length === 0) {
        container.innerHTML = `
            <div class="search-empty-state">
                <h4>Tool Not Found</h4>
                <p>We checked the app database and could not find an exact match for this request. Try the full tool name, brand, or category.</p>
                <div class="search-empty-actions">
                    <a href="https://www.google.com/search?q=${encodeURIComponent('AI tool ' + (document.querySelector('.search-input')?.value || ''))}" target="_blank" rel="noopener noreferrer" class="result-link">Search Google for this tool →</a>
                    <button class="search-browse-btn" type="button" onclick="document.querySelector('.search-overlay').classList.remove('active'); document.body.classList.remove('search-open'); document.getElementById('top-tools').scrollIntoView({behavior:'smooth', block:'start'});">Browse all tools</button>
                </div>
            </div>
        `;
        return;
    }

    container.innerHTML = tools.map(tool => {
        const logo = getToolLogo(tool.name);
        const initials = getFallbackInitials(tool.name);
        return `
            <div class="search-result-item">
                <div class="tool-card-top">
                    <div class="tool-logo-wrap">
                        <img class="tool-logo" src="${logo || ''}" alt="${tool.name} logo" onerror="this.classList.add('is-hidden'); this.parentElement.querySelector('.tool-logo-fallback').classList.add('is-visible');">
                        <span class="tool-logo-fallback ${logo ? '' : 'is-visible'}">${initials}</span>
                    </div>
                    <div class="result-header">
                        <h4>${tool.name}</h4>
                        <span class="result-category">${tool.category}</span>
                    </div>
                </div>
                <p>${tool.description}</p>
                <div class="tool-card-actions">
                    <span class="favorite-pill" role="button" tabindex="0" aria-label="Favorite ${tool.name}">♡</span>
                    <a href="${tool.link}" target="_blank" rel="noopener noreferrer" class="result-link">Visit website →</a>
                </div>
            </div>
        `;
    }).join('');
}

// ========== TYPING EFFECT FOR SUBTITLE ==========
function setupTypingEffect() {
    const subtitle = document.querySelector('.hero p');
    if (!subtitle) return;
    
    const originalText = subtitle.textContent;
    subtitle.textContent = '';
    let charIndex = 0;
    
    function type() {
        if (charIndex < originalText.length) {
            subtitle.textContent += originalText.charAt(charIndex);
            charIndex++;
            setTimeout(type, 50);
        }
    }
    
    // Start typing after page load
    setTimeout(type, 1000);
}

function setupBootSequenceRemoval() {
    const boot = document.querySelector('.boot-sequence');
    if (!boot) return;

    setTimeout(() => {
        boot.remove();
    }, 2900);
}

// ========== SCROLL PROGRESS INDICATOR ==========
window.addEventListener('scroll', () => {
    const windowHeight = document.documentElement.scrollHeight - window.innerHeight;
    const scrolled = (window.scrollY / windowHeight) * 100;
    
    // Create progress bar if doesn't exist
    let progressBar = document.querySelector('.scroll-progress');
    if (!progressBar) {
        progressBar = document.createElement('div');
        progressBar.className = 'scroll-progress';
        progressBar.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            height: 3px;
            background: linear-gradient(90deg, #00ffff, #ff00ff);
            z-index: 10001;
            transition: width 0.1s ease;
        `;
        document.body.appendChild(progressBar);
    }
    
    progressBar.style.width = scrolled + '%';
});

// ========== CONSOLE EASTER EGG ==========
console.log('%c🚀 AI Tool Kit', 'color: #00ffff; font-size: 24px; font-weight: bold;');
console.log('%cBuilt with ❤️ and AI', 'color: #ff00ff; font-size: 14px;');
console.log('%cWant to contribute? Visit github.com/yourrepo', 'color: #ffff00; font-size: 12px;');

// ========== PREMIUM MOTION SYSTEM ==========
function setupPremiumMotionSystem() {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    setupCosmicCanvas(reducedMotion);
    setupCursorSystem(reducedMotion);
    setupSceneParallax(reducedMotion);
    setupCardLightTracking(reducedMotion);
    setupMagneticControls(reducedMotion);
    setupClickSparks(reducedMotion);
    setupSearchPlaceholder();
}

function setupCosmicCanvas(reducedMotion) {
    const canvas = document.getElementById('cosmic-canvas');
    if (!canvas || reducedMotion) return;

    const ctx = canvas.getContext('2d', { alpha: true });
    const pointer = { x: window.innerWidth / 2, y: window.innerHeight / 2, active: false };
    const particles = [];
    const particleCount = Math.min(1200, Math.max(460, Math.floor(window.innerWidth * window.innerHeight / 1700)));
    let width = 0;
    let height = 0;
    let pixelRatio = 1;

    function resize() {
        pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = Math.floor(width * pixelRatio);
        canvas.height = Math.floor(height * pixelRatio);
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;
        ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    }

    function makeParticle(index) {
        const depth = Math.random();
        return {
            x: Math.random() * width,
            y: Math.random() * height,
            vx: (Math.random() - 0.5) * (0.08 + depth * 0.22),
            vy: (Math.random() - 0.5) * (0.08 + depth * 0.18),
            size: 0.45 + Math.random() * (1.9 + depth * 1.8),
            depth,
            hue: index % 5 === 0 ? 300 : index % 3 === 0 ? 58 : 184,
            pulse: Math.random() * Math.PI * 2
        };
    }

    resize();
    for (let i = 0; i < particleCount; i++) {
        particles.push(makeParticle(i));
    }

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', (event) => {
        pointer.x = event.clientX;
        pointer.y = event.clientY;
        pointer.active = true;
    }, { passive: true });
    window.addEventListener('pointerleave', () => {
        pointer.active = false;
    }, { passive: true });

    function drawNetwork() {
        const maxDistance = Math.min(135, width * 0.1);

        for (let i = 0; i < particles.length; i += 5) {
            const a = particles[i];
            for (let j = i + 5; j < particles.length; j += 13) {
                const b = particles[j];
                const dx = a.x - b.x;
                const dy = a.y - b.y;
                const distance = Math.hypot(dx, dy);

                if (distance < maxDistance) {
                    const alpha = (1 - distance / maxDistance) * 0.13 * Math.min(a.depth + b.depth, 1.4);
                    ctx.strokeStyle = `hsla(${a.hue}, 100%, 68%, ${alpha})`;
                    ctx.lineWidth = 0.5;
                    ctx.beginPath();
                    ctx.moveTo(a.x, a.y);
                    ctx.lineTo(b.x, b.y);
                    ctx.stroke();
                }
            }
        }
    }

    function animate(time) {
        ctx.clearRect(0, 0, width, height);
        const gradient = ctx.createRadialGradient(width * 0.5, height * 0.35, 0, width * 0.5, height * 0.35, Math.max(width, height) * 0.75);
        gradient.addColorStop(0, 'rgba(0, 255, 255, 0.045)');
        gradient.addColorStop(0.38, 'rgba(255, 0, 255, 0.025)');
        gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, width, height);

        for (const particle of particles) {
            const dx = particle.x - pointer.x;
            const dy = particle.y - pointer.y;
            const distance = Math.hypot(dx, dy);

            if (pointer.active && distance < 150) {
                const force = (1 - distance / 150) * 0.018;
                particle.vx += dx * force * particle.depth;
                particle.vy += dy * force * particle.depth;
            }

            particle.x += particle.vx + Math.sin(time * 0.00018 + particle.pulse) * 0.12 * particle.depth;
            particle.y += particle.vy + Math.cos(time * 0.00016 + particle.pulse) * 0.08 * particle.depth;
            particle.vx *= 0.992;
            particle.vy *= 0.992;

            if (particle.x < -20) particle.x = width + 20;
            if (particle.x > width + 20) particle.x = -20;
            if (particle.y < -20) particle.y = height + 20;
            if (particle.y > height + 20) particle.y = -20;

            const glow = 0.35 + Math.sin(time * 0.001 + particle.pulse) * 0.22;
            ctx.fillStyle = `hsla(${particle.hue}, 100%, 70%, ${0.18 + glow * 0.35})`;
            ctx.shadowBlur = 12 + particle.depth * 14;
            ctx.shadowColor = `hsla(${particle.hue}, 100%, 62%, 0.8)`;
            ctx.beginPath();
            ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.shadowBlur = 0;
        drawNetwork();
        requestAnimationFrame(animate);
    }

    requestAnimationFrame(animate);
}

function setupCursorSystem(reducedMotion) {
    const core = document.querySelector('.cursor-core');
    const ring = document.querySelector('.cursor-ring');
    if (!core || !ring || reducedMotion) return;

    const target = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const current = { x: target.x, y: target.y };

    window.addEventListener('pointermove', (event) => {
        target.x = event.clientX;
        target.y = event.clientY;
        core.style.transform = `translate3d(${target.x}px, ${target.y}px, 0)`;
        document.documentElement.style.setProperty('--cursor-x', `${target.x}px`);
        document.documentElement.style.setProperty('--cursor-y', `${target.y}px`);
    }, { passive: true });

    document.addEventListener('pointerover', (event) => {
        if (event.target.closest('a, button, .category-card, .tool-card, input')) {
            ring.classList.add('is-active');
        }
    });

    document.addEventListener('pointerout', (event) => {
        if (event.target.closest('a, button, .category-card, .tool-card, input')) {
            ring.classList.remove('is-active');
        }
    });

    function animate() {
        current.x += (target.x - current.x) * 0.18;
        current.y += (target.y - current.y) * 0.18;
        ring.style.transform = `translate3d(${current.x}px, ${current.y}px, 0)`;
        requestAnimationFrame(animate);
    }

    animate();
}

function setupSceneParallax(reducedMotion) {
    if (reducedMotion) return;

    let sceneX = 0;
    let sceneY = 0;
    let targetX = 0;
    let targetY = 0;

    window.addEventListener('pointermove', (event) => {
        targetX = (event.clientX / window.innerWidth - 0.5) * 2;
        targetY = (event.clientY / window.innerHeight - 0.5) * 2;
    }, { passive: true });

    function animate() {
        sceneX += (targetX - sceneX) * 0.08;
        sceneY += (targetY - sceneY) * 0.08;
        document.documentElement.style.setProperty('--scene-x', sceneX.toFixed(4));
        document.documentElement.style.setProperty('--scene-y', sceneY.toFixed(4));
        document.documentElement.style.setProperty('--mx', `${sceneX * 22}px`);
        document.documentElement.style.setProperty('--my', `${sceneY * 22}px`);
        requestAnimationFrame(animate);
    }

    animate();
}

function setupCardLightTracking(reducedMotion) {
    const cards = document.querySelectorAll('.category-card, .tool-card, .contact-card, .search-modal');
    if (reducedMotion) return;

    cards.forEach((card) => {
        card.addEventListener('pointermove', (event) => {
            const rect = card.getBoundingClientRect();
            const x = ((event.clientX - rect.left) / rect.width) * 100;
            const y = ((event.clientY - rect.top) / rect.height) * 100;
            const tiltX = ((event.clientX - rect.left) / rect.width - 0.5) * 7;
            const tiltY = ((event.clientY - rect.top) / rect.height - 0.5) * -7;

            card.style.setProperty('--card-x', `${x}%`);
            card.style.setProperty('--card-y', `${y}%`);
            card.style.setProperty('--tilt-x', `${tiltX.toFixed(2)}deg`);
            card.style.setProperty('--tilt-y', `${tiltY.toFixed(2)}deg`);
        }, { passive: true });

        card.addEventListener('pointerleave', () => {
            card.style.setProperty('--tilt-x', '0deg');
            card.style.setProperty('--tilt-y', '0deg');
        }, { passive: true });
    });
}

function setupMagneticControls(reducedMotion) {
    if (reducedMotion) return;

    document.querySelectorAll('.search-btn, .tool-link, .nav-links a').forEach((control) => {
        control.addEventListener('pointermove', (event) => {
            const rect = control.getBoundingClientRect();
            const x = event.clientX - rect.left - rect.width / 2;
            const y = event.clientY - rect.top - rect.height / 2;
            control.style.transform = `translate3d(${x * 0.12}px, ${y * 0.16}px, 0)`;
        }, { passive: true });

        control.addEventListener('pointerleave', () => {
            control.style.transform = '';
        }, { passive: true });
    });
}

function setupClickSparks(reducedMotion) {
    if (reducedMotion) return;

    document.addEventListener('pointerdown', (event) => {
        if (!event.target.closest('button, a, .category-card, input')) return;

        for (let i = 0; i < 10; i++) {
            const spark = document.createElement('span');
            const angle = (Math.PI * 2 * i) / 10;
            const distance = 22 + Math.random() * 28;
            spark.className = 'fx-spark';
            spark.style.left = `${event.clientX}px`;
            spark.style.top = `${event.clientY}px`;
            spark.style.setProperty('--tx', `${Math.cos(angle) * distance}px`);
            spark.style.setProperty('--ty', `${Math.sin(angle) * distance}px`);
            document.body.appendChild(spark);
            spark.addEventListener('animationend', () => spark.remove(), { once: true });
        }
    });
}

function setupSearchPlaceholder() {
    const input = document.querySelector('.search-input');
    if (!input) return;

    const prompts = [
        'Search AI tools by name, category, or feature...',
        'Try "video", "agent", "research", or "music"...',
        'Find your next AI workflow upgrade...'
    ];
    let index = 0;

    setInterval(() => {
        if (document.activeElement === input || input.value) return;
        index = (index + 1) % prompts.length;
        input.setAttribute('placeholder', prompts[index]);
    }, 3200);
}


// ========== INTERACTIVE AI ECOSYSTEM ==========
function setupEcosystemExplorer() {
    const grid = document.getElementById('ecosystem-grid');
    const search = document.getElementById('ecosystem-search');
    const total = document.getElementById('ecosystem-total');
    if (!grid || !search) return;

    const groups = [
      {name:'LLM & Foundation Models',desc:'General-purpose language and multimodal models',icon:'✳',color:'#4f7cff',tools:[['OpenAI GPT','General-purpose multimodal models','https://openai.com'],['Anthropic Claude','Reasoning and assistant models','https://www.anthropic.com'],['Google Gemini','Multimodal foundation models','https://deepmind.google/technologies/gemini/'],['Meta Llama','Open-weight language models','https://www.llama.com'],['Mistral AI','Open and commercial models','https://mistral.ai'],['Cohere','Enterprise language models','https://cohere.com'],['Hugging Face','Model hub and open-source ecosystem','https://huggingface.co'],['Ollama','Run local models','https://ollama.com'],['vLLM','High-throughput model serving','https://vllm.ai']]},
      {name:'Agentic AI Frameworks',desc:'Build autonomous and tool-using agents',icon:'◈',color:'#16c784',tools:[['LangGraph','Stateful agent orchestration','https://www.langchain.com/langgraph'],['CrewAI','Multi-agent collaboration','https://www.crewai.com'],['Microsoft AutoGen','Multi-agent application framework','https://microsoft.github.io/autogen/'],['Microsoft Agent Framework','Agent development framework','https://learn.microsoft.com'],['LlamaIndex Workflows','Event-driven agent workflows','https://www.llamaindex.ai'],['AWS Strands Agents','Model-driven agent SDK','https://strandsagents.com'],['CAMEL','Multi-agent research framework','https://www.camel-ai.org'],['Agno','Agent framework and runtime','https://www.agno.com']]},
      {name:'RAG & Knowledge Retrieval',desc:'Connect models to private and external knowledge',icon:'⌕',color:'#3285ff',tools:[['LangChain','Application and retrieval framework','https://www.langchain.com'],['LlamaIndex','Data framework for LLM apps','https://www.llamaindex.ai'],['Haystack','Search and RAG pipelines','https://haystack.deepset.ai'],['DSPy','Programming language for LM pipelines','https://dspy.ai'],['RAGFlow','Open-source RAG engine','https://ragflow.io'],['GraphRAG','Knowledge-graph retrieval approach','https://microsoft.github.io/graphrag/'],['Unstructured','Document ingestion and parsing','https://unstructured.io'],['Embedchain','RAG application framework','https://github.com/embedchain/embedchain']]},
      {name:'Embedding Models',desc:'Convert text and data into vector representations',icon:'⌘',color:'#ff7438',tools:[['OpenAI Embeddings','Text embedding models','https://platform.openai.com/docs/guides/embeddings'],['Cohere Embed','Multilingual and search embeddings','https://cohere.com'],['Voyage AI','Embedding and reranking models','https://www.voyageai.com'],['Sentence Transformers','Open-source embedding models','https://www.sbert.net'],['BGE','BAAI embedding model family','https://huggingface.co/BAAI'],['Google Vertex AI Embeddings','Managed embedding models','https://cloud.google.com/vertex-ai'],['Azure OpenAI Embeddings','Managed embedding endpoints','https://azure.microsoft.com/products/ai-services/openai-service']]},
      {name:'MCP & Tool Connectivity',desc:'Connect AI assistants to services and data',icon:'⌘',color:'#a855f7',tools:[['MCP SDK','Official Model Context Protocol SDKs','https://modelcontextprotocol.io'],['FastMCP','Build MCP servers quickly','https://gofastmcp.com'],['MCP Registry','Discover MCP servers','https://registry.modelcontextprotocol.io'],['GitHub MCP Server','Repository and developer workflows','https://github.com/github/github-mcp-server'],['Slack MCP Server','Connect Slack workspaces','https://slack.com'],['PostgreSQL MCP Server','Database access through MCP','https://www.postgresql.org'],['Google Drive MCP Server','Connect Drive files','https://drive.google.com'],['Filesystem MCP Server','Local file access tools','https://modelcontextprotocol.io']]},
      {name:'AI Security & Guardrails',desc:'Protect inputs, outputs, models and agents',icon:'⬡',color:'#f04462',tools:[['NVIDIA NeMo Guardrails','Programmable conversational guardrails','https://github.com/NVIDIA/NeMo-Guardrails'],['Guardrails AI','Validate structured model outputs','https://www.guardrailsai.com'],['Microsoft Presidio','Detect and anonymize sensitive data','https://microsoft.github.io/presidio/'],['Lakera Guard','Prompt-injection and data-loss protection','https://www.lakera.ai'],['Prompt Security','AI application security','https://prompt.security'],['Protect AI','Model and supply-chain security','https://protectai.com'],['Azure AI Content Safety','Content risk detection','https://azure.microsoft.com/products/ai-services/ai-content-safety'],['AWS Bedrock Guardrails','Apply safety policies to model apps','https://aws.amazon.com/bedrock/guardrails/']]},
      {name:'Observability & Evaluation',desc:'Trace, evaluate and debug AI applications',icon:'◉',color:'#4384ff',tools:[['LangSmith','Tracing and evaluation','https://www.langchain.com/langsmith'],['Langfuse','Open-source LLM observability','https://langfuse.com'],['Arize Phoenix','Open-source AI observability','https://phoenix.arize.com'],['Weights & Biases Weave','Trace and evaluate AI apps','https://wandb.ai/site/weave/'],['TruLens','Evaluate LLM applications','https://www.trulens.org'],['Ragas','RAG evaluation framework','https://docs.ragas.io'],['Promptfoo','Test and red-team AI systems','https://www.promptfoo.dev'],['Helicone','LLM observability platform','https://helicone.ai']]},
      {name:'Memory & State',desc:'Store context across sessions and workflows',icon:'▤',color:'#18b978',tools:[['Mem0','Memory layer for AI apps','https://mem0.ai'],['Zep','Long-term memory and context','https://www.getzep.com'],['Letta','Stateful agent framework','https://www.letta.com'],['LangGraph Memory','Persistence and agent state','https://langchain-ai.github.io/langgraph/'],['Redis','In-memory data and vector search','https://redis.io'],['PostgreSQL','Relational storage and extensions','https://www.postgresql.org'],['Neo4j','Graph data and knowledge graphs','https://neo4j.com'],['Chroma','Embedding database','https://www.trychroma.com']]},
      {name:'AI Agents & SDKs',desc:'Build, deploy and manage AI agents',icon:'♟',color:'#3189ff',tools:[['OpenAI Agents SDK','Agent orchestration SDK','https://openai.github.io/openai-agents-python/'],['LangChain Agents','Tool-using agents','https://www.langchain.com'],['Pydantic AI','Typed agent framework','https://ai.pydantic.dev'],['Semantic Kernel','Enterprise AI orchestration','https://learn.microsoft.com/semantic-kernel/'],['Google ADK','Agent Development Kit','https://google.github.io/adk-docs/'],['AWS Bedrock Agents','Managed agent runtime','https://aws.amazon.com/bedrock/agents/'],['Azure AI Foundry Agent Service','Managed agent service','https://azure.microsoft.com/products/ai-foundry/']]},
      {name:'Automation & Orchestration',desc:'Connect apps, APIs and AI workflows',icon:'⚙',color:'#ef3984',tools:[['n8n','Workflow automation','https://n8n.io'],['Zapier','No-code app automation','https://zapier.com'],['Make','Visual automation platform','https://www.make.com'],['Microsoft Power Automate','Business workflow automation','https://powerautomate.microsoft.com'],['Temporal','Durable workflow orchestration','https://temporal.io'],['Apache Airflow','Data workflow scheduling','https://airflow.apache.org'],['Prefect','Workflow orchestration','https://www.prefect.io'],['Kestra','Open-source orchestration','https://kestra.io'],['Pipedream','Connect APIs and workflows','https://pipedream.com']]},
      {name:'Vector Databases & Search',desc:'Index and retrieve high-dimensional vectors',icon:'▥',color:'#10aeb7',tools:[['Pinecone','Managed vector database','https://www.pinecone.io'],['Weaviate','Vector database','https://weaviate.io'],['Qdrant','Vector search engine','https://qdrant.tech'],['Milvus','Open-source vector database','https://milvus.io'],['Chroma','Embedding database','https://www.trychroma.com'],['pgvector','Vector search for PostgreSQL','https://github.com/pgvector/pgvector'],['Elasticsearch','Search and vector retrieval','https://www.elastic.co/elasticsearch'],['Redis','Vector similarity search','https://redis.io'],['MongoDB Atlas Vector Search','Vector search in MongoDB','https://www.mongodb.com/products/platform/atlas-vector-search']]},
      {name:'Image Generation',desc:'Create and edit images with generative models',icon:'▧',color:'#a855f7',tools:[['DALL·E','OpenAI image generation','https://openai.com'],['Midjourney','Artistic image generation','https://www.midjourney.com'],['Stable Diffusion','Open image model ecosystem','https://stability.ai'],['FLUX','Image generation models','https://blackforestlabs.ai'],['Ideogram','Image generation and typography','https://ideogram.ai'],['Leonardo AI','Creative image and design tools','https://leonardo.ai'],['Adobe Firefly','Creative generative AI','https://firefly.adobe.com'],['Recraft','Vector and brand design generation','https://www.recraft.ai']]},
      {name:'Video Generation',desc:'Generate and edit video from prompts and media',icon:'▶',color:'#d946ef',tools:[['Veo','Google video generation models','https://deepmind.google/models/veo/'],['Sora','OpenAI video generation','https://openai.com/sora'],['Runway','Generative video tools','https://runwayml.com'],['Pika','AI video creation','https://pika.art'],['Luma Dream Machine','Generative video and creative tools','https://lumalabs.ai'],['Kling AI','AI video generation','https://klingai.com'],['Hailuo AI','AI video generation','https://hailuoai.video'],['Wan','Open video generation models','https://github.com/Wan-Video/Wan2.1']]},
      {name:'Music & Audio Generation',desc:'Compose music, soundtracks and audio',icon:'♫',color:'#f59e0b',tools:[['Suno','AI song generation','https://suno.com'],['Udio','AI music creation','https://udio.com'],['ElevenLabs Music','Generative music tools','https://elevenlabs.io'],['AIVA','AI music composition','https://www.aiva.ai'],['Soundraw','Royalty-aware AI music creation','https://soundraw.io'],['Mubert','AI music generation','https://mubert.com'],['Stable Audio','Audio generation models','https://stableaudio.com'],['Riffusion','Music generation experiments','https://www.riffusion.com']]},
      {name:'Voice & Speech',desc:'Text-to-speech, voice design and transcription',icon:'♬',color:'#14b8a6',tools:[['ElevenLabs','Voice generation and speech','https://elevenlabs.io'],['PlayHT','AI voice generation','https://play.ht'],['Speechify','Text-to-speech','https://speechify.com'],['Coqui TTS','Open-source text-to-speech','https://github.com/coqui-ai/TTS'],['OpenAI Audio','Speech and transcription APIs','https://platform.openai.com/docs/guides/audio'],['Azure Speech','Speech services','https://azure.microsoft.com/products/ai-services/ai-speech'],['Google Cloud TTS','Cloud text-to-speech','https://cloud.google.com/text-to-speech'],['AWS Polly','Cloud speech synthesis','https://aws.amazon.com/polly/'],['Voicemod','Voice changing and soundboard','https://www.voicemod.net']]},
      {name:'Data & Analytics',desc:'Query, transform and understand data',icon:'▥',color:'#3988f8',tools:[['Snowflake','Cloud data platform','https://www.snowflake.com'],['BigQuery','Serverless data warehouse','https://cloud.google.com/bigquery'],['Databricks','Data and AI platform','https://www.databricks.com'],['Apache Spark','Distributed data processing','https://spark.apache.org'],['Airbyte','Data integration','https://airbyte.com'],['dbt','Analytics engineering','https://www.getdbt.com'],['Trino','Distributed SQL query engine','https://trino.io'],['ClickHouse','Analytical database','https://clickhouse.com'],['Dremio','Lakehouse analytics','https://www.dremio.com']]},
      {name:'AI Development & Coding',desc:'Build software with AI coding assistants',icon:'</>',color:'#8b5cf6',tools:[['GitHub Copilot','AI coding assistant','https://github.com/features/copilot'],['Cursor','AI code editor','https://cursor.com'],['Windsurf','Agentic development environment','https://windsurf.com'],['Continue','Open-source coding assistant','https://www.continue.dev'],['Aider','AI pair programming in terminal','https://aider.chat'],['Codeium','AI coding tools','https://codeium.com'],['Replit','AI app building environment','https://replit.com'],['Tabnine','AI code completion','https://www.tabnine.com'],['Supermaven','AI code completion','https://supermaven.com']]},
      {name:'Cloud, Deployment & Hosting',desc:'Run, deploy and scale AI applications',icon:'☁',color:'#2563eb',tools:[['AWS','Cloud compute and AI services','https://aws.amazon.com'],['Google Cloud','Cloud infrastructure and Vertex AI','https://cloud.google.com'],['Microsoft Azure','Cloud and AI platform','https://azure.microsoft.com'],['Vercel','Frontend deployment platform','https://vercel.com'],['Netlify','Web deployment and edge platform','https://www.netlify.com'],['Render','Cloud application hosting','https://render.com'],['Cloudflare','Edge network and developer platform','https://www.cloudflare.com'],['Hugging Face Spaces','Host ML demos and apps','https://huggingface.co/spaces'],['Replicate','Run machine learning models','https://replicate.com']]}
    ];

    const normalize = value => String(value || '').toLowerCase();
    const render = () => {
      const q = normalize(search.value).trim();
      const filtered = groups.map(group => ({...group, tools:group.tools.filter(tool => !q || normalize(group.name+' '+group.desc+' '+tool.join(' ')).includes(q))})).filter(group => !q ? true : normalize(group.name+' '+group.desc).includes(q) || group.tools.length);
      total.textContent = q ? `${filtered.length} matching categories · ${filtered.reduce((sum,g)=>sum+g.tools.length,0)} matching tools` : `${groups.length} categories · ${groups.reduce((sum,g)=>sum+g.tools.length,0)} tools to explore`;
      if (!filtered.length) { grid.innerHTML='<div class="ecosystem-empty">No matching tools found. Try another name or category.</div>'; return; }
      grid.innerHTML = filtered.map((group,index) => {
        const original = groups.findIndex(g=>g.name===group.name);
        const open = q.length>0;
        return `<article class="ecosystem-card ${open?'is-open':''}" style="--eco:${group.color};--delay:${Math.min(index,14)*45}ms">
          <button class="ecosystem-card-head" type="button" aria-expanded="${open}" aria-controls="eco-tools-${original}">
            <span class="ecosystem-icon" aria-hidden="true">${group.icon}</span>
            <span class="ecosystem-title"><strong>${group.name}</strong><small>${group.desc}</small></span>
            <span class="ecosystem-count">${group.tools.length} tools</span><span class="ecosystem-chevron" aria-hidden="true">⌄</span>
          </button>
          <div class="ecosystem-tools" id="eco-tools-${original}" ${open?'':'hidden'}>
            ${group.tools.map(tool=>`<div class="ecosystem-tool"><a href="${tool[2]}" target="_blank" rel="noopener noreferrer"><strong>${tool[0]}</strong><small>${tool[1]}</small></a></div>`).join('')}
          </div>
        </article>`;
      }).join('');
    };
    grid.addEventListener('click',event=>{
      const button=event.target.closest('.ecosystem-card-head');
      if(!button)return;
      const card=button.closest('.ecosystem-card');
      const tools=card.querySelector('.ecosystem-tools');
      const opening=tools.hidden;
      tools.hidden=!opening;
      card.classList.toggle('is-open',opening);
      button.setAttribute('aria-expanded',String(opening));
    });
    search.addEventListener('input',render);
    render();
}
