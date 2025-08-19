const gameState = {
    hardMode: false,
    shopCounterFloating: false,
    customerPatience: 1.0,
    customerRate: 1.0,
    makingSpeed: 1.0,
    selectedFlavor: null,
  }
  
  // Dummy function for updateButtonStates
  // Replace this with the actual implementation if available
  function updateButtonStates() {
    // Placeholder implementation
    console.log("updateButtonStates called")
  }
  
  // Toggle hard mode
  function toggleHardMode() {
    gameState.hardMode = !gameState.hardMode
    const hardModeToggle = document.getElementById("hard-mode-toggle")
    const body = document.body
    const flavorSelection = document.getElementById("flavor-selection")
  
    if (gameState.hardMode) {
      hardModeToggle.textContent = "Hard Mode: ON"
      hardModeToggle.classList.add("active")
      body.classList.add("hard-mode")
      flavorSelection.classList.add("visible")
  
      // Position flavor selection if shop is floating
      updateFlavorSelectionPosition()
  
      // Make the game harder
      gameState.customerPatience *= 0.7 // Customers are less patient
      gameState.customerRate *= 1.5 // More customers arrive
      gameState.makingSpeed *= 0.8 // Slower preparation
  
      // Update preparation steps to include flavor
      updatePreparationSteps()
    } else {
      hardModeToggle.textContent = "Hard Mode: OFF"
      hardModeToggle.classList.remove("active")
      body.classList.remove("hard-mode")
      flavorSelection.classList.remove("visible")
      flavorSelection.classList.remove("floating")
  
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
  
  // Toggle floating shop counter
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
  
        // Update flavor selection position if in hard mode
        updateFlavorSelectionPosition()
      } else {
        shopPanel.classList.remove("floating")
        // Reset inline styles when docking
        shopPanel.style.top = ""
        shopPanel.style.left = ""
        toggleButton.textContent = "📌"
        toggleButton.title = "Float shop counter"
        toggleButton.classList.remove("active")
  
        // Update flavor selection position if in hard mode
        updateFlavorSelectionPosition()
      }
    }
  }
  
  // Update flavor selection position
  function updateFlavorSelectionPosition() {
    const shopPanel = document.getElementById("shop-panel")
    const flavorSelection = document.getElementById("flavor-selection")
  
    if (shopPanel && flavorSelection && gameState.hardMode) {
      if (gameState.shopCounterFloating) {
        // Move flavor selection to the left blank space
        flavorSelection.classList.add("floating")
  
        // Position it below the shop panel
        const shopPanelRect = shopPanel.getBoundingClientRect()
        flavorSelection.style.top = shopPanelRect.bottom + 10 + "px"
        flavorSelection.style.left = shopPanelRect.left + "px"
        flavorSelection.style.width = shopPanelRect.width + "px"
      } else {
        // Return flavor selection to its original position
        flavorSelection.classList.remove("floating")
        flavorSelection.style.top = ""
        flavorSelection.style.left = ""
        flavorSelection.style.width = ""
      }
    }
  }
  
  // Select flavor
  function selectFlavor(flavor) {
    gameState.selectedFlavor = flavor
  
    // Update UI
    document.querySelectorAll(".flavor-option").forEach((option) => {
      option.classList.remove("selected")
    })
    document.querySelector(`.flavor-option[data-flavor="${flavor}"]`).classList.add("selected")
  }
  
  // Function to update preparation steps to include flavor
  function updatePreparationSteps() {
    // Add flavor step to preparation steps
    const preparationArea = document.querySelector(".preparation-area")
  
    // Check if flavor step already exists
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
      if (teaStep && teaStep.nextSibling) {
        preparationArea.insertBefore(flavorStep, teaStep.nextSibling)
      } else if (teaStep) {
        preparationArea.appendChild(flavorStep)
      }
  
      // Update the numbering of subsequent steps
      const pearlsStep = document.getElementById("step-pearls")
      const cupStep = document.getElementById("step-cup")
  
      if (pearlsStep) {
        pearlsStep.querySelector(".step-label").textContent = "4. Add Pearls"
      }
  
      if (cupStep) {
        cupStep.querySelector(".step-label").textContent = "5. Pour in Cup"
      }
    }
  }
  
  // Function to reset preparation steps to default
  function resetPreparationSteps() {
    // Remove flavor step if it exists
    const flavorStep = document.getElementById("step-flavor")
    if (flavorStep) {
      flavorStep.parentNode.removeChild(flavorStep)
  
      // Reset the numbering of subsequent steps
      const pearlsStep = document.getElementById("step-pearls")
      const cupStep = document.getElementById("step-cup")
  
      if (pearlsStep) {
        pearlsStep.querySelector(".step-label").textContent = "3. Add Pearls"
      }
  
      if (cupStep) {
        cupStep.querySelector(".step-label").textContent = "4. Pour in Cup"
      }
    }
  }
  