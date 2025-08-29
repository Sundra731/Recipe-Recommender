const ingredientsInput = document.getElementById('ingredients-input');
        const suggestBtn = document.getElementById('suggest-btn');
        const loading = document.getElementById('loading');
        const recipesContainer = document.getElementById('recipes-container');
        const errorContainer = document.getElementById('error-container');

        // Fallback recipes
        const fallbackRecipes = [
            {
                title: "Simple Pasta with Garlic",
                ingredients: ["Pasta", "Garlic", "Olive oil", "Salt", "Pepper"],
                steps: [
                    "Cook pasta according to package instructions",
                    "Heat olive oil in a pan and sauté minced garlic",
                    "Toss cooked pasta with garlic oil",
                    "Season with salt and pepper to taste"
                ]
            },
            {
                title: "Basic Vegetable Stir Fry",
                ingredients: ["Mixed vegetables", "Soy sauce", "Oil", "Garlic", "Ginger"],
                steps: [
                    "Heat oil in a wok or large pan",
                    "Add garlic and ginger, stir for 30 seconds",
                    "Add vegetables and stir-fry for 3-5 minutes",
                    "Add soy sauce and toss to combine"
                ]
            },
            {
                title: "Classic Scrambled Eggs",
                ingredients: ["Eggs", "Butter", "Salt", "Pepper", "Milk"],
                steps: [
                    "Crack eggs into a bowl and whisk with milk",
                    "Heat butter in a non-stick pan over low heat",
                    "Pour in eggs and gently stir continuously",
                    "Season with salt and pepper when almost set"
                ]
            }
        ];

        // Simulate API call (since we can't actually deploy serverless functions in this environment)
        async function callRecipeAPI(ingredients) {
            // In a real deployment, this would call your serverless function
            // For demonstration, we'll simulate the API response
            
            return new Promise((resolve) => {
                setTimeout(() => {
                    // Simulate AI-generated recipes based on ingredients
                    const baseRecipes = [
                        {
                            title: `${ingredients} Skillet`,
                            ingredients: [ingredients, "Olive oil", "Salt", "Pepper", "Herbs"],
                            steps: [
                                `Prepare and chop ${ingredients}`,
                                "Heat olive oil in a large skillet",
                                `Add ${ingredients} and cook until tender`,
                                "Season with salt, pepper, and herbs to taste"
                            ]
                        },
                        {
                            title: `Roasted ${ingredients} Delight`,
                            ingredients: [ingredients, "Garlic", "Lemon", "Olive oil", "Thyme"],
                            steps: [
                                "Preheat oven to 400°F (200°C)",
                                `Cut ${ingredients} into even pieces`,
                                "Toss with olive oil, garlic, and thyme",
                                "Roast for 25-30 minutes until golden"
                            ]
                        },
                        {
                            title: `${ingredients} Soup`,
                            ingredients: [ingredients, "Broth", "Onion", "Carrots", "Celery"],
                            steps: [
                                "Sauté onion, carrots, and celery",
                                `Add ${ingredients} and broth`,
                                "Simmer for 20-25 minutes",
                                "Season and serve hot"
                            ]
                        }
                    ];
                    
                    resolve({ recipes: baseRecipes });
                }, 1500); // Simulate API delay
            });
        }

        function displayRecipes(recipes) {
            recipesContainer.innerHTML = '';
            
            recipes.forEach(recipe => {
                const card = document.createElement('div');
                card.className = 'recipe-card';
                
                const ingredientsList = recipe.ingredients
                    .map(ingredient => `<li>${ingredient}</li>`)
                    .join('');
                
                const stepsList = recipe.steps
                    .map(step => `<li>${step}</li>`)
                    .join('');
                
                card.innerHTML = `
                    <h2 class="recipe-title">${recipe.title}</h2>
                    <div class="recipe-section">
                        <h3>Ingredients</h3>
                        <ul class="ingredients-list">${ingredientsList}</ul>
                    </div>
                    <div class="recipe-section">
                        <h3>Instructions</h3>
                        <ol class="steps-list">${stepsList}</ol>
                    </div>
                `;
                
                recipesContainer.appendChild(card);
            });
        }

        function showError(message) {
            errorContainer.innerHTML = `<div class="error">${message}</div>`;
            setTimeout(() => {
                errorContainer.innerHTML = '';
            }, 5000);
        }

        async function handleSuggestRecipes() {
            const ingredients = ingredientsInput.value.trim();
            
            if (!ingredients) {
                showError('Please enter some ingredients first!');
                return;
            }
            
            // Show loading state
            loading.style.display = 'block';
            suggestBtn.disabled = true;
            errorContainer.innerHTML = '';
            recipesContainer.innerHTML = '';
            
            try {
                const response = await callRecipeAPI(ingredients);
                displayRecipes(response.recipes);
            } catch (error) {
                console.error('API Error:', error);
                showError('Failed to get recipe suggestions. Showing some basic recipes instead.');
                displayRecipes(fallbackRecipes);
            } finally {
                loading.style.display = 'none';
                suggestBtn.disabled = false;
            }
        }

        // Event listeners
        suggestBtn.addEventListener('click', handleSuggestRecipes);
        
        ingredientsInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                handleSuggestRecipes();
            }
        });

        // Auto-focus input on load
        ingredientsInput.focus();