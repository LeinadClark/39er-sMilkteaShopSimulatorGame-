// This file helps generate placeholder sound effects
// You can replace these with your own custom sounds later

// Function to create an AudioContext
function createAudioContext() {
    return new (window.AudioContext || window.webkitAudioContext)()
  }
  
  // Function to generate a sound file and download it
  function generateSound(type) {
    const audioContext = createAudioContext()
    let oscillator, gainNode, buffer
  
    switch (type) {
      case "make":
        // Bubbling sound for making milktea
        buffer = createBubblingSound(audioContext)
        break
      case "sell":
        // Cheerful sound for selling
        buffer = createCheerfulSound(audioContext)
        break
      case "buy":
        // Coin sound for buying
        buffer = createCoinSound(audioContext)
        break
      case "upgrade":
        // Upgrade success sound
        buffer = createUpgradeSound(audioContext)
        break
      case "error":
        // Error buzz sound
        buffer = createErrorSound(audioContext)
        break
      case "customer-enter":
        // Door bell sound
        buffer = createDoorBellSound(audioContext)
        break
      case "customer-leave":
        // Door closing sound
        buffer = createDoorCloseSound(audioContext)
        break
      case "customer-angry":
        // Angry grumble sound
        buffer = createAngrySound(audioContext)
        break
      case "preparation-step":
        // Pouring liquid sound
        buffer = createPouringSound(audioContext)
        break
      case "cash-register":
        // Cash register sound
        buffer = createCashRegisterSound(audioContext)
        break
      case "button-click":
        // Button click sound
        buffer = createButtonClickSound(audioContext)
        break
      case "cafe-ambience":
        // Cafe ambience sound
        buffer = createCafeAmbienceSound(audioContext)
        break
      case "hard-mode":
        // Hard mode toggle sound
        buffer = createHardModeSound(audioContext)
        break
      default:
        console.error("Unknown sound type:", type)
        return
    }
  
    // Convert buffer to WAV and trigger download
    const wav = audioBufferToWav(buffer)
    const blob = new Blob([wav], { type: "audio/wav" })
  
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.style.display = "none"
    a.href = url
    a.download = `${type}.mp3`
    document.body.appendChild(a)
    a.click()
  
    // Clean up
    setTimeout(() => {
      document.body.removeChild(a)
      window.URL.revokeObjectURL(url)
    }, 100)
  }
  
  // Helper functions to create different sound types
  function createBubblingSound(audioContext) {
    const duration = 1
    const sampleRate = audioContext.sampleRate
    const buffer = audioContext.createBuffer(1, sampleRate * duration, sampleRate)
    const data = buffer.getChannelData(0)
  
    for (let i = 0; i < buffer.length; i++) {
      // Create bubbling effect
      if (Math.random() < 0.03) {
        const bubbleLength = Math.floor(Math.random() * 1000) + 500
        const amplitude = Math.random() * 0.5 + 0.5
        const frequency = Math.random() * 200 + 400
  
        for (let j = 0; j < bubbleLength && i + j < buffer.length; j++) {
          data[i + j] = Math.sin((j * frequency) / sampleRate) * amplitude * Math.exp((-j / bubbleLength) * 5)
        }
  
        i += bubbleLength
      }
    }
  
    return buffer
  }
  
  function createCheerfulSound(audioContext) {
    const duration = 0.6
    const sampleRate = audioContext.sampleRate
    const buffer = audioContext.createBuffer(1, sampleRate * duration, sampleRate)
    const data = buffer.getChannelData(0)
  
    const frequencies = [523.25, 659.25, 783.99] // C5, E5, G5
  
    for (let i = 0; i < buffer.length; i++) {
      const t = i / sampleRate
      let sample = 0
  
      for (let j = 0; j < frequencies.length; j++) {
        const freq = frequencies[j]
        sample += Math.sin(2 * Math.PI * freq * t) * 0.3 * Math.exp(-t * 4)
      }
  
      data[i] = sample
    }
  
    return buffer
  }
  
  function createCoinSound(audioContext) {
    const duration = 0.4
    const sampleRate = audioContext.sampleRate
    const buffer = audioContext.createBuffer(1, sampleRate * duration, sampleRate)
    const data = buffer.getChannelData(0)
  
    const baseFreq = 800
  
    for (let i = 0; i < buffer.length; i++) {
      const t = i / sampleRate
      const freq = baseFreq + 1200 * Math.exp(-t * 20)
      data[i] = Math.sin(2 * Math.PI * freq * t) * 0.5 * Math.exp(-t * 8)
    }
  
    return buffer
  }
  
  function createUpgradeSound(audioContext) {
    const duration = 1
    const sampleRate = audioContext.sampleRate
    const buffer = audioContext.createBuffer(1, sampleRate * duration, sampleRate)
    const data = buffer.getChannelData(0)
  
    const frequencies = [261.63, 329.63, 392, 523.25] // C4, E4, G4, C5
  
    for (let i = 0; i < buffer.length; i++) {
      const t = i / sampleRate
      let sample = 0
  
      for (let j = 0; j < frequencies.length; j++) {
        const freq = frequencies[j]
        const delay = j * 0.1
        if (t >= delay) {
          sample += Math.sin(2 * Math.PI * freq * (t - delay)) * 0.25 * Math.exp(-(t - delay) * 4)
        }
      }
  
      data[i] = sample
    }
  
    return buffer
  }
  
  function createErrorSound(audioContext) {
    const duration = 0.5
    const sampleRate = audioContext.sampleRate
    const buffer = audioContext.createBuffer(1, sampleRate * duration, sampleRate)
    const data = buffer.getChannelData(0)
  
    const baseFreq = 200
  
    for (let i = 0; i < buffer.length; i++) {
      const t = i / sampleRate
      const freq = baseFreq + (i % 2000 < 1000 ? 100 : 0)
      data[i] = Math.sin(2 * Math.PI * freq * t) * 0.5 * Math.exp(-t * 4)
    }
  
    return buffer
  }
  
  function createDoorBellSound(audioContext) {
    const duration = 0.5
    const sampleRate = audioContext.sampleRate
    const buffer = audioContext.createBuffer(1, sampleRate * duration, sampleRate)
    const data = buffer.getChannelData(0)
  
    const freq1 = 800
    const freq2 = 600
  
    for (let i = 0; i < buffer.length; i++) {
      const t = i / sampleRate
      data[i] = (Math.sin(2 * Math.PI * freq1 * t) + Math.sin(2 * Math.PI * freq2 * t)) * 0.25 * Math.exp(-t * 8)
    }
  
    return buffer
  }
  
  function createDoorCloseSound(audioContext) {
    const duration = 0.4
    const sampleRate = audioContext.sampleRate
    const buffer = audioContext.createBuffer(1, sampleRate * duration, sampleRate)
    const data = buffer.getChannelData(0)
  
    for (let i = 0; i < buffer.length; i++) {
      const t = i / sampleRate
      if (t < 0.1) {
        data[i] = (Math.random() * 0.5 * (0.1 - t)) / 0.1
      } else if (t < 0.2) {
        data[i] = (Math.random() * 0.8 * (t - 0.1)) / 0.1
      } else {
        data[i] = Math.random() * 0.8 * Math.exp(-(t - 0.2) * 20)
      }
    }
  
    return buffer
  }
  
  function createAngrySound(audioContext) {
    const duration = 0.7
    const sampleRate = audioContext.sampleRate
    const buffer = audioContext.createBuffer(1, sampleRate * duration, sampleRate)
    const data = buffer.getChannelData(0)
  
    for (let i = 0; i < buffer.length; i++) {
      const t = i / sampleRate
      const freq = 100 + Math.sin(t * 10) * 50
      data[i] = Math.sin(2 * Math.PI * freq * t) * 0.5 * (1 - Math.exp(-t * 2)) * Math.exp(-(t - 0.2) * 3)
    }
  
    return buffer
  }
  
  function createPouringSound(audioContext) {
    const duration = 0.5
    const sampleRate = audioContext.sampleRate
    const buffer = audioContext.createBuffer(1, sampleRate * duration, sampleRate)
    const data = buffer.getChannelData(0)
  
    for (let i = 0; i < buffer.length; i++) {
      const t = i / sampleRate
      data[i] = (Math.random() * 2 - 1) * 0.3 * Math.exp(-t * 4)
    }
  
    return buffer
  }
  
  function createCashRegisterSound(audioContext) {
    const duration = 0.6
    const sampleRate = audioContext.sampleRate
    const buffer = audioContext.createBuffer(1, sampleRate * duration, sampleRate)
    const data = buffer.getChannelData(0)
  
    // Cash register "cha-ching" sound
    for (let i = 0; i < buffer.length; i++) {
      const t = i / sampleRate
  
      if (t < 0.1) {
        // "Cha" sound
        data[i] = Math.random() * 0.5 * Math.exp(-t * 20)
      } else if (t > 0.2 && t < 0.6) {
        // "Ching" sound
        const freq = 1200 - (t - 0.2) * 2000
        data[i] = Math.sin(2 * Math.PI * freq * t) * 0.5 * Math.exp(-(t - 0.2) * 8)
      }
    }
  
    return buffer
  }
  
  function createButtonClickSound(audioContext) {
    const duration = 0.1
    const sampleRate = audioContext.sampleRate
    const buffer = audioContext.createBuffer(1, sampleRate * duration, sampleRate)
    const data = buffer.getChannelData(0)
  
    for (let i = 0; i < buffer.length; i++) {
      const t = i / sampleRate
      data[i] = Math.sin(2 * Math.PI * 1000 * t) * 0.5 * Math.exp(-t * 80)
    }
  
    return buffer
  }
  
  function createCafeAmbienceSound(audioContext) {
    const duration = 10
    const sampleRate = audioContext.sampleRate
    const buffer = audioContext.createBuffer(1, sampleRate * duration, sampleRate)
    const data = buffer.getChannelData(0)
  
    // Create cafe ambience with murmurs and clinks
    for (let i = 0; i < buffer.length; i++) {
      const t = i / sampleRate
  
      // Background noise
      data[i] = (Math.random() * 2 - 1) * 0.05
  
      // Random murmurs
      if (Math.random() < 0.001) {
        const murmurLength = Math.floor(Math.random() * 5000) + 2000
        const amplitude = Math.random() * 0.1 + 0.05
  
        for (let j = 0; j < murmurLength && i + j < buffer.length; j++) {
          data[i + j] += Math.sin(j * 0.01) * amplitude * Math.sin(j * 0.05)
        }
      }
  
      // Random clinks
      if (Math.random() < 0.0005) {
        const clinkLength = Math.floor(Math.random() * 500) + 200
        const amplitude = Math.random() * 0.2 + 0.1
        const freq = Math.random() * 2000 + 1000
  
        for (let j = 0; j < clinkLength && i + j < buffer.length; j++) {
          data[i + j] += Math.sin((j * freq) / sampleRate) * amplitude * Math.exp((-j / clinkLength) * 10)
        }
      }
    }
  
    return buffer
  }
  
  function createHardModeSound(audioContext) {
    const duration = 0.8
    const sampleRate = audioContext.sampleRate
    const buffer = audioContext.createBuffer(1, sampleRate * duration, sampleRate)
    const data = buffer.getChannelData(0)
  
    // Dramatic sound for hard mode toggle
    for (let i = 0; i < buffer.length; i++) {
      const t = i / sampleRate
  
      if (t < 0.4) {
        // Rising tone
        const freq = 200 + t * 800
        data[i] = Math.sin(2 * Math.PI * freq * t) * 0.5 * (t / 0.4)
      } else {
        // Dramatic hit
        const freq = 300
        data[i] = Math.sin(2 * Math.PI * freq * t) * 0.7 * Math.exp(-(t - 0.4) * 5)
      }
    }
  
    return buffer
  }
  
  // Function to convert AudioBuffer to WAV format
  function audioBufferToWav(buffer) {
    const numChannels = buffer.numberOfChannels
    const sampleRate = buffer.sampleRate
    const format = 1 // PCM
    const bitDepth = 16
  
    const bytesPerSample = bitDepth / 8
    const blockAlign = numChannels * bytesPerSample
  
    const dataLength = buffer.length * numChannels * bytesPerSample
    const fileLength = 44 + dataLength
  
    const arrayBuffer = new ArrayBuffer(fileLength)
    const view = new DataView(arrayBuffer)
  
    // RIFF chunk descriptor
    writeString(view, 0, "RIFF")
    view.setUint32(4, fileLength - 8, true)
    writeString(view, 8, "WAVE")
  
    // fmt sub-chunk
    writeString(view, 12, "fmt ")
    view.setUint32(16, 16, true) // fmt chunk size
    view.setUint16(20, format, true)
    view.setUint16(22, numChannels, true)
    view.setUint32(24, sampleRate, true)
    view.setUint32(28, sampleRate * blockAlign, true) // byte rate
    view.setUint16(32, blockAlign, true)
    view.setUint16(34, bitDepth, true)
  
    // data sub-chunk
    writeString(view, 36, "data")
    view.setUint32(40, dataLength, true)
  
    // Write audio data
    const channelData = []
    for (let i = 0; i < numChannels; i++) {
      channelData.push(buffer.getChannelData(i))
    }
  
    let offset = 44
    for (let i = 0; i < buffer.length; i++) {
      for (let channel = 0; channel < numChannels; channel++) {
        const sample = Math.max(-1, Math.min(1, channelData[channel][i]))
        const value = sample < 0 ? sample * 0x8000 : sample * 0x7fff
        view.setInt16(offset, value, true)
        offset += bytesPerSample
      }
    }
  
    return arrayBuffer
  }
  
  function writeString(view, offset, string) {
    for (let i = 0; i < string.length; i++) {
      view.setUint8(offset + i, string.charCodeAt(i))
    }
  }
  
  // Function to generate all sound effects
  function generateAllSounds() {
    const soundTypes = [
      "make",
      "sell",
      "buy",
      "upgrade",
      "error",
      "customer-enter",
      "customer-leave",
      "customer-angry",
      "preparation-step",
      "cash-register",
      "button-click",
      "cafe-ambience",
      "hard-mode",
    ]
  
    soundTypes.forEach((type) => {
      generateSound(type)
    })
  }
  
  // Call this function to generate all sound effects at once
  // Uncomment the line below to generate all sounds
  // generateAllSounds();
  
  // Or generate individual sounds as needed
  // Example: generateSound('make');
  