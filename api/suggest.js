// /api/suggest.js - Vercel serverless function
export default async function handler(req, res) {
  // Enable CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  // Handle preflight OPTIONS request
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { ingredients } = req.body;
  const HF_API_TOKEN = process.env.HF_API_TOKEN;

  if (!HF_API_TOKEN) {
    console.error('HF_API_TOKEN environment variable not set');
    return res.json({ recipes: getFallbackRecipes() });
  }

  if (!ingredients) {
    return res.status(400).json({ error: 'Ingredients are required' });
  }

  const prompt = `Create exactly 3 different recipes using these ingredients: ${ingredients}. 
Return ONLY a valid JSON array in this exact format with no additional text:
[{"title":"Recipe Name","ingredients":["ingredient1","ingredient2","ingredient3"],"steps":["step1","step2","step3"]}]`;

  try {
    console.log('Calling Hugging Face API...');
    const response = await fetch('https://api-inference.huggingface.co/models/google/flan-t5-base', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${HF_API_TOKEN}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ 
        inputs: prompt,
        parameters: {
          max_new_tokens: 500,
          temperature: 0.7,
          return_full_text: false
        }
      })
    });

    if (!response.ok) {
      throw new Error(`HF API error: ${response.status}`);
    }

    const result = await response.json();
    console.log('HF API response:', result);

    // Parse the generated text
    let generatedText = result[0]?.generated_text || '';
    
    // Try to extract JSON from the response
    let recipes;
    try {
      // Look for JSON array in the response
      const jsonMatch = generatedText.match(/\[.*\]/s);
      if (jsonMatch) {
        recipes = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('No JSON array found in response');
      }
      
      // Validate the structure
      if (!Array.isArray(recipes) || recipes.length === 0) {
        throw new Error('Invalid recipe format');
      }
      
      // Ensure we have exactly 3 recipes
      recipes = recipes.slice(0, 3);
      
      // Fill to 3 if less than 3
      while (recipes.length < 3) {
        recipes.push(generateRecipeFromIngredients(ingredients, recipes.length + 1));
      }
      
    } catch (parseError) {
      console.error('Failed to parse HF response:', parseError);
      recipes = generateRecipesFromIngredients(ingredients);
    }

    return res.json({ recipes });

  } catch (error) {
    console.error('Error calling Hugging Face API:', error);
    return res.json({ recipes: generateRecipesFromIngredients(ingredients) });
  }
}

function generateRecipesFromIngredients(ingredients) {
  const ingredientList = ingredients.split(',').map(i => i.trim());
  
  return [
    {
      title: `${ingredientList[0] || 'Ingredient'} Sauté`,
      ingredients: [...ingredientList, "olive oil", "salt", "pepper", "garlic"],
      steps: [
        "Heat olive oil in a large pan over medium heat",
        "Add garlic and sauté for 1 minute until fragrant",
        `Add ${ingredientList.join(', ')} and cook for 8-10 minutes`,
        "Season with salt and pepper to taste",
        "Serve hot and enjoy!"
      ]
    },
    {
      title: `Roasted ${ingredientList[0] || 'Vegetable'} Medley`,
      ingredients: [...ingredientList, "olive oil", "herbs", "lemon juice", "salt"],
      steps: [
        "Preheat oven to 425°F (220°C)",
        `Chop ${ingredientList.join(' and ')} into even pieces`,
        "Toss with olive oil, herbs, and salt",
        "Roast for 25-30 minutes until tender and golden",
        "Drizzle with lemon juice before serving"
      ]
    },
    {
      title: `${ingredientList[0] || 'Fresh'} Soup`,
      ingredients: [...ingredientList, "vegetable broth", "onion", "bay leaf", "thyme"],
      steps: [
        "Sauté diced onion until translucent",
        `Add ${ingredientList.join(', ')} and cook for 5 minutes`,
        "Pour in vegetable broth and add bay leaf and thyme",
        "Simmer for 20-25 minutes until vegetables are tender",
        "Remove bay leaf, season to taste, and serve"
      ]
    }
  ];
}

function generateRecipeFromIngredients(ingredients, number) {
  const types = ['Stir-fry', 'Casserole', 'Pasta'];
  const type = types[number - 1] || 'Dish';
  
  return {
    title: `${ingredients} ${type}`,
    ingredients: [ingredients, "olive oil", "seasoning", "herbs"],
    steps: [
      `Prepare ${ingredients}`,
      "Heat oil in a pan",
      `Cook ${ingredients} until done`,
      "Season and serve"
    ]
  };
}

function getFallbackRecipes() {
  return [
    {
      title: "Simple Pasta Aglio e Olio",
      ingredients: ["Spaghetti", "Garlic", "Olive oil", "Red pepper flakes", "Parsley", "Parmesan"],
      steps: [
        "Cook spaghetti according to package directions",
        "Heat olive oil and sauté sliced garlic until golden",
        "Add red pepper flakes and cooked pasta",
        "Toss with chopped parsley and grated Parmesan",
        "Serve immediately with extra cheese"
      ]
    },
    {
      title: "Classic Vegetable Stir Fry",
      ingredients: ["Mixed vegetables", "Soy sauce", "Sesame oil", "Garlic", "Ginger", "Rice"],
      steps: [
        "Cook rice according to package instructions",
        "Heat oil in a wok over high heat",
        "Add garlic and ginger, stir for 30 seconds",
        "Add vegetables and stir-fry for 4-5 minutes",
        "Add soy sauce and serve over rice"
      ]
    },
    {
      title: "Herb-Crusted Baked Chicken",
      ingredients: ["Chicken breast", "Breadcrumbs", "Herbs", "Olive oil", "Lemon", "Salt"],
      steps: [
        "Preheat oven to 375°F (190°C)",
        "Mix breadcrumbs with herbs and olive oil",
        "Season chicken with salt and lemon juice",
        "Press herb mixture onto chicken",
        "Bake for 25-30 minutes until golden and cooked through"
      ]
    }
  ];
}