import { useStore } from "../store";

/**
 * Returns a human-friendly description of the voice command, if matched.
 */
export const getCommandDescription = (text: string): string | undefined => {
  const t = text.toLowerCase().trim();
  if (t.includes("navigate home") || t.includes("go to home") || t.includes("go home")) {
    return "Navigate Home";
  }
  if (t.includes("open shorts") || t.includes("go to shorts")) {
    return "Open Shorts";
  }
  if (t.includes("open live") || t.includes("go to live")) {
    return "Open Live Hub";
  }
  if (t.includes("open music") || t.includes("go to music")) {
    return "Open Music App";
  }
  if (t.includes("open store") || t.includes("go to store")) {
    return "Open Store";
  }
  if (t.includes("open dashboard") || t.includes("go to dashboard")) {
    return "Open Studio Dashboard";
  }
  if (t.includes("play music") || t.includes("resume music")) {
    return "Resume Music";
  }
  if (t.includes("stop music") || t.includes("pause music")) {
    return "Pause Music";
  }
  if (t.includes("next song") || t.includes("skip song")) {
    return "Skip Song";
  }
  if (t.includes("previous song") || t.includes("back song")) {
    return "Previous Song";
  }
  if (t.includes("toggle theme") || t.includes("cycle theme") || t.includes("next theme") || (t.includes("change theme") && !t.includes("pink") && !t.includes("blue") && !t.includes("green"))) {
    return "Cycle Theme Color";
  }
  if (t.includes("theme pink") || t.includes("change theme pink")) {
    return "Apply Pink Theme";
  }
  if (t.includes("theme blue") || t.includes("change theme blue")) {
    return "Apply Blue Theme";
  }
  if (t.includes("theme green") || t.includes("change theme green")) {
    return "Apply Green Theme";
  }
  if (t.includes("add free coins") || t.includes("give me coins")) {
    return "Claim Free Coins";
  }
  return undefined;
};

/**
 * Executes a voice-to-text string. If it matches a command, executes the command action and logs it.
 * If it is standard speech, routes it to search and logs it as a text search.
 * Returns true if a command was matched and executed, false otherwise.
 */
export const executeVoiceCommandAndLog = (text: string): boolean => {
  const t = text.toLowerCase().trim();
  const store = useStore.getState();
  const { 
    setActiveTab, 
    setPlayingSong, 
    nextSong, 
    prevSong, 
    setThemeColor, 
    addCoins, 
    addToast,
    setSearchQuery,
    addVoiceHistory
  } = store;

  const desc = getCommandDescription(text);

  if (desc) {
    // Execute command actions
    if (t.includes("navigate home") || t.includes("go to home") || t.includes("go home")) {
      setActiveTab("home");
      addToast('Navigated Home via Voice Command', 'success');
    } else if (t.includes("open shorts") || t.includes("go to shorts")) {
      setActiveTab("shorts");
      addToast('Opened Shorts via Voice Command', 'success');
    } else if (t.includes("open live") || t.includes("go to live")) {
      setActiveTab("live");
      addToast('Opened Live Streams via Voice Command', 'success');
    } else if (t.includes("open music") || t.includes("go to music")) {
      setActiveTab("music");
      addToast('Opened Music App via Voice Command', 'success');
    } else if (t.includes("open store") || t.includes("go to store")) {
      setActiveTab("store");
      addToast('Opened Store via Voice Command', 'success');
    } else if (t.includes("open dashboard") || t.includes("go to dashboard")) {
      setActiveTab("dashboard");
      addToast('Opened Analytics Dashboard via Voice Command', 'success');
    } else if (t.includes("play music") || t.includes("resume music")) {
      setPlayingSong(true);
      addToast('Resumed Music Playback via Voice Command', 'success');
    } else if (t.includes("stop music") || t.includes("pause music")) {
      setPlayingSong(false);
      addToast('Paused Music Playback via Voice Command', 'success');
    } else if (t.includes("next song") || t.includes("skip song")) {
      nextSong();
      addToast('Skipped Song via Voice Command', 'success');
    } else if (t.includes("previous song") || t.includes("back song")) {
      prevSong();
      addToast('Played Previous Song via Voice Command', 'success');
    } else if (t.includes("toggle theme") || t.includes("cycle theme") || t.includes("next theme") || (t.includes("change theme") && !t.includes("pink") && !t.includes("blue") && !t.includes("green"))) {
      const themes = ["#ec4899", "#3b82f6", "#10b981", "#a855f7", "#f59e0b", "#06b6d4"];
      const current = store.themeColor;
      let nextIndex = 0;
      const idx = themes.indexOf(current);
      if (idx !== -1) {
        nextIndex = (idx + 1) % themes.length;
      }
      const nextColor = themes[nextIndex];
      setThemeColor(nextColor);
      addToast(`Cycled Theme Neon Color via Voice Command`, 'success');
    } else if (t.includes("theme pink") || t.includes("change theme pink")) {
      setThemeColor("#ec4899");
      addToast('Applied Rose Pink Theme via Voice Command', 'success');
    } else if (t.includes("theme blue") || t.includes("change theme blue")) {
      setThemeColor("#3b82f6");
      addToast('Applied Cyber Blue Theme via Voice Command', 'success');
    } else if (t.includes("theme green") || t.includes("change theme green")) {
      setThemeColor("#10b981");
      addToast('Applied Neon Green Theme via Voice Command', 'success');
    } else if (t.includes("add free coins") || t.includes("give me coins")) {
      addCoins(500);
      addToast('Claimed +500 developer points via Voice Command', 'success');
    }

    // Log command in voice history
    addVoiceHistory(text, true, desc);
    return true;
  }

  // Not a command, so it's a regular text search query!
  setSearchQuery(text);
  setActiveTab("home");
  addToast(`Searched: "${text}"`, 'success');
  addVoiceHistory(text, false, "Search Query");
  return false;
};
