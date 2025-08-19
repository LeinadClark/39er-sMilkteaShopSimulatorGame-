// Game constants
const MILKTEA_PRICE = 29 // Pesos per milktea
const PREPARATION_TIME = 2000 // 2 seconds to prepare a milktea
const CANVAS_WIDTH = 600
const CANVAS_HEIGHT = 400

// Add these variables at the top of the file with the other game constants
let isDragging = false
let dragOffsetX = 0
let dragOffsetY = 0

// Connect to the sound system
function playSound(sound, options = {}) {
  // Map old sound names to new ones
  const soundMap = {
    make: "make",
    sell: "sell",
    buy: "buy",
    upgrade: "upgrade",
    error: "error"
  };
  
  // Convert to new sound name format
  const newSoundName = soundMap[sound] || sound;
  
  // Play the sound using the new system
  if (typeof playGameSound === "function") {
    playGameSound(newSoundName, options);
  }
}

// Default customer messages
const DEFAULT_ORDER_MESSAGES = [
  "Milktea please!",
  "One milktea!",
  "Can I get a milktea?",
  "Milktea po!",
  "Isang milktea nga po!",
]

const DEFAULT_THANKS_MESSAGES = ["Salamat po!", "Thank you!", "Masarap!", "Ang sarap!", "Babalik ako!"]

const DEFAULT_IMPATIENT_MESSAGES = [
  "Ang tagal naman!",
  "I've been waiting forever!",
  "Mabagal ang serbisyo!",
  "Aalis na ako!",
  "This is taking too long!",
]

// Add these flavor-specific order messages
const FLAVOR_ORDER_MESSAGES = {
  strawberry: ["I'd like a Strawberry milktea please!", "Can I get a Strawberry flavor?", "Strawberry milktea po!"],
  mango: ["Mango Cheese Cake milktea please!", "I want the Mango Cheese Cake!", "Mango flavor po!"],
  cookies: ["Cookies and Cream milktea please!", "I'd like the Cookies and Cream!", "Cookies and Cream po!"],
  okinawa: ["Okinawa milktea please!", "Can I get an Okinawa flavor?", "Okinawa po!"],
  wintermelon: ["Wintermelon milktea please!", "I'd like a Wintermelon flavor!", "Wintermelon po!"],
}

// Game state
const gameState = {
  pesos: 390, // Starting money
  milkteaReady: 0,
  customersServed: 0,
  customersLost: 0,
  preparationInProgress: false,
  currentPreparationStep: 0,
  passiveIncomeInterval: null,
  shopCounterFloating: false, // New state for floating shop counter
  hardMode: false,
  selectedFlavor: "okinawa", // Default flavor
  flavorIngredients: {
    strawberry: 5,
    mango: 5,
    cookies: 5,
    okinawa: 5,
    wintermelon: 5,
  },

  // Customer dialogue
  orderMessages: [...DEFAULT_ORDER_MESSAGES],
  thanksMessages: [...DEFAULT_THANKS_MESSAGES],
  impatientMessages: [...DEFAULT_IMPATIENT_MESSAGES],

  // Ingredients
  ingredients: {
    milk: 10,
    tea: 10,
    pearls: 20,
    cups: 5,
  },

  // Prices
  prices: {
    milk: 20,
    tea: 15,
    pearls: 25,
    cups: 10,
    strawberry: 30,
    mango: 35,
    cookies: 25,
    okinawa: 20,
    wintermelon: 25,
  },

  // Upgrades
  upgrades: {
    blender: false,
    premiumIngredients: false,
    autoServer: false,
    shopExpansion: false,
    socialMedia: false,
    loyaltyProgram: false,
    fasterBlender: false,
    bulkIngredients: false,
    deliveryService: false,
  },

  // Advanced upgrades (hidden initially)
  advancedUpgradesUnlocked: false,

  // Game mechanics
  makingSpeed: 1.0,
  sellingPrice: MILKTEA_PRICE,
  customerRate: 1.0,
  maxCustomers: 1,
  customerPatience: 1.0, // Multiplier for customer patience
  ingredientBulkAmount: 10, // Amount of ingredients per purchase
  passiveIncome: 0, // Passive income per interval
  currentCustomers: [],

  // Analytics data
  analytics: {
    totalSales: 0,
    totalMilkteaMade: 0,
    totalIngredientsUsed: 0,
    totalUpgrades: 0,
    salesHistory: [], // Will store timestamps and sales
    upgradeHistory: [], // Will store timestamps and upgrade types
    customerHistory: [], // Will store timestamps and customer status (served/lost)
    hourlyRevenue: Array(12).fill(0), // Revenue by hour (last 12 hours)
    startTime: Date.now(),

    // For backward compatibility
    totalGoldCollected: 0,
    totalAdventures: 0,
    totalDwarfsHired: 0,
  },
}


// Customer class
class Customer {
  constructor() {
    this.id = "customer-" + Date.now() + "-" + Math.floor(Math.random() * 1000);
    this.x = -50;
    this.targetX = 50 + Math.random() * 150;
    this.patience = 100 * gameState.customerPatience;
    this.state = "entering"; // entering, waiting, leaving, served
    this.skinTone = this.randomSkinTone();
    this.gender = Math.random() > 0.5 ? "male" : "female";
    this.clothingColor = this.randomClothingColor();
    this.hairStyle = this.randomHairStyle();
    this.hairColor = this.randomHairColor();
    this.hasPattern = this.hasClothingPattern();
    this.hasAccessoryItem = this.hasAccessory();
    this.accessoryType = this.hasAccessoryItem ? this.randomAccessory() : null;
    this.element = null;
    this.holdingMilktea = false;
  
    // In hard mode, assign a random flavor preference
    if (gameState.hardMode) {
      const flavors = ["strawberry", "mango", "cookies", "okinawa", "wintermelon"];
      this.preferredFlavor = flavors[Math.floor(Math.random() * flavors.length)];
    } else {
      this.preferredFlavor = null;
    }
  
    this.createCustomerElement();
    
    // Play customer enter sound
    if (typeof playGameSound === "function") {
      playGameSound("customerEnter", { rate: 0.8 + Math.random() * 0.4 });
    }
  }

  // Add methods for random appearance
 // Enhanced random appearance methods for the Customer class
randomClothingColor() {
  const colors = ["red", "blue", "green", "purple", "orange", "teal", "pink", "brown"];
  return colors[Math.floor(Math.random() * colors.length)];
}

randomHairStyle() {
  const styles = ["style1", "style2", "style3", "style4", "style5", "style6", "style7", "style8"];
  return styles[Math.floor(Math.random() * styles.length)];
}

randomHairColor() {
  const colors = ["blonde", "brown", "black", "red", "gray", "pink", "blue", "green"];
  return colors[Math.floor(Math.random() * colors.length)];
}

randomSkinTone() {
  const skinTones = [
    "#FFD699", // Light skin
    "#F5C27C", // Medium skin
    "#E6A970", // Tan skin
    "#C68642", // Brown skin
    "#8D5524", // Dark brown skin
    "#ECDCBF", // Very light skin
    "#D8BF82", // Olive skin
    "#B16A3D", // Medium-dark skin
  ];
  return skinTones[Math.floor(Math.random() * skinTones.length)];
}

// New method to determine if customer has an accessory
hasAccessory() {
  // 30% chance of having an accessory
  return Math.random() < 0.3;
}

// New method to choose a random accessory
randomAccessory() {
  const accessories = ["glasses", "hat", "bow"];
  return accessories[Math.floor(Math.random() * accessories.length)];
}

// New method to determine if clothing has a pattern
hasClothingPattern() {
  // 40% chance of having a pattern
  return Math.random() < 0.4;
}

// New method to choose a random clothing pattern
randomClothingPattern() {
  const patterns = ["pattern1", "pattern2", "pattern3"];
  return patterns[Math.floor(Math.random() * patterns.length)];
}


createCustomerElement() {
  const customerArea = document.getElementById("customer-area");
  if (!customerArea) return;

  // Create customer element
  const customerElement = document.createElement("div");
  customerElement.className = "customer";
  customerElement.id = this.id;
  customerElement.style.left = this.x + "px";
  customerElement.style.bottom = "0px";

  // Create customer body
  const body = document.createElement("div");
  body.className = "customer-body";

  // Add clothing with possible pattern
  const clothing = document.createElement("div");
  let clothingClasses = `customer-clothing ${this.clothingColor}`;
  if (this.hasClothingPattern()) {
    clothingClasses += ` ${this.randomClothingPattern()}`;
  }
  clothing.className = clothingClasses;
  body.appendChild(clothing);

  // Create customer head
  const head = document.createElement("div");
  head.className = "customer-head";
  head.style.backgroundColor = this.skinTone;

  // Add hair
  const hair = document.createElement("div");
  hair.className = `customer-hair ${this.hairStyle} ${this.hairColor}`;
  head.appendChild(hair);

  // Create customer face
  const face = document.createElement("div");
  face.className = "customer-face";

  // Create customer eyes
  const eyes = document.createElement("div");
  eyes.className = "customer-eyes";

  const leftEye = document.createElement("div");
  leftEye.className = "customer-eye";

  const rightEye = document.createElement("div");
  rightEye.className = "customer-eye";

  eyes.appendChild(leftEye);
  eyes.appendChild(rightEye);

  // Create customer mouth
  const mouth = document.createElement("div");
  mouth.className = "customer-mouth";

  face.appendChild(eyes);
  face.appendChild(mouth);
  head.appendChild(face);

  // Add accessory if applicable
  if (this.hasAccessory()) {
    const accessoryType = this.randomAccessory();
    const accessory = document.createElement("div");
    accessory.className = `customer-accessory customer-${accessoryType}`;
    head.appendChild(accessory);
  }

  // Create temperature indicator
  const temperature = document.createElement("div");
  temperature.className = "customer-temperature";

  // Create speech bubble
  const bubble = document.createElement("div");
  bubble.className = "customer-bubble";
  bubble.style.display = "none";

  // Get random order message based on flavor preference in hard mode
  let orderMessage;
  if (gameState.hardMode && this.preferredFlavor) {
    const flavorMessages = FLAVOR_ORDER_MESSAGES[this.preferredFlavor];
    orderMessage = flavorMessages[Math.floor(Math.random() * flavorMessages.length)];
  } else {
    orderMessage = gameState.orderMessages[Math.floor(Math.random() * gameState.orderMessages.length)];
  }
  bubble.textContent = orderMessage;

  // Assemble customer
  customerElement.appendChild(body);
  customerElement.appendChild(head);
  customerElement.appendChild(temperature);
  customerElement.appendChild(bubble);

  // Add to customer area
  customerArea.appendChild(customerElement);

  this.element = customerElement;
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
      if (temperatureIndicator) {
        const patiencePercent = this.patience / (100 * gameState.customerPatience)
        this.updateTemperatureIndicator(temperatureIndicator, patiencePercent)
      }
    } else if (this.state === "leaving") {
      this.x += 0.1 * deltaTime
      if (this.x > 500) {
        this.removeElement()
        return true // Remove customer
      }
    }

    // Update position
    this.element.style.left = this.x + "px"

    return false
  }

  // Updated method to update the temperature indicator with reversed behavior
  updateTemperatureIndicator(temperatureIndicator, patiencePercent) {
    // Clear any existing content
    temperatureIndicator.innerHTML = '';
    
    // Create the fill element
    const fill = document.createElement('div');
    fill.className = 'temperature-fill';
    
    // Calculate color based on patience (green to yellow to red)
    let color;
    if (patiencePercent > 0.6) {
      // Green to yellow gradient (60-100% patience)
      const greenValue = Math.floor(255 * ((patiencePercent - 0.6) / 0.4));
      color = `rgb(${255 - greenValue}, 255, 0)`;
    } else {
      // Yellow to red gradient (0-60% patience)
      const redValue = Math.floor(255 * (patiencePercent / 0.6));
      color = `rgb(255, ${redValue}, 0)`;
    }
    
    // Calculate the angle for the conic gradient (0 to 360 degrees)
    // For reversed behavior: 100% patience = 360 degrees (full circle), 0% = 0 degrees (empty)
    const angle = 360 * patiencePercent;
    
    // Create a conic gradient that starts filled and decreases clockwise
    fill.style.background = `conic-gradient(
      ${color} 0deg ${angle}deg,
      transparent ${angle}deg 360deg
    )`;
    
    // Add the fill element to the temperature indicator
    temperatureIndicator.appendChild(fill);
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
    
    // Play angry customer sound
    if (typeof playGameSound === "function") {
      playGameSound("customerAngry", { rate: 0.9 + Math.random() * 0.2 });
    }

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
    // Play leave sound if customer is leaving without being served
    if (this.state === "leaving" && !this.holdingMilktea && typeof playGameSound === "function") {
      playGameSound("customerLeave", { rate: 0.8 + Math.random() * 0.4 });
    }
    
    if (this.element && this.element.parentNode) {
      this.element.parentNode.removeChild(this.element)
    }
  }
}
// Canvas context
let shopCanvas, shopCtx, analyticsChart, analyticsCtx

// Game initialization
function initGame() {
  // Initialize UI
  updatePesosCount()
  updateMilkteaCount()
  updateCustomerCount()
  updateIngredientCounts()
  updateButtonStates()
  updateAnalyticsDisplay()
  updateUpgradesVisibility()
  updateDialogueLists()

  // Start game loop
  let lastTime = Date.now()
  function gameLoop() {
    const currentTime = Date.now()
    const deltaTime = currentTime - lastTime
    lastTime = currentTime

    // Update game state
    updateGame(deltaTime)

    // Continue loop
    requestAnimationFrame(gameLoop)
  }

  requestAnimationFrame(gameLoop)

  // Initialize event listeners
  initEventListeners()

  
  // Enable the serve button if conditions are met
  const btnServeCustomer = document.getElementById("btn-serve-customer")
  if (btnServeCustomer) {
    btnServeCustomer.disabled = gameState.milkteaReady <= 0
  }
}

// Update game state
function updateGame(deltaTime) {
  // Update customers
  for (let i = gameState.currentCustomers.length - 1; i >= 0; i--) {
    const customer = gameState.currentCustomers[i]
    const shouldRemove = customer.update(deltaTime)

    if (shouldRemove) {
      gameState.currentCustomers.splice(i, 1)
    }
  }

  // Add new customers if there's space
  if (gameState.currentCustomers.length < gameState.maxCustomers && Math.random() < 0.01 * gameState.customerRate) {
    gameState.currentCustomers.push(new Customer())
  }

  // Auto sell if upgrade is purchased
  if (gameState.upgrades.autoServer && gameState.milkteaReady > 0 && gameState.currentCustomers.length > 0) {
    for (let i = 0; i < gameState.currentCustomers.length; i++) {
      const customer = gameState.currentCustomers[i]
      if (customer.state === "waiting" && gameState.milkteaReady > 0) {
        // Add a small visual indicator that auto-server is working
        const autoServerIndicator = document.createElement("div")
        autoServerIndicator.className = "auto-server-indicator"
        autoServerIndicator.textContent = "🤖"

        const shopPanel = document.getElementById("shop-panel")
        if (shopPanel) {
          shopPanel.appendChild(autoServerIndicator)

          // Position near the customer
          autoServerIndicator.style.left = customer.x - 1 + "px"
          autoServerIndicator.style.top = "10px"

          // Animate
          setTimeout(() => {
            autoServerIndicator.style.top = "120px"
          }, 50)

          // Remove after animation
          setTimeout(() => {
            if (autoServerIndicator.parentNode) {
              autoServerIndicator.parentNode.removeChild(autoServerIndicator)
            }
          }, 500)
        }

        // Slight delay before serving to show the animation
        setTimeout(() => {
          sellMilktea(customer)
        }, 300)

        break
      }
    }
  }

  // Update serve button state
  updateButtonStates()
}

// Initialize event listeners
function initEventListeners() {
  // Make milktea button
  document.getElementById("btn-make-milktea").addEventListener("click", (e) => {
    e.preventDefault()
    if (typeof playGameSound === "function") {
      playGameSound("buttonClick", { volume: 0.5 });
    }
    startMilkteaPreparation()
  })

  // Buy ingredients buttons
  document.getElementById("btn-buy-milk").addEventListener("click", (e) => {
    e.preventDefault()
    if (typeof playGameSound === "function") {
      playGameSound("buttonClick", { volume: 0.5 });
    }
    buyIngredient("milk")
  })

  document.getElementById("btn-buy-tea").addEventListener("click", (e) => {
    e.preventDefault()
    if (typeof playGameSound === "function") {
      playGameSound("buttonClick", { volume: 0.5 });
    }
    buyIngredient("tea")
  })

  document.getElementById("btn-buy-pearls").addEventListener("click", (e) => {
    e.preventDefault()
    if (typeof playGameSound === "function") {
      playGameSound("buttonClick", { volume: 0.5 });
    }
    buyIngredient("pearls")
  })

  document.getElementById("btn-buy-cups").addEventListener("click", (e) => {
    e.preventDefault()
    if (typeof playGameSound === "function") {
      playGameSound("buttonClick", { volume: 0.5 });
    }
    buyIngredient("cups")
  })

  // Upgrade buttons
  document.getElementById("btn-new-blender").addEventListener("click", (e) => {
    e.preventDefault()
    if (typeof playGameSound === "function") {
      playGameSound("buttonClick", { volume: 0.5 });
    }
    buyUpgrade("blender", 100)
  })

  document.getElementById("btn-premium-ingredients").addEventListener("click", (e) => {
    e.preventDefault()
    if (typeof playGameSound === "function") {
      playGameSound("buttonClick", { volume: 0.5 });
    }
    buyUpgrade("premiumIngredients", 150)
  })

  document.getElementById("btn-auto-server").addEventListener("click", (e) => {
    e.preventDefault()
    if (typeof playGameSound === "function") {
      playGameSound("buttonClick", { volume: 0.5 });
    }
    buyUpgrade("autoServer", 200)
  })

  document.getElementById("btn-shop-expansion").addEventListener("click", (e) => {
    e.preventDefault()
    if (typeof playGameSound === "function") {
      playGameSound("buttonClick", { volume: 0.5 });
    }
    buyUpgrade("shopExpansion", 250)
  })

  document.getElementById("btn-social-media").addEventListener("click", (e) => {
    e.preventDefault()
    if (typeof playGameSound === "function") {
      playGameSound("buttonClick", { volume: 0.5 });
    }
    buyUpgrade("socialMedia", 300)
  })

  // Advanced upgrade buttons
  document.getElementById("btn-loyalty-program").addEventListener("click", (e) => {
    e.preventDefault()
    if (typeof playGameSound === "function") {
      playGameSound("buttonClick", { volume: 0.5 });
    }
    buyUpgrade("loyaltyProgram", 350)
  })

  document.getElementById("btn-faster-blender").addEventListener("click", (e) => {
    e.preventDefault()
    if (typeof playGameSound === "function") {
      playGameSound("buttonClick", { volume: 0.5 });
    }
    buyUpgrade("fasterBlender", 400)
  })

  document.getElementById("btn-bulk-ingredients").addEventListener("click", (e) => {
    e.preventDefault()
    if (typeof playGameSound === "function") {
      playGameSound("buttonClick", { volume: 0.5 });
    }
    buyUpgrade("bulkIngredients", 450)
  })

  document.getElementById("btn-delivery-service").addEventListener("click", (e) => {
    e.preventDefault()
    if (typeof playGameSound === "function") {
      playGameSound("buttonClick", { volume: 0.5 });
    }
    buyUpgrade("deliveryService", 500)
  })

  // Toggle advanced upgrades button
  document.getElementById("btn-toggle-upgrades").addEventListener("click", (e) => {
    e.preventDefault()
    if (typeof playGameSound === "function") {
      playGameSound("buttonClick", { volume: 0.5 });
    }
    toggleAdvancedUpgrades()
  })

  // Serve customer button
  document.getElementById("btn-serve-customer").addEventListener("click", (e) => {
    e.preventDefault()
    if (typeof playGameSound === "function") {
      playGameSound("buttonClick", { volume: 0.5 });
    }
    serveNextCustomer()
  })

  // Add order message button
  document.getElementById("btn-add-order-message").addEventListener("click", (e) => {
    e.preventDefault()
    if (typeof playGameSound === "function") {
      playGameSound("buttonClick", { volume: 0.5 });
    }
    addOrderMessage()
  })

  // Add thanks message button
  document.getElementById("btn-add-thanks-message").addEventListener("click", (e) => {
    e.preventDefault()
    if (typeof playGameSound === "function") {
      playGameSound("buttonClick", { volume: 0.5 });
    }
    addThanksMessage()
  })

  // Add impatient message button
  document.getElementById("btn-add-impatient-message").addEventListener("click", (e) => {
    e.preventDefault()
    if (typeof playGameSound === "function") {
      playGameSound("buttonClick", { volume: 0.5 });
    }
    addImpatientMessage()
  })

  // Enter key for input fields
  document.getElementById("new-order-message").addEventListener("keypress", (e) => {
    if (e.key === "Enter") {
      e.preventDefault()
      if (typeof playGameSound === "function") {
        playGameSound("buttonClick", { volume: 0.5 });
      }
      addOrderMessage()
    }
  })

  document.getElementById("new-thanks-message").addEventListener("keypress", (e) => {
    if (e.key === "Enter") {
      e.preventDefault()
      if (typeof playGameSound === "function") {
        playGameSound("buttonClick", { volume: 0.5 });
      }
      addThanksMessage()
    }
  })

  document.getElementById("new-impatient-message").addEventListener("keypress", (e) => {
    if (e.key === "Enter") {
      e.preventDefault()
      if (typeof playGameSound === "function") {
        playGameSound("buttonClick", { volume: 0.5 });
      }
      addImpatientMessage()
    }
  })

 // Add drag functionality for the shop panel
const shopPanel = document.getElementById("shop-panel")
const panelHeader = shopPanel.querySelector(".panel-header")

panelHeader.addEventListener("mousedown", (e) => {
  if (gameState.shopCounterFloating) {
    // Prevent dragging when clicking the toggle button
    if (e.target.id === "btn-toggle-floating") return

    isDragging = true
    dragOffsetX = e.clientX - shopPanel.getBoundingClientRect().left
    dragOffsetY = e.clientY - shopPanel.getBoundingClientRect().top

    // Add a class to indicate dragging is active
    shopPanel.classList.add("dragging")
  }
})

  document.addEventListener("mousemove", (e) => {
    if (isDragging) {
      const newLeft = e.clientX - dragOffsetX
      const newTop = e.clientY - dragOffsetY

      // Keep the panel within the viewport
      const maxLeft = window.innerWidth - shopPanel.offsetWidth
      const maxTop = window.innerHeight - shopPanel.offsetHeight

      shopPanel.style.left = Math.max(0, Math.min(newLeft, maxLeft)) + "px"
      shopPanel.style.top = Math.max(0, Math.min(newTop, maxTop)) + "px"
      
      // Move flavor selection panel along with shop panel if in hard mode
      if (gameState.hardMode) {
        positionFlavorSelectionPanel()
      }
    }
  })

  document.addEventListener("mouseup", () => {
    if (isDragging) {
      isDragging = false
      shopPanel.classList.remove("dragging")
    }
  })

  // Toggle floating shop counter button
  document.getElementById("btn-toggle-floating").addEventListener("click", (e) => {
    e.preventDefault()
    if (typeof playGameSound === "function") {
      playGameSound("buttonClick", { volume: 0.5 });
    }
    toggleFloatingShopCounter()
  })

  // Hard mode toggle
  document.getElementById("hard-mode-toggle").addEventListener("click", (e) => {
    e.preventDefault()
    if (typeof playGameSound === "function") {
      playGameSound("buttonClick", { volume: 0.5 });
    }
    toggleHardMode()
  })

  // Flavor selection
  document.querySelectorAll(".flavor-option").forEach((option) => {
    option.addEventListener("click", () => {
      if (typeof playGameSound === "function") {
        playGameSound("buttonClick", { volume: 0.5 });
      }
      selectFlavor(option.dataset.flavor)
    })
  })

  // Hard mode button
  document.getElementById("btn-hard-mode").addEventListener("click", (e) => {
    e.preventDefault()
    if (typeof playGameSound === "function") {
      playGameSound("buttonClick", { volume: 0.5 });
    }
    toggleHardMode()
  })
}

// Add this new function after the initEventListeners function
// Position flavor selection panel behind the shop counter
function positionFlavorSelectionPanel() {
  const shopPanel = document.getElementById("shop-panel")
  const flavorSelection = document.getElementById("flavor-selection")

  if (shopPanel && flavorSelection && gameState.shopCounterFloating) {
    // Get the shop panel position
    const shopRect = shopPanel.getBoundingClientRect()

    // Position the flavor selection panel
    flavorSelection.classList.add("floating")
    flavorSelection.style.position = "fixed"
    flavorSelection.style.top = shopRect.bottom + 10 + "px"
    flavorSelection.style.left = shopRect.left + "px"
    flavorSelection.style.width = shopRect.width + "px"
    flavorSelection.style.zIndex = "999"
  }
}

// Modify the toggleFloatingShopCounter function to handle flavor selection
// Replace the existing toggleFloatingShopCounter function with this one
function toggleFloatingShopCounter() {
  gameState.shopCounterFloating = !gameState.shopCounterFloating

  const shopPanel = document.getElementById("shop-panel")
  const toggleButton = document.getElementById("btn-toggle-floating")

  if (shopPanel && toggleButton) {
    if (gameState.shopCounterFloating) {
      // Store the current position before making it floating
      const rect = shopPanel.getBoundingClientRect()
      shopPanel.classList.add("floating")
      toggleButton.textContent = "🔽"
      toggleButton.title = "Dock shop counter"
      toggleButton.classList.add("active")

      // Set initial position to where it was in the document flow
      shopPanel.style.top = rect.top + "px"
      shopPanel.style.left = rect.left + "px"

      // If in hard mode, position the flavor selection panel
      if (gameState.hardMode) {
        positionFlavorSelectionPanel()
      }
    } else {
      shopPanel.classList.remove("floating")
      // Reset inline styles when docking
      shopPanel.style.top = ""
      shopPanel.style.left = ""
      toggleButton.textContent = "📌"
      toggleButton.title = "Float shop counter"
      toggleButton.classList.remove("active")

      // Reset flavor selection panel position
      const flavorSelection = document.getElementById("flavor-selection")
      if (flavorSelection) {
        flavorSelection.classList.remove("floating")
        flavorSelection.style.position = ""
        flavorSelection.style.top = ""
        flavorSelection.style.left = ""
        flavorSelection.style.width = ""
        flavorSelection.style.zIndex = ""
      }
    }
  }
}

// Toggle advanced upgrades visibility
function toggleAdvancedUpgrades() {
  gameState.advancedUpgradesUnlocked = !gameState.advancedUpgradesUnlocked
  updateUpgradesVisibility()
}

// Update upgrades visibility based on toggle state
function updateUpgradesVisibility() {
  const advancedUpgrades = document.getElementById("advanced-upgrades")
  const toggleButton = document.getElementById("btn-toggle-upgrades")

  if (advancedUpgrades && toggleButton) {
    if (gameState.advancedUpgradesUnlocked) {
      advancedUpgrades.style.display = "grid"
      toggleButton.textContent = "Hide Advanced Upgrades"
    } else {
      advancedUpgrades.style.display = "none"
      toggleButton.textContent = "Show Advanced Upgrades"
    }
  }
}

// Add a new order message
function addOrderMessage() {
  const input = document.getElementById("new-order-message")
  const message = input.value.trim()

  if (message) {
    gameState.orderMessages.push(message)
    updateDialogueLists()
    input.value = ""
  }
}

// Add a new thanks message
function addThanksMessage() {
  const input = document.getElementById("new-thanks-message")
  const message = input.value.trim()

  if (message) {
    gameState.thanksMessages.push(message)
    updateDialogueLists()
    input.value = ""
  }
}

// Add a new impatient message
function addImpatientMessage() {
  const input = document.getElementById("new-impatient-message")
  const message = input.value.trim()

  if (message) {
    gameState.impatientMessages.push(message)
    updateDialogueLists()
    input.value = ""
  }
}

// Delete an order message
function deleteOrderMessage(index) {
  gameState.orderMessages.splice(index, 1)
  updateDialogueLists()
}

// Delete a thanks message
function deleteThanksMessage(index) {
  gameState.thanksMessages.splice(index, 1)
  updateDialogueLists()
}

// Delete an impatient message
function deleteImpatientMessage(index) {
  gameState.impatientMessages.splice(index, 1)
  updateDialogueLists()
}

// Update dialogue lists in the UI
function updateDialogueLists() {
  const orderList = document.getElementById("order-messages-list")
  const thanksList = document.getElementById("thanks-messages-list")
  const impatientList = document.getElementById("impatient-messages-list")

  if (orderList) {
    orderList.innerHTML = ""
    gameState.orderMessages.forEach((message, index) => {
      const item = document.createElement("div")
      item.className = "dialogue-item"

      const text = document.createElement("div")
      text.className = "dialogue-text"
      text.textContent = message

      const deleteBtn = document.createElement("div")
      deleteBtn.className = "dialogue-delete"
      deleteBtn.textContent = "×"
      deleteBtn.addEventListener("click", () => deleteOrderMessage(index))

      item.appendChild(text)
      item.appendChild(deleteBtn)
      orderList.appendChild(item)
    })
  }

  if (thanksList) {
    thanksList.innerHTML = ""
    gameState.thanksMessages.forEach((message, index) => {
      const item = document.createElement("div")
      item.className = "dialogue-item"

      const text = document.createElement("div")
      text.className = "dialogue-text"
      text.textContent = message

      const deleteBtn = document.createElement("div")
      deleteBtn.className = "dialogue-delete"
      deleteBtn.textContent = "×"
      deleteBtn.addEventListener("click", () => deleteThanksMessage(index))

      item.appendChild(text)
      item.appendChild(deleteBtn)
      thanksList.appendChild(item)
    })
  }

  if (impatientList) {
    impatientList.innerHTML = ""
    gameState.impatientMessages.forEach((message, index) => {
      const item = document.createElement("div")
      item.className = "dialogue-item"

      const text = document.createElement("div")
      text.className = "dialogue-text"
      text.textContent = message

      const deleteBtn = document.createElement("div")
      deleteBtn.className = "dialogue-delete"
      deleteBtn.textContent = "×"
      deleteBtn.addEventListener("click", () => deleteImpatientMessage(index))

      item.appendChild(text)
      item.appendChild(deleteBtn)
      impatientList.appendChild(item)
    })
  }
}

// Serve the next waiting customer
function serveNextCustomer() {
  // Check if we have milktea to sell
  if (gameState.milkteaReady <= 0) {
    alert("No milktea ready to serve!")
    return
  }

  // Find a waiting customer
  let servedCustomer = false
  for (let i = 0; i < gameState.currentCustomers.length; i++) {
    const customer = gameState.currentCustomers[i]
    if (customer.state === "waiting") {
      sellMilktea(customer)
      servedCustomer = true
      break
    }
  }

  if (!servedCustomer) {
    alert("No customers waiting to be served!")
  }

  // Update button state
  updateButtonStates()
}

// Start milktea preparation process
function startMilkteaPreparation() {
  // Check if we have ingredients
  if (
    gameState.ingredients.milk <= 0 ||
    gameState.ingredients.tea <= 0 ||
    gameState.ingredients.pearls <= 0 ||
    gameState.ingredients.cups <= 0
  ) {
    alert("Not enough ingredients to make milktea!")
    playSound("error")
    return
  }

  // In hard mode, also check if we have the selected flavor
  

  // Check if preparation is already in progress
  if (gameState.preparationInProgress) {
    return
  }

  // Start preparation
  gameState.preparationInProgress = true
  gameState.currentPreparationStep = 0

  // Update status
  document.getElementById("preparation-status").textContent = "Preparing milktea..."

  // Disable make button during preparation
  document.getElementById("btn-make-milktea").disabled = true

  // Start preparation animation
  animatePreparationStep()
}

// Animate each step of the preparation process
function animatePreparationStep() {
  // Reset all steps
  document.querySelectorAll(".step-visual").forEach((step) => {
    step.classList.remove("active")
  })

  // Get current step
  let steps = ["milk", "tea"]

  // Add flavor step in hard mode
  if (gameState.hardMode) {
    steps.push("flavor")
  }

  steps = steps.concat(["pearls", "cup"])

  const currentStep = steps[gameState.currentPreparationStep]

  if (currentStep) {
    // Activate current step
    const stepElement = document.querySelector(`#step-${currentStep} .step-visual`)

    // Handle the flavor step which might not exist in the DOM yet
    if (currentStep === "flavor" && !stepElement) {
      // Skip to next step if element doesn't exist
      gameState.currentPreparationStep++
      animatePreparationStep()
      return
    }

    if (stepElement) {
      stepElement.classList.add("active")
    }

    // Update status
    let statusText = ""
    switch (currentStep) {
      case "milk":
        statusText = "Adding milk..."
        break
      case "tea":
        statusText = "Adding tea..."
        break
      case "flavor":
        statusText = `Adding ${gameState.selectedFlavor} flavor...`
        break
      case "pearls":
        statusText = "Adding pearls..."
        break
      case "cup":
        statusText = "Pouring into cup..."
        break
    }
    document.getElementById("preparation-status").textContent = statusText

    // Play preparation step sound
    if (typeof playGameSound === "function") {
      playGameSound("preparationStep", {
        rate: 0.8 + Math.random() * 0.4,
        volume: 0.6,
      });
    }

    // Move to next step after delay
    const stepTime = PREPARATION_TIME / (gameState.hardMode ? 5 : 4) / gameState.makingSpeed
    setTimeout(() => {
      gameState.currentPreparationStep++

      if (gameState.currentPreparationStep < steps.length) {
        animatePreparationStep()
      } else {
        finishPreparation()
      }
    }, stepTime)
  }
}

// Finish the preparation process
function finishPreparation() {
  // Use ingredients
  gameState.ingredients.milk--
  gameState.ingredients.tea--
  gameState.ingredients.pearls--
  gameState.ingredients.cups--

  // Use flavor ingredient in hard mode
  if (gameState.hardMode) {
    gameState.flavorIngredients[gameState.selectedFlavor]--
  }

  // Add milktea
  gameState.milkteaReady++

  // Reset preparation state
  gameState.preparationInProgress = false

  // Update status
  document.getElementById("preparation-status").textContent = "Milktea ready!"

  // Reset all steps
  document.querySelectorAll(".step-visual").forEach((step) => {
    step.classList.remove("active")
  })

  // Update analytics
  gameState.analytics.totalMilkteaMade++
  gameState.analytics.totalIngredientsUsed += gameState.hardMode ? 5 : 4 // 4 or 5 ingredients used

  // Update UI
  updateMilkteaCount()
  updateIngredientCounts()
  updateAnalyticsDisplay()
  updateButtonStates()

  // Add milktea to counter
  addMilkteaToCounter()

  // Play sound
  playSound("make")

  // Enable make button
  document.getElementById("btn-make-milktea").disabled = false
}

// Add a visual milktea to the counter
function addMilkteaToCounter() {
  const counter = document.getElementById("counter")
  if (!counter) return

  // Create milktea element
  const milkteaElement = document.createElement("div")
  milkteaElement.className = "milktea"
  milkteaElement.style.left = 50 + (gameState.milkteaReady - 1) * 30 + "px"
  milkteaElement.style.bottom = "30px"

  // Create milktea parts
  const liquid = document.createElement("div")
  liquid.className = "milktea-liquid"

  // Add flavor class if in hard mode
  if (gameState.hardMode) {
    liquid.classList.add(gameState.selectedFlavor)
  }

  const straw = document.createElement("div")
  straw.className = "milktea-straw"

  const pearls1 = document.createElement("div")
  pearls1.className = "milktea-pearls"

  const pearls2 = document.createElement("div")
  pearls2.className = "milktea-pearls"

  // Assemble milktea
  milkteaElement.appendChild(liquid)
  milkteaElement.appendChild(straw)
  milkteaElement.appendChild(pearls1)
  milkteaElement.appendChild(pearls2)

  // Add to counter
  counter.appendChild(milkteaElement)
}

// Remove a visual milktea from the counter
function removeMilkteaFromCounter() {
  const counter = document.getElementById("counter")
  if (!counter) return

  const milkteas = counter.querySelectorAll(".milktea")

  if (milkteas.length > 0) {
    counter.removeChild(milkteas[0])

    // Reposition remaining milkteas
    const remainingMilkteas = counter.querySelectorAll(".milktea")
    remainingMilkteas.forEach((milktea, index) => {
      milktea.style.left = 50 + index * 30 + "px"
    })
  }
}

// Sell milktea to a customer
function sellMilktea(customer) {
  if (gameState.milkteaReady <= 0) return false

  // Sell the milktea
  gameState.milkteaReady--

  // Calculate price and bonus/penalty in hard mode
  let price = gameState.sellingPrice
  let bonusText = ""

  if (gameState.hardMode && customer.preferredFlavor) {
    if (customer.preferredFlavor === gameState.selectedFlavor) {
      // Bonus for matching flavor
      price += 10
      bonusText = " (+10 flavor bonus!)"
    } else {
      // Penalty for wrong flavor
      price -= 5
      bonusText = " (-5 wrong flavor)"
    }
  }

  // Get payment
  addPesos(price)

  // Show floating pesos animation
  showFloatingPesos(customer.x, customer.element.offsetTop, price, bonusText)

  // Serve the customer
  if (customer.serve()) {
    gameState.customersServed++
    updateCustomerCount()

    // Track served customer in analytics
    gameState.analytics.customerHistory.push({
      timestamp: Date.now(),
      status: "served",
    })

    // Update hourly revenue
    const hourIndex = Math.floor((Date.now() - gameState.analytics.startTime) / (1000 * 60 * 60)) % 12
    gameState.analytics.hourlyRevenue[hourIndex] += price
  }

  // Play sounds
  playSound("sell")
  if (typeof playGameSound === "function") {
    playGameSound("cashRegister", { volume: 0.8 });
  }

  // Update analytics
  if (gameState.analytics) {
    gameState.analytics.totalSales++
    gameState.analytics.totalGoldCollected += price // For backward compatibility
    gameState.analytics.salesHistory.push({
      timestamp: Date.now(),
      amount: price,
    })
  }

  // Update UI
  updateMilkteaCount()
  updateAnalyticsDisplay()
  removeMilkteaFromCounter()

  return true
}

// Show floating pesos animation
function showFloatingPesos(x, y, amount, bonusText = "") {
  const shopPanel = document.getElementById("shop-panel")
  if (!shopPanel) return

  const floatingPesos = document.createElement("div")
  floatingPesos.className = "floating-pesos"
  floatingPesos.textContent = "+" + amount + "₱" + bonusText
  floatingPesos.style.left = x + "px"
  floatingPesos.style.top = y + "px"

  shopPanel.appendChild(floatingPesos)

  // Animate upward and fade out
  setTimeout(() => {
    floatingPesos.style.top = y - 50 + "px"
    floatingPesos.style.opacity = "0"
  }, 50)

  // Remove after animation
  setTimeout(() => {
    if (floatingPesos.parentNode) {
      floatingPesos.parentNode.removeChild(floatingPesos)
    }
  }, 1000)
}

// Buy ingredient
function buyIngredient(type) {
  const price = gameState.prices[type]

  if (gameState.pesos >= price) {
    // Spend pesos
    addPesos(-price)

    // Add ingredient - use bulk amount if upgrade purchased
    const amount = gameState.upgrades.bulkIngredients
      ? gameState.ingredientBulkAmount * 2
      : gameState.ingredientBulkAmount
    gameState.ingredients[type] += amount

    // Play sound
    playSound("buy")

    // Update UI
    updateIngredientCounts()
    updateButtonStates()
  } else {
    playSound("error")
    alert("Not enough pesos to buy " + type + "!")
  }
}



// Update flavor counts
function updateFlavorCounts() {
  for (const flavor in gameState.flavorIngredients) {
    const countElement = document.getElementById(`${flavor}-count`)
    if (countElement) {
      countElement.textContent = gameState.flavorIngredients[flavor]
    }
  }
}

// Buy upgrade
function buyUpgrade(type, price) {
  if (gameState.pesos >= price && !gameState.upgrades[type]) {
    // Spend pesos
    addPesos(-price)

    // Apply upgrade
    gameState.upgrades[type] = true

    // Apply upgrade effects
    switch (type) {
      case "blender":
        gameState.makingSpeed *= 1.2
        document.getElementById("upgrade-blender").classList.add("purchased")
        break
      case "premiumIngredients":
        gameState.sellingPrice += 5
        document.getElementById("upgrade-premium").classList.add("purchased")
        break
      case "autoServer":
        // Auto server will automatically sell milktea to waiting customers
        document.getElementById("upgrade-auto").classList.add("purchased")
        break
      case "shopExpansion":
        gameState.maxCustomers += 2
        document.getElementById("upgrade-expansion").classList.add("purchased")
        break
      case "socialMedia":
        gameState.customerRate *= 1.3
        document.getElementById("upgrade-social").classList.add("purchased")
        break
      case "loyaltyProgram":
        gameState.customerPatience *= 1.5
        document.getElementById("upgrade-loyalty").classList.add("purchased")
        break
      case "fasterBlender":
        gameState.makingSpeed *= 1.5
        document.getElementById("upgrade-faster").classList.add("purchased")
        break
      case "bulkIngredients":
        // Already handled in buyIngredient function
        document.getElementById("upgrade-bulk").classList.add("purchased")
        break
      case "deliveryService":
        // Start passive income
        gameState.passiveIncome = 5
        startPassiveIncome()
        document.getElementById("upgrade-delivery").classList.add("purchased")
        break
    }

    // Play sound
    playSound("upgrade")

    // Update analytics
    gameState.analytics.totalUpgrades++
    gameState.analytics.upgradeHistory.push({
      timestamp: Date.now(),
      type: type,
    })

    // Update UI
    updateAnalyticsDisplay()
    updateButtonStates()
  } else if (gameState.upgrades[type]) {
    playSound("error")
    alert("You already purchased this upgrade!")
  } else {
    playSound("error")
    alert("Not enough pesos to buy this upgrade!")
  }
}

// Toggle hard mode
function toggleHardMode() {
  // Play hard mode toggle sound
  if (typeof playGameSound === "function") {
    playGameSound("hardMode", { volume: 0.8 });
  }

  gameState.hardMode = !gameState.hardMode
  const hardModeToggle = document.getElementById("hard-mode-toggle")
  const btnHardMode = document.getElementById("btn-hard-mode")
  const body = document.body
  const flavorSelection = document.getElementById("flavor-selection")
  const flavorIngredients = document.getElementById("flavor-ingredients")

  if (gameState.hardMode) {
    hardModeToggle.textContent = "Hard Mode: ON"
    hardModeToggle.classList.add("active")
    if (btnHardMode) btnHardMode.textContent = "Disable Hard Mode"
    body.classList.add("hard-mode")
    flavorSelection.classList.add("visible")
    
    // Hide flavor ingredients panel as requested
    if (flavorIngredients) {
      flavorIngredients.classList.remove("visible")
    }

    // Make the game harder
    gameState.customerPatience *= 0.7 // Customers are less patient
    gameState.customerRate *= 1.5 // More customers arrive
    gameState.makingSpeed *= 0.8 // Slower preparation

    // Update preparation steps to include flavor
    updatePreparationSteps()

    // Select default flavor
    selectFlavor("okinawa")
    
    // Automatically enable floating mode if not already enabled
    if (!gameState.shopCounterFloating) {
      toggleFloatingShopCounter()
    }
    
    // Position flavor selection behind the shop counter
    positionFlavorSelectionPanel()
  } else {
    hardModeToggle.textContent = "Hard Mode: OFF"
    hardModeToggle.classList.remove("active")
    if (btnHardMode) btnHardMode.textContent = "Enable Hard Mode"
    body.classList.remove("hard-mode")
    flavorSelection.classList.remove("visible")
    flavorSelection.classList.remove("floating")
    flavorSelection.style.position = ""
    flavorSelection.style.top = ""
    flavorSelection.style.left = ""
    flavorSelection.style.width = ""
    flavorSelection.style.zIndex = ""
    
    if (flavorIngredients) {
      flavorIngredients.classList.remove("visible")
    }

    // Reset game difficulty
    gameState.customerPatience = 1.0
    gameState.customerRate = 1.0
    gameState.makingSpeed = 1.0

    // Reset preparation steps
    resetPreparationSteps()
  }

  // Update UI
  updateButtonStates()
}

// Update preparation steps for hard mode
function updatePreparationSteps() {
  const preparationArea = document.querySelector(".preparation-area")

  // Add flavor step if it doesn't exist
  if (!document.getElementById("step-flavor")) {
    const flavorStep = document.createElement("div")
    flavorStep.className = "preparation-step"
    flavorStep.id = "step-flavor"

    const stepLabel = document.createElement("div")
    stepLabel.className = "step-label"
    stepLabel.textContent = "3. Add Flavor"

    const stepVisual = document.createElement("div")
    stepVisual.className = "step-visual"

    flavorStep.appendChild(stepLabel)
    flavorStep.appendChild(stepVisual)

    // Insert after tea step
    const teaStep = document.getElementById("step-tea")
    teaStep.parentNode.insertBefore(flavorStep, teaStep.nextSibling)

    // Update the numbering of subsequent steps
    document.querySelector("#step-pearls .step-label").textContent = "4. Add Pearls"
    document.querySelector("#step-cup .step-label").textContent = "5. Pour in Cup"
  }
}

// Reset preparation steps for normal mode
function resetPreparationSteps() {
  // Remove flavor step if it exists
  const flavorStep = document.getElementById("step-flavor")
  if (flavorStep) {
    flavorStep.parentNode.removeChild(flavorStep)

    // Reset the numbering of subsequent steps
    document.querySelector("#step-pearls .step-label").textContent = "3. Add Pearls"
    document.querySelector("#step-cup .step-label").textContent = "4. Pour in Cup"
  }
}

// Select a flavor
function selectFlavor(flavor) {
  gameState.selectedFlavor = flavor

  // Update UI to show selected flavor
  document.querySelectorAll(".flavor-option").forEach((option) => {
    if (option.dataset.flavor === flavor) {
      option.classList.add("selected")
    } else {
      option.classList.remove("selected")
    }
  })
}

// Start passive income from delivery service
function startPassiveIncome() {
  if (gameState.passiveIncomeInterval) {
    clearInterval(gameState.passiveIncomeInterval)
  }

  gameState.passiveIncomeInterval = setInterval(() => {
    addPesos(gameState.passiveIncome)

    // Show floating notification
    const shopPanel = document.getElementById("shop-panel")
    if (shopPanel) {
      const notification = document.createElement("div")
      notification.className = "floating-pesos"
      notification.textContent = `+${gameState.passiveIncome}₱ (Delivery)`
      notification.style.left = "150px"
      notification.style.top = "100px"

      shopPanel.appendChild(notification)

      setTimeout(() => {
        notification.style.top = "50px"
        notification.style.opacity = "0"
      }, 50)

      setTimeout(() => {
        if (notification.parentNode) {
          notification.parentNode.removeChild(notification)
        }
      }, 1000)
    }
  }, 30000) // Every 30 seconds
}

// Add pesos to player's account
function addPesos(amount) {
  gameState.pesos += amount
  updatePesosCount()
  updateButtonStates()
}

// Update the displayed peso count
function updatePesosCount() {
  const pesoCount = document.getElementById("peso-count")
  if (pesoCount) {
    pesoCount.textContent = gameState.pesos
  }
}

// Update the displayed milktea count
function updateMilkteaCount() {
  const milkteaCount = document.getElementById("milktea-count")
  if (milkteaCount) {
    milkteaCount.textContent = gameState.milkteaReady
  }
}

// Update the displayed customer count
function updateCustomerCount() {
  const customerCount = document.getElementById("customer-count")
  if (customerCount) {
    customerCount.textContent = gameState.customersServed
  }

  const customerLostCount = document.getElementById("customer-lost-count")
  if (customerLostCount) {
    customerLostCount.textContent = gameState.customersLost
  }
}

// Update the displayed ingredient counts
function updateIngredientCounts() {
  const milkCount = document.getElementById("milk-count")
  const teaCount = document.getElementById("tea-count")
  const pearlsCount = document.getElementById("pearls-count")
  const cupsCount = document.getElementById("cups-count")

  if (milkCount) milkCount.textContent = gameState.ingredients.milk
  if (teaCount) teaCount.textContent = gameState.ingredients.tea
  if (pearlsCount) pearlsCount.textContent = gameState.ingredients.pearls
  if (cupsCount) cupsCount.textContent = gameState.ingredients.cups

  updateFlavorCounts()
}

// Update button enabled/disabled states
function updateButtonStates() {
  // Make milktea button
  const btnMakeMilktea = document.getElementById("btn-make-milktea")
  if (btnMakeMilktea) {
    let disabled =
      gameState.preparationInProgress ||
      gameState.ingredients.milk <= 0 ||
      gameState.ingredients.tea <= 0 ||
      gameState.ingredients.pearls <= 0 ||
      gameState.ingredients.cups <= 0

    // In hard mode, also check for the selected flavor
   
  }

  // Buy ingredient buttons
  const btnBuyMilk = document.getElementById("btn-buy-milk")
  const btnBuyTea = document.getElementById("btn-buy-tea")
  const btnBuyPearls = document.getElementById("btn-buy-pearls")
  const btnBuyCups = document.getElementById("btn-buy-cups")

  if (btnBuyMilk) btnBuyMilk.disabled = gameState.pesos < gameState.prices.milk
  if (btnBuyTea) btnBuyTea.disabled = gameState.pesos < gameState.prices.tea
  if (btnBuyPearls) btnBuyPearls.disabled = gameState.pesos < gameState.prices.pearls
  if (btnBuyCups) btnBuyCups.disabled = gameState.pesos < gameState.prices.cups

  // Upgrade buttons
  const btnNewBlender = document.getElementById("btn-new-blender")
  const btnPremiumIngredients = document.getElementById("btn-premium-ingredients")
  const btnAutoServer = document.getElementById("btn-auto-server")
  const btnShopExpansion = document.getElementById("btn-shop-expansion")
  const btnSocialMedia = document.getElementById("btn-social-media")

  if (btnNewBlender) btnNewBlender.disabled = gameState.pesos < 100 || gameState.upgrades.blender
  if (btnPremiumIngredients)
    btnPremiumIngredients.disabled = gameState.pesos < 150 || gameState.upgrades.premiumIngredients
  if (btnAutoServer) btnAutoServer.disabled = gameState.pesos < 200 || gameState.upgrades.autoServer
  if (btnShopExpansion) btnShopExpansion.disabled = gameState.pesos < 250 || gameState.upgrades.shopExpansion
  if (btnSocialMedia) btnSocialMedia.disabled = gameState.pesos < 300 || gameState.upgrades.socialMedia

  // Advanced upgrade buttons
  const btnLoyaltyProgram = document.getElementById("btn-loyalty-program")
  const btnFasterBlender = document.getElementById("btn-faster-blender")
  const btnBulkIngredients = document.getElementById("btn-bulk-ingredients")
  const btnDeliveryService = document.getElementById("btn-delivery-service")

  if (btnLoyaltyProgram) btnLoyaltyProgram.disabled = gameState.pesos < 350 || gameState.upgrades.loyaltyProgram
  if (btnFasterBlender) btnFasterBlender.disabled = gameState.pesos < 400 || gameState.upgrades.fasterBlender
  if (btnBulkIngredients) btnBulkIngredients.disabled = gameState.pesos < 450 || gameState.upgrades.bulkIngredients
  if (btnDeliveryService) btnDeliveryService.disabled = gameState.pesos < 500 || gameState.upgrades.deliveryService

  // Serve customer button
  const btnServeCustomer = document.getElementById("btn-serve-customer")
  if (btnServeCustomer) {
    // Enable only if there's milktea ready and at least one waiting customer
    let hasWaitingCustomer = false
    for (const customer of gameState.currentCustomers) {
      if (customer.state === "waiting") {
        hasWaitingCustomer = true
        break
      }
    }
    btnServeCustomer.disabled = gameState.milkteaReady <= 0 || !hasWaitingCustomer
  }

  // Flavor ingredient buttons in hard mode
  if (gameState.hardMode) {
    const btnBuyStrawberry = document.getElementById("btn-buy-strawberry")
    const btnBuyMango = document.getElementById("btn-buy-mango")
    const btnBuyCookies = document.getElementById("btn-buy-cookies")
    const btnBuyOkinawa = document.getElementById("btn-buy-okinawa")
    const btnBuyWintermelon = document.getElementById("btn-buy-wintermelon")

    if (btnBuyStrawberry) btnBuyStrawberry.disabled = gameState.pesos < gameState.prices.strawberry
    if (btnBuyMango) btnBuyMango.disabled = gameState.pesos < gameState.prices.mango
    if (btnBuyCookies) btnBuyCookies.disabled = gameState.pesos < gameState.prices.cookies
    if (btnBuyOkinawa) btnBuyOkinawa.disabled = gameState.pesos < gameState.prices.okinawa
    if (btnBuyWintermelon) btnBuyWintermelon.disabled = gameState.pesos < gameState.prices.wintermelon
  }
}

// Update analytics display
function updateAnalyticsDisplay() {
  const totalSales = document.getElementById("total-sales")
  const totalMilkteaMade = document.getElementById("total-milktea-made")
  const totalIngredientsUsed = document.getElementById("total-ingredients-used")
  const totalUpgrades = document.getElementById("total-upgrades")
  const customerSatisfaction = document.getElementById("customer-satisfaction")
  const avgSaleValue = document.getElementById("avg-sale-value")
  const hourlyIncome = document.getElementById("hourly-income")
  const businessInsights = document.getElementById("business-insights")

  if (totalSales) totalSales.textContent = gameState.analytics.totalSales
  if (totalMilkteaMade) totalMilkteaMade.textContent = gameState.analytics.totalMilkteaMade
  if (totalIngredientsUsed) totalIngredientsUsed.textContent = gameState.analytics.totalIngredientsUsed
  if (totalUpgrades) totalUpgrades.textContent = gameState.analytics.totalUpgrades

  // Calculate customer satisfaction
  const totalCustomers = gameState.customersServed + gameState.customersLost
  const satisfaction = totalCustomers > 0 ? Math.round((gameState.customersServed / totalCustomers) * 100) : 100

  if (customerSatisfaction) customerSatisfaction.textContent = satisfaction + "%"

  // Calculate average sale value
  const avgValue =
    gameState.analytics.totalSales > 0 ? Math.round((gameState.pesos / gameState.analytics.totalSales) * 10) / 10 : 0

  if (avgSaleValue) avgSaleValue.textContent = avgValue + "₱"

  // Calculate hourly income
  const hoursSinceStart = (Date.now() - gameState.analytics.startTime) / (1000 * 60 * 60)
  const hourlyRate = hoursSinceStart > 0 ? Math.round(gameState.pesos / hoursSinceStart) : 0

  if (hourlyIncome) hourlyIncome.textContent = hourlyRate + "₱"

  // Generate business insights
  if (businessInsights) {
    const insights = []

    if (satisfaction < 70) {
      insights.push("Customer satisfaction is low. Consider the Loyalty Program upgrade to increase customer patience.")
    }

    if (
      gameState.ingredients.milk < 5 ||
      gameState.ingredients.tea < 5 ||
      gameState.ingredients.pearls < 5 ||
      gameState.ingredients.cups < 5
    ) {
      insights.push("You're running low on ingredients. Stock up to avoid losing customers!")
    }

    if (gameState.analytics.totalSales > 20 && !gameState.upgrades.autoServer) {
      insights.push("Your business is growing! The Auto Server upgrade would help you serve customers faster.")
    }

    if (hourlyRate > 200 && !gameState.upgrades.deliveryService) {
      insights.push("Business is booming! Consider the Delivery Service for passive income.")
    }

    if (gameState.hardMode && satisfaction < 80) {
      insights.push("Hard Mode is challenging! Make sure to match customer flavor preferences for bonus income.")
    }

    if (insights.length === 0) {
      insights.push("Your business is running smoothly! Keep up the good work!")
    }

    businessInsights.innerHTML = insights.map((insight) => `<li>${insight}</li>`).join("")
  }

  
}

// Draw sales chart// Add this to your game.js file

function drawSalesChart() {
  const chartContainer = document.getElementById("sales-chart");
  if (!chartContainer) return;
  
  // Clear previous chart if it exists
  chartContainer.innerHTML = '<canvas id="salesCanvas"></canvas>';
  const ctx = document.getElementById('salesCanvas').getContext('2d');
  
  const history = gameState.analytics.salesHistory;
  if (!history || history.length < 2) {
    chartContainer.textContent = "Not enough data yet";
    return;
  }
  
  // Only show last 10 sales for clarity
  const recentHistory = history.slice(-10);
  
  // Prepare data for Chart.js
  const labels = recentHistory.map((_, index) => `Sale ${index + 1}`);
  const data = recentHistory.map(sale => sale.amount);
  
  new Chart(ctx, {
    type: 'line',
    data: {
      labels: labels,
      datasets: [{
        label: 'Sale Amount (₱)',
        data: data,
        fill: true,
        backgroundColor: 'rgba(217, 165, 102, 0.2)',
        borderColor: 'rgba(217, 165, 102, 1)',
        tension: 0.4
      }]
    },
    options: {
      responsive: true,
      plugins: {
        title: {
          display: true,
          text: 'Recent Sales'
        },
        tooltip: {
          callbacks: {
            label: function(context) {
              return `₱${context.raw}`;
            }
          }
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          title: {
            display: true,
            text: 'Amount (₱)'
          }
        }
      }
    }
  });
}

function drawCustomerChart() {
  const chartContainer = document.getElementById("customer-chart");
  if (!chartContainer) return;
  
  // Clear previous chart if it exists
  chartContainer.innerHTML = '<canvas id="customerCanvas"></canvas>';
  const ctx = document.getElementById('customerCanvas').getContext('2d');
  
  const history = gameState.analytics.customerHistory;
  if (!history || history.length < 2) {
    chartContainer.textContent = "Not enough data yet";
    return;
  }
  
  // Count served vs lost customers
  const served = history.filter(c => c.status === "served").length;
  const lost = history.filter(c => c.status === "lost").length;
  
  new Chart(ctx, {
    type: 'pie',
    data: {
      labels: ['Served', 'Lost'],
      datasets: [{
        data: [served, lost],
        backgroundColor: [
          'rgba(76, 175, 80, 0.8)',
          'rgba(244, 67, 54, 0.8)'
        ],
        borderColor: [
          'rgba(76, 175, 80, 1)',
          'rgba(244, 67, 54, 1)'
        ],
        borderWidth: 1
      }]
    },
    options: {
      responsive: true,
      plugins: {
        title: {
          display: true,
          text: 'Customer Retention'
        },
        tooltip: {
          callbacks: {
            label: function(context) {
              const total = served + lost;
              const percentage = Math.round((context.raw / total) * 100);
              return `${context.label}: ${context.raw} (${percentage}%)`;
            }
          }
        }
      }
    }
  });
}

function drawRevenueChart() {
  const chartContainer = document.getElementById("revenue-chart");
  if (!chartContainer) return;
  
  // Clear previous chart if it exists
  chartContainer.innerHTML = '<canvas id="revenueCanvas"></canvas>';
  const ctx = document.getElementById('revenueCanvas').getContext('2d');
  
  const hourlyData = gameState.analytics.hourlyRevenue;
  
  // Prepare labels (hours)
  const now = new Date();
  const currentHour = now.getHours();
  const labels = [];
  
  for (let i = 0; i < hourlyData.length; i++) {
    const hour = (currentHour - hourlyData.length + 1 + i + 24) % 24;
    labels.push(`${hour}:00`);
  }
  
  new Chart(ctx, {
    type: 'bar',
    data: {
      labels: labels,
      datasets: [{
        label: 'Revenue (₱)',
        data: hourlyData,
        backgroundColor: 'rgba(140, 94, 88, 0.8)',
        borderColor: 'rgba(140, 94, 88, 1)',
        borderWidth: 1
      }]
    },
    options: {
      responsive: true,
      plugins: {
        title: {
          display: true,
          text: 'Hourly Revenue'
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          title: {
            display: true,
            text: 'Revenue (₱)'
          }
        }
      }
    }
  });
}

// Update the updateAnalyticsDisplay function to use these new chart functions
function updateAnalyticsDisplay() {
  // Update analytics cards
  const totalSales = document.getElementById("total-sales");
  const totalMilkteaMade = document.getElementById("total-milktea-made");
  const totalIngredientsUsed = document.getElementById("total-ingredients-used");
  const totalUpgrades = document.getElementById("total-upgrades");
  const customerSatisfaction = document.getElementById("customer-satisfaction");
  const avgSaleValue = document.getElementById("avg-sale-value");
  const hourlyIncome = document.getElementById("hourly-income");
  const businessInsights = document.getElementById("business-insights");

  if (totalSales) totalSales.textContent = gameState.analytics.totalSales;
  if (totalMilkteaMade) totalMilkteaMade.textContent = gameState.analytics.totalMilkteaMade;
  if (totalIngredientsUsed) totalIngredientsUsed.textContent = gameState.analytics.totalIngredientsUsed;
  if (totalUpgrades) totalUpgrades.textContent = gameState.analytics.totalUpgrades;

  // Calculate customer satisfaction
  const totalCustomers = gameState.customersServed + gameState.customersLost;
  const satisfaction = totalCustomers > 0 ? Math.round((gameState.customersServed / totalCustomers) * 100) : 100;

  if (customerSatisfaction) customerSatisfaction.textContent = satisfaction + "%";

  // Calculate average sale value
  const avgValue =
    gameState.analytics.totalSales > 0 ? Math.round((gameState.pesos / gameState.analytics.totalSales) * 10) / 10 : 0;

  if (avgSaleValue) avgSaleValue.textContent = avgValue + "₱";

  // Calculate hourly income
  const hoursSinceStart = (Date.now() - gameState.analytics.startTime) / (1000 * 60 * 60);
  const hourlyRate = hoursSinceStart > 0 ? Math.round(gameState.pesos / hoursSinceStart) : 0;

  if (hourlyIncome) hourlyIncome.textContent = hourlyRate + "₱";

  // Generate business insights
  if (businessInsights) {
    const insights = [];

    if (satisfaction < 70) {
      insights.push("Customer satisfaction is low. Consider the Loyalty Program upgrade to increase customer patience.");
    }

    if (
      gameState.ingredients.milk < 5 ||
      gameState.ingredients.tea < 5 ||
      gameState.ingredients.pearls < 5 ||
      gameState.ingredients.cups < 5
    ) {
      insights.push("You're running low on ingredients. Stock up to avoid losing customers!");
    }

    if (gameState.analytics.totalSales > 20 && !gameState.upgrades.autoServer) {
      insights.push("Your business is growing! The Auto Server upgrade would help you serve customers faster.");
    }

    if (hourlyRate > 200 && !gameState.upgrades.deliveryService) {
      insights.push("Business is booming! Consider the Delivery Service for passive income.");
    }

    if (gameState.hardMode && satisfaction < 80) {
      insights.push("Hard Mode is challenging! Make sure to match customer flavor preferences for bonus income.");
    }

    if (insights.length === 0) {
      insights.push("Your business is running smoothly! Keep up the good work!");
    }

    businessInsights.innerHTML = insights.map((insight) => `<li>${insight}</li>`).join("");
  }

  // Draw the updated charts
  drawSalesChart();
  drawCustomerChart();
  drawRevenueChart();
}


// Start the game when page loads
window.addEventListener("load", initGame)
