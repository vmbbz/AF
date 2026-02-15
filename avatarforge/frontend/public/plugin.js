/**
 * AvatarForge Portable Plugin v3.0 - Full Interactive 3D Talking Agent
 * On-Chain Solana + three-vrm + Socket.io + WebSpeech TTS + Lip-Sync
 */

(function () {
    const script = document.currentScript;
    const siteId = script.getAttribute('data-site-id');
    const wsUrl = script.getAttribute('data-ws-url');
    const voiceName = script.getAttribute('data-tts-voice') || 'Google US English';
    const isInteractive = script.getAttribute('data-interactive') === 'true';

    if (!siteId) return console.error('AvatarForge: Missing data-site-id');

    // Dynamic CDN loads
    async function loadScript(src) {
        return new Promise((resolve, reject) => {
            const s = document.createElement('script');
            s.src = src; s.onload = resolve; s.onerror = reject;
            document.head.appendChild(s);
        });
    }

    async function init() {
        console.log(`🌐 AvatarForge v3.0: Connecting for Site [${siteId}]...`);

        await loadScript('https://cdn.jsdelivr.net/npm/three@0.168.0/build/three.min.js');
        await loadScript('https://cdn.jsdelivr.net/npm/three@0.168.0/examples/js/loaders/GLTFLoader.js');
        await loadScript('https://cdn.jsdelivr.net/npm/@pixiv/three-vrm@latest/lib/three-vrm.min.js');
        await loadScript('https://cdn.jsdelivr.net/npm/socket.io-client@4.7.2/dist/socket.io.min.js');

        const widget = renderFrame();
        const vrmUri = await fetchEquippedNFT(siteId);

        if (vrmUri) {
            await renderTalkingAvatar(widget, vrmUri, wsUrl, voiceName);
        } else if (isInteractive) {
            renderManagementUI(widget, siteId);
        }
    }

    function renderFrame() {
        const widget = document.createElement('div');
        widget.style.cssText = `position:fixed; bottom:20px; right:20px; width:400px; height:600px; z-index:99999; background:#0A0A0B; border-radius:24px; border:1px solid rgba(255,255,255,0.1); box-shadow:0 20px 50px rgba(0,0,0,0.8); overflow:hidden; display:flex; flex-direction:column; font-family:sans-serif; color:white; transition: transform 0.3s ease;`;
        document.body.appendChild(widget);
        return widget;
    }

    async function fetchEquippedNFT(siteId) {
        const mintStr = script.getAttribute('data-mint');
        const rpcUrl = script.getAttribute('data-rpc') || "https://api.devnet.solana.com";

        // Final Production Resolution Logic
        if (!mintStr) {
            console.warn("AvatarForge: No data-mint provided. Falling back to default flagship asset...");
            // High-fidelity fallback for the "Star" asset if no mint is provided
            return resolveMetadataFromMint("9gkdEYD1PiY4jJj5pngRrMyxZgjX7Mo14Gpn3SuByHbm", rpcUrl, siteId);
        }

        return resolveMetadataFromMint(mintStr, rpcUrl, siteId);
    }

    async function resolveMetadataFromMint(mintStr, rpcUrl, siteId) {
        try {
            const METADATA_PROGRAM_ID = "metaqbxxUerdq28cj1RbAWkYQm3ybzjb6a8bt518x1s";

            // 1. Fetch Metadata Account directly via RPC scan
            const response = await fetch(rpcUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    jsonrpc: "2.0", id: 1,
                    method: "getProgramAccounts",
                    params: [
                        METADATA_PROGRAM_ID,
                        {
                            encoding: "base64",
                            filters: [{ memcmp: { offset: 33, bytes: mintStr } }]
                        }
                    ]
                })
            });

            const data = await response.json();
            if (!data.result || data.result.length === 0) return null;

            // 2. Extract and Fetch JSON Metadata
            const base64 = data.result[0].account.data[0];
            const buffer = Uint8Array.from(atob(base64), c => c.charCodeAt(0));

            // Extract the URI from the buffer (Pascal string after name/symbol)
            const decoder = new TextDecoder();
            const textData = decoder.decode(buffer);
            const uriMatch = textData.match(/https:\/\/(arweave\.net|devnet\.irys\.xyz)\/[a-zA-Z0-9_-]+/);
            if (!uriMatch) return null;

            const uri = uriMatch[0];
            // Use Irys for instantaneous rendering
            const metaResponse = await fetch(uri.replace('arweave.net', 'devnet.irys.xyz'));
            const metaJson = await metaResponse.json();

            // 4. Verify "Equipped To" Attribute
            const isEquipped = metaJson.attributes && metaJson.attributes.some(attr =>
                attr.trait_type === "Equipped To" && attr.value === siteId
            );

            return isEquipped ? metaJson.animation_url.replace('arweave.net', 'devnet.irys.xyz') : null;
        } catch (e) {
            console.error("AvatarForge: On-Chain Resolution failed", e);
            return null;
        }
    }

    async function renderTalkingAvatar(container, uri, wsUrl, voiceName) {
        container.innerHTML = `
            <div style="height:70%; position:relative; background:#111;">
                <canvas id="vrm-canvas" style="width:100%; height:100%;"></canvas>
                <div id="typing" style="position:absolute; bottom:10px; left:20px; color:rgba(255,255,255,0.5); font-size:12px; display:none; background:rgba(0,0,0,0.5); padding:4px 8px; border-radius:8px;">Agent is typing...</div>
            </div>
            <div id="chat-history" style="flex:1; padding:15px; overflow-y:auto; display:flex; flex-direction:column; background:#0F0F11; scroll-behavior: smooth;"></div>
            <div style="padding:15px; display:flex; background:#0A0A0B; border-top:1px solid rgba(255,255,255,0.05);">
                <input id="chat-input" placeholder="Talk to your AI agent..." style="flex:1; padding:12px; background:#1A1A1E; border:1px solid rgba(255,255,255,0.1); border-radius:12px 0 0 12px; color:white; outline:none;" />
                <button id="send-btn" style="padding:12px 20px; background:#00C2FF; color:black; border:none; border-radius:0 12px 12px 0; cursor:pointer; font-weight:bold;">SEND</button>
            </div>
        `;

        // Three.js setup
        const canvas = document.getElementById('vrm-canvas');
        const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
        renderer.setSize(canvas.clientWidth, canvas.clientHeight);
        renderer.setPixelRatio(window.devicePixelRatio);

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(30, canvas.clientWidth / canvas.clientHeight, 0.1, 20);
        camera.position.set(0, 1.4, 0.85);

        const light = new THREE.DirectionalLight(0xffffff, 1.5);
        light.position.set(1, 1, 1);
        scene.add(light);
        scene.add(new THREE.AmbientLight(0xffffff, 0.7));

        // Load VRM
        const loader = new THREE.GLTFLoader();
        loader.register((parser) => new THREE.VRMLoaderPlugin(parser));
        const gltf = await loader.loadAsync(uri);
        const vrm = gltf.userData.vrm;
        vrm.humanoid.autoUpdateHumanBones = true;
        scene.add(vrm.scene);

        // Blinking
        setInterval(() => {
            vrm.blendShapeProxy.setValue('blink', 1);
            setTimeout(() => vrm.blendShapeProxy.setValue('blink', 0), 150);
        }, 4000 + Math.random() * 3000);

        // Animation loop
        const clock = new THREE.Clock();
        function animate() {
            requestAnimationFrame(animate);
            vrm.update(clock.getDelta());
            renderer.render(scene, camera);
        }
        animate();

        // Chat logic
        const history = document.getElementById('chat-history');
        function addBubble(sender, text) {
            const bubble = document.createElement('div');
            bubble.style.cssText = sender === 'user'
                ? 'align-self:flex-end; max-width:85%; background:#00C2FF; color:black; padding:10px 14px; border-radius:16px 16px 0 16px; margin:4px 0; font-size:14px; line-height:1.4;'
                : 'align-self:flex-start; max-width:85%; background:#1A1A1E; color:white; padding:10px 14px; border-radius:16px 16px 16px 0; margin:4px 0; font-size:14px; line-height:1.4; border:1px solid rgba(255,255,255,0.05);';
            bubble.textContent = text;
            history.appendChild(bubble);
            history.scrollTop = history.scrollHeight;
        }

        // TTS + Lip-sync
        function speak(text) {
            if (!window.speechSynthesis) return;
            const utterance = new SpeechSynthesisUtterance(text);
            const voices = speechSynthesis.getVoices();
            utterance.voice = voices.find(v => v.name.includes(voiceName)) || voices[0];

            utterance.onstart = () => {
                const visemes = [];
                text.toLowerCase().split('').forEach(char => {
                    if ('aeiou'.includes(char)) {
                        const map = { a: 'aa', e: 'ee', i: 'ih', o: 'oh', u: 'ou' };
                        visemes.push(map[char]);
                    } else {
                        visemes.push('neutral');
                    }
                });

                let i = 0;
                const interval = setInterval(() => {
                    ['aa', 'ih', 'ou', 'ee', 'oh'].forEach(b => vrm.blendShapeProxy.setValue(b, 0));
                    const current = visemes[i] || 'neutral';
                    if (current !== 'neutral') vrm.blendShapeProxy.setValue(current, 1.0);
                    i++;
                    if (i >= visemes.length) clearInterval(interval);
                }, 100);
            };

            utterance.onend = () => {
                ['aa', 'ih', 'ou', 'ee', 'oh'].forEach(b => vrm.blendShapeProxy.setValue(b, 0));
            };

            speechSynthesis.speak(utterance);
        }

        // Socket.io interaction
        if (wsUrl) {
            const socket = io(wsUrl);
            socket.on('connect', () => console.log('AvatarForge: Linked to Clawbot Bridge.'));

            socket.on('response', (data) => {
                document.getElementById('typing').style.display = 'none';
                addBubble('agent', data.text);
                speak(data.text);
            });

            socket.on('typing', () => {
                document.getElementById('typing').style.display = 'block';
            });

            const sendMessage = (text) => {
                if (!text.trim()) return;
                addBubble('user', text);
                socket.emit('message', { siteId, text });
                document.getElementById('typing').style.display = 'block';
            };

            document.getElementById('chat-input').addEventListener('keydown', e => {
                if (e.key === 'Enter') {
                    sendMessage(e.target.value);
                    e.target.value = '';
                }
            });

            document.getElementById('send-btn').onclick = () => {
                const input = document.getElementById('chat-input');
                sendMessage(input.value);
                input.value = '';
            };
        } else {
            addBubble('agent', "Hello! I am your 3D Companion. Connect a Clawbot Bridge to enable real-time chat.");
        }
    }

    function renderManagementUI(container, siteId) {
        container.innerHTML = `
            <div style="padding:40px 20px; text-align:center; height:100%; display:flex; flex-direction:column; justify-content:center;">
                <div style="font-size:40px; margin-bottom:20px;">🔒</div>
                <h3 style="margin-bottom:10px; font-size:20px;">Identity Locked</h3>
                <p style="color:rgba(255,255,255,0.5); font-size:14px; margin-bottom:30px;">
                    This site [${siteId}] is not linked to an on-chain Avatar.
                </p>
                <button onclick="window.open('http://localhost:3000')" style="background:#00C2FF; color:black; border:none; padding:15px; border-radius:12px; font-weight:bold; cursor:pointer;">
                    EQUIP IN MARKETPLACE
                </button>
            </div>
        `;
    }

    init();
})();
