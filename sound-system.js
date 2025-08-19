// Simple Sound System for Milktea Shop Game

// Sound configuration
const soundConfig = {
    // Set to false to disable all sounds
    enabled: true,
    // Master volume (0.0 to 1.0)
    volume: 0.7,
    // Sound file paths
    paths: {
      make: "sounds/make.mp3",
      sell: "sounds/sell.mp3",
      buy: "sounds/buy.mp3",
      upgrade: "sounds/upgrade.mp3",
      error: "sounds/error.mp3",
      customerEnter: "sounds/customer-enter.mp3",
      customerLeave: "sounds/customer-leave.mp3",
      customerAngry: "sounds/customer-angry.mp3",
      preparationStep: "sounds/preparation-step.mp3",
      cashRegister: "sounds/cash-register.mp3",
      buttonClick: "sounds/button-click.mp3",
      ambience: "sounds/cafe-ambience.mp3",
      hardMode: "sounds/hard-mode.mp3"
    }
  };
  
  // Sound cache to avoid reloading sounds
  const soundCache = {};
  
  // Play a sound with options
  function playGameSound(soundName, options = {}) {
    // Skip if sounds are disabled
    if (!soundConfig.enabled) return;
    
    // Default options
    const volume = options.volume !== undefined ? options.volume : 1.0;
    const rate = options.rate !== undefined ? options.rate : 1.0;
    
    // Get sound path
    const soundPath = soundConfig.paths[soundName];
    if (!soundPath) return;
    
    // Create or get audio element
    let sound;
    if (soundCache[soundName]) {
      sound = soundCache[soundName];
    } else {
      sound = new Audio(soundPath);
      soundCache[soundName] = sound;
    }
    
    // Configure sound
    sound.volume = volume * soundConfig.volume;
    sound.playbackRate = rate;
    
    // Play the sound
    sound.currentTime = 0;
    sound.play().catch(e => console.log(`Error playing sound ${soundName}:`, e));
  }
  
  // Toggle sound on/off
  function toggleGameSound() {
    soundConfig.enabled = !soundConfig.enabled;
    
    // Stop ambient sound if disabled
    if (!soundConfig.enabled && soundCache.ambience) {
      soundCache.ambience.pause();
    } else if (soundConfig.enabled && soundCache.ambience) {
      soundCache.ambience.play().catch(e => console.log("Error playing ambience:", e));
    }
    
    return soundConfig.enabled;
  }
  
  // Set master volume
  function setGameSoundVolume(volume) {
    soundConfig.volume = Math.max(0, Math.min(1, volume));
    
    // Update volume of any currently loaded sounds
    for (const soundName in soundCache) {
      soundCache[soundName].volume = soundConfig.volume;
    }
  }
  
  // Play ambient sound (looping)
  function playAmbientSound() {
    if (!soundConfig.enabled) return;
    
    const soundPath = soundConfig.paths.ambience;
    if (!soundPath) return;
    
    if (!soundCache.ambience) {
      soundCache.ambience = new Audio(soundPath);
      soundCache.ambience.loop = true;
      soundCache.ambience.volume = 0.3 * soundConfig.volume;
    }
    
    soundCache.ambience.play().catch(e => console.log("Error playing ambience:", e));
  }
  
  // Initialize sound system
  function initGameSounds() {
    // Preload common sounds
    ["make", "sell", "buy", "error"].forEach(soundName => {
      const sound = new Audio(soundConfig.paths[soundName]);
      soundCache[soundName] = sound;
    });
    
    // Start ambient sound
    playAmbientSound();
  }
  
  // Add a simple sound toggle button (optional)
  function addSoundToggleButton() {
    const button = document.createElement("button");
    button.id = "sound-toggle";
    button.innerHTML = "🔊";
    button.style.position = "fixed";
    button.style.bottom = "20px";
    button.style.left = "20px";
    button.style.zIndex = "1000";
    button.style.width = "40px";
    button.style.height = "40px";
    button.style.borderRadius = "50%";
    button.style.background = "#8c5e58";
    button.style.color = "white";
    button.style.border = "none";
    button.style.cursor = "pointer";
    button.style.fontSize = "20px";
    button.style.boxShadow = "0 2px 5px rgba(0,0,0,0.2)";
    
    button.addEventListener("click", () => {
      const soundOn = toggleGameSound();
      button.innerHTML = soundOn ? "🔊" : "🔇";
    });
    
    document.body.appendChild(button);
    
    // Add volume control that appears on hover
    const volumeControl = document.createElement("div");
    volumeControl.id = "volume-control";
    volumeControl.style.position = "fixed";
    volumeControl.style.bottom = "20px";
    volumeControl.style.left = "70px";
    volumeControl.style.zIndex = "1000";
    volumeControl.style.background = "rgba(255,255,255,0.8)";
    volumeControl.style.padding = "10px";
    volumeControl.style.borderRadius = "5px";
    volumeControl.style.display = "none";
    volumeControl.style.boxShadow = "0 2px 5px rgba(0,0,0,0.2)";
    
    const slider = document.createElement("input");
    slider.type = "range";
    slider.min = "0";
    slider.max = "100";
    slider.value = soundConfig.volume * 100;
    slider.style.width = "100px";
    
    slider.addEventListener("input", (e) => {
      setGameSoundVolume(e.target.value / 100);
    });
    
    volumeControl.appendChild(slider);
    document.body.appendChild(volumeControl);
    
    // Show/hide volume control on hover
    button.addEventListener("mouseenter", () => {
      volumeControl.style.display = "block";
    });
    
    const hideVolume = () => {
      volumeControl.style.display = "none";
    };
    
    button.addEventListener("mouseleave", () => {
      setTimeout(hideVolume, 2000);
    });
    
    volumeControl.addEventListener("mouseenter", () => {
      clearTimeout(hideVolume);
    });
    
    volumeControl.addEventListener("mouseleave", hideVolume);
  }
  
  // Initialize when page loads
  window.addEventListener("load", () => {
    initGameSounds();
    addSoundToggleButton();
  });