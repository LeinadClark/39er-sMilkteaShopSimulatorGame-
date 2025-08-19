// Customer class
class Customer {
    constructor() {
      this.id = "customer-" + Date.now() + "-" + Math.floor(Math.random() * 1000)
      this.x = -50
      this.targetX = 50 + Math.random() * 150
      this.patience = 100 * gameState.customerPatience
      this.state = "entering" // entering, waiting, leaving, served
      this.skinTone = this.randomSkinTone()
      this.gender = Math.random() > 0.5 ? "male" : "female"
      this.clothingColor = this.randomClothingColor()
      this.hairStyle = this.randomHairStyle()
      this.hairColor = this.randomHairColor()
      this.element = null
      this.holdingMilktea = false
  
      // In hard mode, assign a random flavor preference
      if (gameState.hardMode) {
        const flavors = ["strawberry", "mango", "cookies", "okinawa", "wintermelon"]
        this.preferredFlavor = flavors[Math.floor(Math.random() * flavors.length)]
      } else {
        this.preferredFlavor = null
      }
  
      this.createCustomerElement()
    }
  
    // Add methods for random appearance
    randomClothingColor() {
      const colors = ["red", "blue", "green", "purple", "orange"]
      return colors[Math.floor(Math.random() * colors.length)]
    }
  
    randomHairStyle() {
      const styles = ["style1", "style2", "style3", "style4"]
      return styles[Math.floor(Math.random() * styles.length)]
    }
  
    randomHairColor() {
      const colors = ["blonde", "brown", "black", "red"]
      return colors[Math.floor(Math.random() * colors.length)]
    }
  
    randomSkinTone() {
      const skinTones = [
        "#FFD699", // Light skin
        "#F5C27C", // Medium skin
        "#E6A970", // Tan skin
        "#C68642", // Brown skin
        "#8D5524", // Dark brown skin
      ]
      return skinTones[Math.floor(Math.random() * skinTones.length)]
    }
  
    createCustomerElement() {
      const customerArea = document.getElementById("customer-area")
      if (!customerArea) return
  
      // Create customer element
      const customerElement = document.createElement("div")
      customerElement.className = "customer"
      customerElement.id = this.id
      customerElement.style.left = this.x + "px"
      customerElement.style.bottom = "0px"
  
      // Create customer body
      const body = document.createElement("div")
      body.className = "customer-body"
  
      // Add clothing
      const clothing = document.createElement("div")
      clothing.className = `customer-clothing ${this.clothingColor}`
      body.appendChild(clothing)
  
      // Create customer head
      const head = document.createElement("div")
      head.className = "customer-head"
      head.style.backgroundColor = this.skinTone
  
      // Add hair
      const hair = document.createElement("div")
      hair.className = `customer-hair ${this.hairStyle} ${this.hairColor}`
      head.appendChild(hair)
  
      // Create customer face
      const face = document.createElement("div")
      face.className = "customer-face"
  
      // Create customer eyes
      const eyes = document.createElement("div")
      eyes.className = "customer-eyes"
  
      const leftEye = document.createElement("div")
      leftEye.className = "customer-eye"
  
      const rightEye = document.createElement("div")
      rightEye.className = "customer-eye"
  
      eyes.appendChild(leftEye)
      eyes.appendChild(rightEye)
  
      // Create customer mouth
      const mouth = document.createElement("div")
      mouth.className = "customer-mouth"
  
      face.appendChild(eyes)
      face.appendChild(mouth)
      head.appendChild(face)
  
      // Create temperature indicator
      const temperature = document.createElement("div")
      temperature.className = "customer-temperature"
  
      // Create temperature fill (clock hand)
      const temperatureFill = document.createElement("div")
      temperatureFill.className = "temperature-fill"
      temperature.appendChild(temperatureFill)
  
      // Create speech bubble
      const bubble = document.createElement("div")
      bubble.className = "customer-bubble"
      bubble.style.display = "none"
  
      // Get random order message based on flavor preference in hard mode
      let orderMessage
      if (gameState.hardMode && this.preferredFlavor) {
        const flavorMessages = FLAVOR_ORDER_MESSAGES[this.preferredFlavor]
        orderMessage = flavorMessages[Math.floor(Math.random() * flavorMessages.length)]
      } else {
        orderMessage = gameState.orderMessages[Math.floor(Math.random() * gameState.orderMessages.length)]
      }
      bubble.textContent = orderMessage
  
      // Assemble customer
      customerElement.appendChild(body)
      customerElement.appendChild(head)
      customerElement.appendChild(temperature)
      customerElement.appendChild(bubble)
  
      // Add to customer area
      customerArea.appendChild(customerElement)
  
      this.element = customerElement
    }
  
    update(deltaTime) {
      if (!this.element) return true // Customer element doesn't exist, remove from list
  
      if (this.state === "entering") {
        this.x += 0.1 * deltaTime
        if (this.x >= this.targetX) {
          this.x = this.targetX
          this.state = "waiting"
          this.showSpeechBubble()
        }
      } else if (this.state === "waiting") {
        this.patience -= 0.01 * deltaTime
        if (this.patience <= 0) {
          this.state = "leaving"
          this.hideSpeechBubble()
          this.setMouthSad()
          this.showImpatientMessage()
  
          // Track lost customer
          gameState.customersLost++
          gameState.analytics.customerHistory.push({
            timestamp: Date.now(),
            status: "lost",
          })
        }
  
        // Update temperature indicator
        const temperatureIndicator = this.element.querySelector(".customer-temperature")
        const temperatureFill = this.element.querySelector(".temperature-fill")
  
        if (temperatureIndicator && temperatureFill) {
          // Calculate color based on patience (green to red)
          const patiencePercent = this.patience / (100 * gameState.customerPatience)
  
          // Create a gradient from green to yellow to red
          let color
          if (patiencePercent > 0.6) {
            // Green to yellow gradient (60-100% patience)
            const greenValue = Math.floor(255 * ((patiencePercent - 0.6) / 0.4))
            color = `rgb(${255 - greenValue}, 255, 0)`
          } else {
            // Yellow to red gradient (0-60% patience)
            const redValue = Math.floor(255 * (patiencePercent / 0.6))
            color = `rgb(255, ${redValue}, 0)`
          }
  
          // Update the fill color
          temperatureFill.style.backgroundColor = color
  
          // Calculate the angle for the clock fill based on patience
          const angle = 360 * (1 - patiencePercent)
  
          // Use conic-gradient for a clock-like fill
          temperatureFill.style.background = `conic-gradient(${color} 0deg ${angle}deg, transparent ${angle}deg 360deg)`
        }
      } else if (this.state === "leaving") {
        this.x += 0.1 * deltaTime
        if (this.x > 300) {
          this.removeElement()
          return true // Remove customer
        }
      }
  
      // Update position
      this.element.style.left = this.x + "px"
  
      return false
    }
  
    showImpatientMessage() {
      // Get random impatient message
      const impatientMessage = gameState.impatientMessages[Math.floor(Math.random() * gameState.impatientMessages.length)]
  
      // Create angry bubble
      const bubble = document.createElement("div")
      bubble.className = "customer-bubble angry"
      bubble.textContent = impatientMessage
      bubble.style.display = "block"
  
      // Remove any existing bubble
      const existingBubble = this.element.querySelector(".customer-bubble")
      if (existingBubble) {
        this.element.removeChild(existingBubble)
      }
  
      this.element.appendChild(bubble)
  
      // Hide the bubble after 2 seconds
      setTimeout(() => {
        if (this.element) {
          const bubble = this.element.querySelector(".customer-bubble")
          if (bubble) {
            bubble.style.display = "none"
          }
        }
      }, 2000)
    }
  
    serve() {
      if (this.state === "waiting") {
        this.state = "served"
  
        // Remove the temperature indicator when served
        const temperatureIndicator = this.element.querySelector(".customer-temperature")
        if (temperatureIndicator) {
          temperatureIndicator.style.display = "none"
        }
  
        this.hideSpeechBubble()
        this.setMouthHappy()
  
        // Add a thank you bubble
        const bubble = document.createElement("div")
        bubble.className = "customer-bubble"
  
        // Get random thank you message
        const thanksMessage = gameState.thanksMessages[Math.floor(Math.random() * gameState.thanksMessages.length)]
        bubble.textContent = thanksMessage
  
        bubble.style.display = "block"
  
        // Remove any existing bubble
        const existingBubble = this.element.querySelector(".customer-bubble")
        if (existingBubble) {
          this.element.removeChild(existingBubble)
        }
  
        this.element.appendChild(bubble)
  
        // Give the customer a milktea to hold
        this.giveMilktea()
  
        // Hide the bubble after 2 seconds
        setTimeout(() => {
          if (this.element) {
            const bubble = this.element.querySelector(".customer-bubble")
            if (bubble) {
              bubble.style.display = "none"
            }
          }
        }, 2000)
  
        // Start leaving after a short delay
        setTimeout(() => {
          if (this.element) {
            this.state = "leaving"
          }
        }, 3000)
  
        return true
      }
      return false
    }
  
    giveMilktea() {
      // Create milktea element for the customer to hold
      const milktea = document.createElement("div")
      milktea.className = "customer-milktea"
  
      // Create milktea parts
      const liquid = document.createElement("div")
      liquid.className = "customer-milktea-liquid"
  
      // Add flavor class if in hard mode
      if (gameState.hardMode) {
        liquid.classList.add(gameState.selectedFlavor)
      }
  
      const straw = document.createElement("div")
      straw.className = "customer-milktea-straw"
  
      const pearls1 = document.createElement("div")
      pearls1.className = "customer-milktea-pearls"
  
      const pearls2 = document.createElement("div")
      pearls2.className = "customer-milktea-pearls"
  
      // Assemble milktea
      milktea.appendChild(liquid)
      milktea.appendChild(straw)
      milktea.appendChild(pearls1)
      milktea.appendChild(pearls2)
  
      // Add to customer
      this.element.appendChild(milktea)
      this.holdingMilktea = true
    }
  
    showSpeechBubble() {
      const bubble = this.element.querySelector(".customer-bubble")
      if (bubble) {
        bubble.style.display = "block"
      }
    }
  
    hideSpeechBubble() {
      const bubble = this.element.querySelector(".customer-bubble")
      if (bubble) {
        bubble.style.display = "none"
      }
    }
  
    setMouthHappy() {
      const mouth = this.element.querySelector(".customer-mouth")
      if (mouth) {
        mouth.className = "customer-mouth happy"
      }
    }
  
    setMouthSad() {
      const mouth = this.element.querySelector(".customer-mouth")
      if (mouth) {
        mouth.className = "customer-mouth sad"
      }
    }
  
    removeElement() {
      if (this.element && this.element.parentNode) {
        this.element.parentNode.removeChild(this.element)
      }
    }
  }
  // Mock gameState and FLAVOR_ORDER_MESSAGES for demonstration purposes
  const gameState = {
    customerPatience: 1,
    hardMode: false,
    orderMessages: ["Hello!", "Can I order?"],
    impatientMessages: ["I'm waiting!", "Hurry up!"],
    thanksMessages: ["Thank you!", "Cheers!"],
    customersLost: 0,
    analytics: { customerHistory: [] },
    selectedFlavor: "strawberry",
  }
  
  const FLAVOR_ORDER_MESSAGES = {
    strawberry: ["Strawberry please!", "I want strawberry"],
    mango: ["Mango please!", "I want mango"],
    cookies: ["Cookies please!", "I want cookies"],
    okinawa: ["Okinawa please!", "I want okinawa"],
    wintermelon: ["Wintermelon please!", "I want wintermelon"],
  }
  