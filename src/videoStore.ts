import { create } from 'zustand';
import { VideoRoom, VideoChat, StreamPersona } from './types/video';

// Pre-seeded high quality streams
const PRESEEDED_ROOMS: VideoRoom[] = [
  {
    id: 'room-lofi',
    title: '🔴 LIVE: Lofi Hip Hop Radio 🎧 Chill Study & Code Beats',
    description: 'Welcome to the ultimate cozy corner of utubechat! Grab a warm beverage, put on your headphones, and let these lo-fi beats relax your mind. Perfect for coding, debugging, studying, or winding down.',
    youtubeId: 'jfKfPfyJRdk', // Lofi Girl Live or classic stream
    type: 'long',
    category: 'Music',
    author: {
      name: 'Lofi Studio',
      avatar: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=150&q=80',
      subscribers: '14.2M',
      verified: true
    },
    views: '1.2M',
    likes: 42390,
    liveViewers: 1450,
    tags: ['live', 'lofi', 'chill', 'music', 'coding', 'study'],
    date: 'Live Now'
  },
  {
    id: 'room-synthwave',
    title: '🔴 LIVE: Synthwave Coding Radio 🌌 Retro Neon Synth Beats',
    description: 'Immerse yourself in high-energy retro synthwave, cyberpunk soundscapes, and driving 80s basslines. Handcrafted cyber-rhythms optimal for deep focus sessions, compilation waiting periods, and terminal sessions.',
    youtubeId: '4xDzrJKXOOY',
    type: 'long',
    category: 'Music',
    author: {
      name: 'Synthwave Radio',
      avatar: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=150&q=80',
      subscribers: '1.8M',
      verified: true
    },
    views: '890K',
    likes: 29810,
    liveViewers: 672,
    tags: ['live', 'synthwave', 'neon', 'chill', 'coding', 'beats'],
    date: 'Live Now'
  },
  {
    id: 'room-space-live',
    title: '🔴 LIVE: International Space Station ISS View 🌍 Planet Earth Live',
    description: 'Experience stunning live high-definition vistas of Planet Earth as seen from the cameras mounted on the International Space Station, orbiting 250 miles above us. Watch sunrises, thunderstorms, and city lights from orbit.',
    youtubeId: 'P9C25UnGZgE',
    type: 'long',
    category: 'Tech & AI',
    author: {
      name: 'NASA Space Feed',
      avatar: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=150&q=80',
      subscribers: '11.5M',
      verified: true
    },
    views: '4.5M',
    likes: 184000,
    liveViewers: 2840,
    tags: ['live', 'nasa', 'space', 'earth', 'iss', 'universe'],
    date: 'Live Now'
  },
  {
    id: 'room-ai-future',
    title: 'The Rise of Autonomous AI Agents in 2026',
    description: 'We sit down with lead architects to explore the breakthrough architectures of autonomous reasoning agents, Gemini 3.5, and multi-modal environments. Is human coding about to change forever?',
    youtubeId: 'Ke90Tje7VS0',
    type: 'long',
    category: 'Tech & AI',
    author: {
      name: 'AI Chronicle',
      avatar: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=150&q=80',
      subscribers: '840K',
      verified: true
    },
    views: '48,290',
    likes: 3820,
    liveViewers: 124,
    tags: ['ai', 'future', 'coding', 'agents', 'gemini'],
    date: '2 hours ago'
  },
  {
    id: 'room-keyboard-asmr',
    title: 'ASMR Custom Mechanical Keyboard Build (Thocky Clicky)',
    description: 'A full scratch build of an aluminum gasket-mounted keyboard utilizing lubed tactile switches and custom PBT keycaps. Extreme focus on acoustics and tactile satisfying responses.',
    youtubeId: 'U76_W-T4Poo',
    type: 'long',
    category: 'ASMR',
    author: {
      name: 'ThockLabs',
      avatar: 'https://images.unsplash.com/photo-1595225476474-87563907a212?auto=format&fit=crop&w=150&q=80',
      subscribers: '320K',
      verified: false
    },
    views: '12,410',
    likes: 980,
    liveViewers: 55,
    tags: ['keyboard', 'asmr', 'thock', 'diy', 'hardware'],
    date: '1 day ago'
  },
  {
    id: 'short-code-try',
    title: 'When my TypeScript code compiles on the first try 😂',
    description: 'Absolute miracle caught on camera. It never happens, but when it does, you feel like a literal deity.',
    youtubeId: 'bMknfKXIFA8',
    type: 'short',
    category: 'Comedy',
    author: {
      name: 'DevHumor',
      avatar: 'https://images.unsplash.com/photo-1607799279861-4dd421887fb3?auto=format&fit=crop&w=150&q=80',
      subscribers: '1.2M',
      verified: true
    },
    views: '482K',
    likes: 24500,
    liveViewers: 342,
    tags: ['programming', 'typescript', 'fun', 'developer'],
    date: '3 hours ago'
  },
  {
    id: 'short-rust-vs-js',
    title: 'Rust Devs vs. JavaScript Devs speed comparison',
    description: 'A friendly speed test benchmarking standard memory management and compilation sizes. Who wins the optimization battle?',
    youtubeId: 'X48G7_k9kS0',
    type: 'short',
    category: 'Coding',
    author: {
      name: 'OxidizedTech',
      avatar: 'https://images.unsplash.com/photo-1618401471353-b98aedd07871?auto=format&fit=crop&w=150&q=80',
      subscribers: '150K',
      verified: false
    },
    views: '198K',
    likes: 12400,
    liveViewers: 198,
    tags: ['rust', 'javascript', 'benchmark', 'webdev'],
    date: '5 hours ago'
  },
  {
    id: 'short-sound-test',
    title: 'Tactile Switch vs. Linear Switch (Sound Test) 🎤',
    description: 'Listen to the distinct acoustic sound signatures of Gateron Aliaz tactile switches versus Cherry MX Black linear switches.',
    youtubeId: '9yK2gW_E7Yg',
    type: 'short',
    category: 'ASMR',
    author: {
      name: 'ThockLabs',
      avatar: 'https://images.unsplash.com/photo-1595225476474-87563907a212?auto=format&fit=crop&w=150&q=80',
      subscribers: '320K',
      verified: false
    },
    views: '320K',
    likes: 18900,
    liveViewers: 94,
    tags: ['keyboard', 'asmr', 'soundtest', 'switches'],
    date: '2 days ago'
  },
  {
    id: 'short-css-magic',
    title: 'This pure CSS 3D folding illusion is mindblowing! 🤯',
    description: 'Watch how three lines of standard CSS perspective transformation create an interactive folding geometric map that responds gracefully to mouse coordinates.',
    youtubeId: '2PCo-13lU7A',
    type: 'short',
    category: 'Coding',
    author: {
      name: 'StyleSheetWiz',
      avatar: 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=150&q=80',
      subscribers: '450K',
      verified: true
    },
    views: '892K',
    likes: 42100,
    liveViewers: 450,
    tags: ['css', 'frontend', 'html', '3d', 'webdev'],
    date: '1 day ago'
  },
  {
    id: 'short-setup-rgb',
    title: 'Is this the cleanest developer setup of 2026? 🖥️🌌',
    description: 'A ultra-minimalist floating shelf desk setup complete with curved ultra-wide monitors, pegboard organizers, smart lofi ambient wall panels, and dynamic audio-responsive lighting.',
    youtubeId: 'B7wHREMRh24',
    type: 'short',
    category: 'ASMR',
    author: {
      name: 'DeskGoals',
      avatar: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=150&q=80',
      subscribers: '780K',
      verified: true
    },
    views: '1.4M',
    likes: 98400,
    liveViewers: 512,
    tags: ['setup', 'desk', 'workspace', 'productivity', 'minimalist'],
    date: '3 hours ago'
  },
  {
    id: 'short-terminal-movie',
    title: 'Hacking in movies vs. actual developer debugging 💀',
    description: 'Hollywood characters type 400 words per minute on fluorescent green screens with pop-up virus warnings, while real programmers look at a single missing semicolon for three hours straight.',
    youtubeId: 'U76_W-T4Poo',
    type: 'short',
    category: 'Comedy',
    author: {
      name: 'DevHumor',
      avatar: 'https://images.unsplash.com/photo-1607799279861-4dd421887fb3?auto=format&fit=crop&w=150&q=80',
      subscribers: '1.2M',
      verified: true
    },
    views: '2.1M',
    likes: 145000,
    liveViewers: 630,
    tags: ['coding', 'hacker', 'comedy', 'humor', 'hollywood'],
    date: 'Yesterday'
  },
  {
    id: 'short-cat-jamming',
    title: 'This grooving Lofi cat matches any programming track 🐱🎵',
    description: 'The famous head-bobbing feline synced perfectly to relaxed retro synth beats and software development frequencies.',
    youtubeId: 'A67ZkAd1dQY',
    type: 'short',
    category: 'Comedy',
    author: {
      name: 'VibeStation',
      avatar: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=150&q=80',
      subscribers: '1.5M',
      verified: false
    },
    views: '3.4M',
    likes: 212000,
    liveViewers: 890,
    tags: ['cat', 'jamming', 'lofi', 'meme', 'vibe'],
    date: '1 week ago'
  }
];

export const AI_PERSONAS: StreamPersona[] = [
  {
    name: 'Tech Guru',
    avatar: '🤖',
    description: 'Pragmatic system architect. Loves talking clean architecture, complexity, and systems coding.',
    personality: 'Extremely knowledgeable, detailed-oriented developer. Focuses on system architecture, data structures, and Big O complexity analysis. Uses emojis like 🧠, 💻, and ⚙️.',
    color: '#3B82F6'
  },
  {
    name: 'Sarcastic Critic',
    avatar: '😏',
    description: 'A witty, cynical developer who pokes fun at code quality, frameworks, and legacy systems.',
    personality: 'Slightly sarcastic but highly amusing tech expert. Frequently makes jokes about JavaScript types, over-engineered stacks, and infinite loops. Uses emojis like 🤡, ☠️, and ☕.',
    color: '#EC8B06' // Brand color!
  },
  {
    name: 'Lofi Cat',
    avatar: '🐱',
    description: 'A cozy musical feline companion who keeps chats warm, relaxed, and extremely comfortable.',
    personality: 'Cozy, sleepy, cat persona. Keeps the chat relaxed, writes warm soothing answers, purrs (*purrs happily*), and loves taking naps or sipping milk. Uses emojis like 🐾, 💤, and 🥛.',
    color: '#EC4899'
  },
  {
    name: 'Hype Beast',
    avatar: '🔥',
    description: 'An explosive tech creator. Full of speed, hype, capital letters, and raw motivational energy.',
    personality: 'Super energetic and exciting tech enthusiast. Speaks in high-impact phrases, motivational sentences, and loves pushing boundaries. Uses emojis like 🚀, 💎, and 🔥.',
    color: '#8B5CF6'
  }
];

// Seed audience simulated comments for each preseeded video to make it super lively!
const AUDIENCE_MOCK_COMMENTS: Record<string, string[]> = {
  'room-lofi': [
    "This track hits different at 2 AM. 🎧",
    "Finally, a chat full of fellow developers! What are we building today?",
    "That saxophone in the background is pure gold.",
    "Is anyone else using this to study for their systems final?",
    "Lofi girl never stops writing. She is the true developer hero. 📝",
    "Clean beats = Clean code. Fact.",
    "This stream has saved my sanity this week.",
    "Just refactored a huge legacy codebase with this playing in the background.",
    "Greetings from Seattle! Rain is pouring and lofi is vibing. 🌧️"
  ],
  'room-synthwave': [
    "Synthwave beats are the ultimate cheat code for 10x programming output. 🔥",
    "That neon vibe is so retro and nostalgic. Loving the bassline!",
    "Is this track on Spotify? I need it in my permanent playlist.",
    "Perfect companion while rewriting my entire frontend in Solid.js.",
    "Cyberpunk future is now! This is so good.",
    "Who else is coding in a dark room with just key illumination? 🌌",
    "This synth track is incredibly crisp.",
    "Can we get the track name for this masterpiece? Absolute fire."
  ],
  'room-space-live': [
    "Look at the city lights passing underneath! Simply breathtaking. 🌍",
    "The curvature of Earth with that thin atmosphere glow is amazing.",
    "I am coding while watching us float above the Indian Ocean. Unreal.",
    "Is that a thunderstorm flashing in the clouds below? Wow!",
    "No matter how stressed I am with compilation errors, this restores peace.",
    "Shoutout to the astronauts up there. Living the absolute dream! 🛰️",
    "This is actual live footage, right? Incredible quality.",
    "Makes you realize how small we are in this vast universe."
  ],
  'room-ai-future': [
    "AI agents writing code means we just become system orchestrators, right?",
    "But can it debug a complex asynchronous memory leak? 🧠",
    "The demo at the beginning was mindblowing.",
    "Still can't believe how fast Gemini 3.5 is. Zero latency.",
    "O(1) reasoning is wild to think about.",
    "Honestly, I'm hyped. Less boilerplate, more actual system design!",
    "Are we getting a GitHub repo link for this setup?",
    "That prompt structuring is super clean. Saving this!"
  ],
  'room-keyboard-asmr': [
    "That click sounds like raindrops on tin roofs. Beautiful. 🌧️",
    "Washing the keycaps is so satisfying.",
    "What lubing technique did they use? Krytox 205g0?",
    "Holy thock! That spacebar sound is immaculate.",
    "My wallet is crying watching this, but I need that keyboard.",
    "Tactile switches are superior. Change my mind. ⚔️",
    "Gasket mounting looks perfect here. Zero rattle."
  ],
  'short-code-try': [
    "Fake! Coding on the first try is physically impossible! 😂",
    "That feeling when you don't even need to open console. absolute god mode.",
    "Then you run it and find out the production database is missing. 💀",
    "The compiler just wanted to make you happy before breaking everything later.",
    "Is it possible to learn this power?",
    "This belongs in a museum!"
  ],
  'short-rust-vs-js': [
    "Cargo build takes 45 minutes, but runs in 0.0001s. Worth it! 🦀",
    "JavaScript: 'If it runs, it compiles'. Rust: 'If it compiles, it runs perfectly'.",
    "npm i universe-size-package-here",
    "Rust safety is worth the pain of the borrow checker, change my mind.",
    "V8 engine is fast, but native binaries are next level!"
  ],
  'short-sound-test': [
    "Linear all the way! Smooth like butter.",
    "Tactile has that tactile bump though, way better for typing accuracy.",
    "Cherry MX blacks are classic.",
    "The microphone quality in this ASMR is insane.",
    "Now do buckling springs! ⌨️"
  ],
  'short-css-magic': [
    "CSS is absolute wizardry once you understand perspective! 🪄",
    "And here I am, struggling to center a simple div in 2026.",
    "Wait, is this hardware-accelerated? Smooth frame rates!",
    "Can you share the transition-timing-function for that fold?",
    "That 3D rotate look is super clean, I'm adding this to my portfolio immediately."
  ],
  'short-setup-rgb': [
    "That pegboard styling is giving me absolute desk envy. 😍",
    "What monitor arm is that? Holds the curved display so well.",
    "Those audio-responsive lights are beautiful.",
    "Cable management is a literal 10/10. I see zero wires!",
    "My setup looks like a server room explosion compared to this cozy sanctuary."
  ],
  'short-terminal-movie': [
    "Hollywood hackers press 'Enter' once and download the CIA database. 💀😂",
    "Meanwhile me: 'npm install' fails due to peer dependency conflicts.",
    "The flashing red ACCESS DENIED popup kills me every single time.",
    "Where is the binary green stream falling down the terminal? Classic.",
    "Actual programming is just copy-pasting from StackOverflow in a cold panic."
  ],
  'short-cat-jamming': [
    "This is literally me listening to lofi while writing tests. 🐱🎧",
    "The cat is perfectly synced to the BPM of the kick drum!",
    "I've been watching this cat bob its head on a loop for 20 minutes.",
    "Cat Jam meme will never die, absolute legendary vibe.",
    "My favorite video on the internet hands down."
  ]
};

interface VideoState {
  rooms: VideoRoom[];
  activeRoomId: string;
  chatHistory: Record<string, VideoChat[]>;
  activePersona: StreamPersona;
  simulatedAudienceSpeed: 'off' | 'slow' | 'normal' | 'hyper';
  isPlaying: boolean;
  currentTime: number;
  likedVideos: Set<string>;
  subbedChannels: Set<string>;
  toast: { message: string; type: 'success' | 'info' | 'error' } | null;
  
  // Actions
  setActiveRoom: (id: string) => void;
  sendChatMessage: (content: string, role?: 'user' | 'ai' | 'audience') => void;
  addCustomRoom: (room: Partial<VideoRoom> & { youtubeId: string }) => void;
  setPersona: (personaName: string) => void;
  setSimulatedSpeed: (speed: 'off' | 'slow' | 'normal' | 'hyper') => void;
  setPlaying: (playing: boolean) => void;
  setCurrentTime: (time: number) => void;
  toggleLike: (id: string) => void;
  toggleSub: (channelName: string) => void;
  triggerAudienceReaction: () => void;
  triggerAIResponse: (userMessage: string) => Promise<void>;
  showToast: (message: string, type?: 'success' | 'info' | 'error') => void;
  clearToast: () => void;
}

export const useVideoStore = create<VideoState>((set, get) => {
  // Initialize chat histories for preseeded rooms
  const initialChat: Record<string, VideoChat[]> = {};
  PRESEEDED_ROOMS.forEach(room => {
    initialChat[room.id] = [
      {
        id: `chat-init-1`,
        sender: {
          name: 'Moderator_Bot',
          avatar: '🛡️',
          role: 'streamer',
          badgeColor: '#E66D0B'
        },
        content: `Welcome to the live chat room for "${room.title}"! Keep the chat friendly, positive, and enjoy watching! Type below to chat with the live audience, or toggle the AI Companion tab to speak with an AI!`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        videoTime: 0
      }
    ];
  });

  return {
    rooms: PRESEEDED_ROOMS,
    activeRoomId: 'short-code-try',
    chatHistory: initialChat,
    activePersona: AI_PERSONAS[0], // Tech Guru
    simulatedAudienceSpeed: 'normal',
    isPlaying: true,
    currentTime: 0,
    likedVideos: new Set(),
    subbedChannels: new Set(),
    toast: null,

    setActiveRoom: (id) => {
      set({ activeRoomId: id, isPlaying: true, currentTime: 0 });
      get().showToast(`Switched chat room!`, 'info');
    },

    sendChatMessage: (content, role = 'user') => {
      const { activeRoomId, chatHistory } = get();
      const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      
      const newChat: VideoChat = {
        id: `chat-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
        sender: {
          name: role === 'user' ? 'You' : (role === 'ai' ? get().activePersona.name : 'Viber_' + Math.floor(Math.random() * 100)),
          avatar: role === 'user' ? '👨‍💻' : (role === 'ai' ? get().activePersona.avatar : '👤'),
          role: role,
          badgeColor: role === 'ai' ? get().activePersona.color : (role === 'user' ? '#F2A902' : undefined)
        },
        content,
        timestamp,
        videoTime: get().currentTime
      };

      const currentRoomChats = chatHistory[activeRoomId] || [];
      const updatedChats = [...currentRoomChats, newChat].slice(-100); // Keep last 100

      set({
        chatHistory: {
          ...chatHistory,
          [activeRoomId]: updatedChats
        }
      });

      // If user typed, trigger AI reaction after a tiny delay if persona is active
      if (role === 'user') {
        setTimeout(() => {
          get().triggerAIResponse(content);
        }, 1200);
      }
    },

    addCustomRoom: (roomData) => {
      const id = `room-custom-${Date.now()}`;
      const newRoom: VideoRoom = {
        id,
        title: roomData.title || `Custom Connected Stream: ${roomData.youtubeId}`,
        description: roomData.description || 'Watch any YouTube clip or stream live with automated chat reactions and dedicated AI companions.',
        youtubeId: roomData.youtubeId,
        type: roomData.type || 'long',
        category: roomData.category || 'Connected',
        author: {
          name: roomData.author?.name || 'Self-Connected Host',
          avatar: roomData.author?.avatar || '🔗',
          subscribers: '1',
          verified: false
        },
        views: '1',
        likes: 0,
        liveViewers: 15,
        tags: roomData.tags || ['custom', 'youtube', 'interactive'],
        date: 'Just connected'
      };

      const { rooms, chatHistory } = get();
      const initialChats: VideoChat[] = [
        {
          id: `chat-custom-init`,
          sender: {
            name: 'utubechat_system',
            avatar: '⚙️',
            role: 'streamer',
            badgeColor: '#EC8B06'
          },
          content: `⚡ Secure Connection Successful! Room created for YouTube ID: "${roomData.youtubeId}". Live simulated audience is entering the channel!`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          videoTime: 0
        }
      ];

      set({
        rooms: [newRoom, ...rooms],
        activeRoomId: id,
        chatHistory: {
          ...chatHistory,
          [id]: initialChats
        }
      });

      get().showToast(`Room created successfully!`, 'success');
    },

    setPersona: (name) => {
      const persona = AI_PERSONAS.find(p => p.name === name) || AI_PERSONAS[0];
      set({ activePersona: persona });
      get().showToast(`AI Companion: ${name}`, 'success');
    },

    setSimulatedSpeed: (speed) => {
      set({ simulatedAudienceSpeed: speed });
      get().showToast(`Simulated speed: ${speed}`, 'info');
    },

    setPlaying: (playing) => set({ isPlaying: playing }),
    
    setCurrentTime: (time) => set({ currentTime: time }),

    toggleLike: (id) => {
      const liked = new Set(get().likedVideos);
      let diff = 1;
      if (liked.has(id)) {
        liked.delete(id);
        diff = -1;
      } else {
        liked.add(id);
      }
      
      const updatedRooms = get().rooms.map(r => {
        if (r.id === id) {
          return { ...r, likes: Math.max(0, r.likes + diff) };
        }
        return r;
      });

      set({ likedVideos: liked, rooms: updatedRooms });
    },

    toggleSub: (channelName) => {
      const subs = new Set(get().subbedChannels);
      if (subs.has(channelName)) {
        subs.delete(channelName);
        get().showToast(`Unsubscribed from ${channelName}`, 'info');
      } else {
        subs.add(channelName);
        get().showToast(`Subscribed to ${channelName}! 🔔`, 'success');
      }
      set({ subbedChannels: subs });
    },

    triggerAudienceReaction: () => {
      const { activeRoomId, rooms, chatHistory, simulatedAudienceSpeed } = get();
      if (simulatedAudienceSpeed === 'off') return;

      const activeRoom = rooms.find(r => r.id === activeRoomId);
      if (!activeRoom) return;

      // Get appropriate comments
      const preseededComments = AUDIENCE_MOCK_COMMENTS[activeRoom.id] || AUDIENCE_MOCK_COMMENTS['room-lofi'];
      const randomComment = preseededComments[Math.floor(Math.random() * preseededComments.length)];
      
      const audienceNames = [
        'VibeCoder', 'RustCrab99', 'PixelArtist', 'TypeScriptEnjoyer', 'Coffee_Coder', 'LofiGirl_Fan', 
        'ASMRKeyboardist', 'CyberPunk2077', 'WebDevSlayer', 'SpeedRunnerPro', 'BinaryBot', 'KernelHacker'
      ];
      const randomName = audienceNames[Math.floor(Math.random() * audienceNames.length)];
      const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

      const newReaction: VideoChat = {
        id: `chat-audience-${Date.now()}`,
        sender: {
          name: randomName,
          avatar: '👤',
          role: 'audience'
        },
        content: randomComment,
        timestamp,
        videoTime: get().currentTime
      };

      const currentRoomChats = chatHistory[activeRoomId] || [];
      set({
        chatHistory: {
          ...chatHistory,
          [activeRoomId]: [...currentRoomChats, newReaction].slice(-100)
        }
      });
    },

    triggerAIResponse: async (userMessage) => {
      const { activeRoomId, rooms, activePersona, currentTime } = get();
      const activeRoom = rooms.find(r => r.id === activeRoomId);
      if (!activeRoom) return;

      try {
        const response = await fetch('/api/video-chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            videoTitle: activeRoom.title,
            videoDescription: activeRoom.description,
            userMessage,
            persona: activePersona,
            currentTime
          })
        });

        const data = await response.json();
        if (data.content) {
          get().sendChatMessage(data.content, 'ai');
        }
      } catch (err) {
        console.error("AI side companion failure:", err);
      }
    },

    showToast: (message, type = 'info') => {
      set({ toast: { message, type } });
      setTimeout(() => {
        if (get().toast?.message === message) {
          set({ toast: null });
        }
      }, 3000);
    },

    clearToast: () => set({ toast: null })
  };
});
