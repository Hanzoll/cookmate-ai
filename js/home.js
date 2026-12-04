
const API_URL = 'https://tdhanushkumar-ai-food-maker.hf.space/api/search';
const FLUX_SPACE = 'black-forest-labs/FLUX.1-schnell';

const recipeForm = document.querySelector('#recipe-form');
const dishInput = document.querySelector('#dish');
const recipeMessage = document.querySelector('#recipe-message');

const resultBox = document.querySelector('#recipe-result');
const recipeContent = document.querySelector('#recipe-content');
const emptyState = document.querySelector('#recipe-empty-state');
const loadingState = document.querySelector('#recipe-loading-state');
const errorState = document.querySelector('#recipe-error-state');
const errorMessage = document.querySelector('#recipe-error-message');
const imageEmpty = document.querySelector('#image-empty');

const generateButton = recipeForm.querySelector('button[type="submit"]');
const imageResult = document.querySelector('#image-result');
const imageMessage = document.querySelector('#image-message');
const generatedImage = document.querySelector('#generated-image');
const imageDownload = document.querySelector('#image-download');
const imageRetryButton = document.querySelector('#image-retry');

function setRecipeState(state, message = '') {
  emptyState.hidden = state !== 'empty';
  loadingState.hidden = state !== 'loading';
  errorState.hidden = state !== 'error';
  recipeContent.hidden = state !== 'ready';
  if (state === 'error') errorMessage.textContent = message;
}

document.querySelector('#recipe-retry').addEventListener('click', () => {
  recipeForm.requestSubmit();
});

generatedImage.addEventListener('error', () => {
  generatedImage.hidden = true;
  imageEmpty.hidden = false;
  imageResult.classList.add('has-error');
  imageDownload.hidden = true;
  imageMessage.textContent = 'The Space returned an image, but the browser could not load it. Please generate it again.';
  imageRetryButton.hidden = false;
});

imageRetryButton.addEventListener('click', () => {
  const dish = dishInput.value.trim();
  if (dish) generateDishImage(dish);
});

async function generateDishImage(dish) {
  imageResult.hidden = false;
  imageResult.classList.remove('has-error');
  imageEmpty.hidden = false;
  imageMessage.textContent = 'Connecting to FLUX.1-schnell…';
  generatedImage.hidden = true;
  imageDownload.hidden = true;
  imageRetryButton.hidden = true;

  try {
    const { Client } = await import('https://cdn.jsdelivr.net/npm/@gradio/client/+esm');
    const client = await Client.connect(FLUX_SPACE);
    imageMessage.textContent = 'Generating your image. The Space may take a moment to wake up or find an available GPU…';
    const result = await client.predict('/infer', {
      prompt: dish,
      seed: 0,
      randomize_seed: true,
      width: 1024,
      height: 1024,
      num_inference_steps: 4
    });

    const output = result.data?.[0];
    const returnedUrl = typeof output === 'string'
      ? output
      : output?.url || output?.path;
    const imageUrl = returnedUrl && /^(https?:|data:|blob:)/i.test(returnedUrl)
      ? returnedUrl
      : returnedUrl
        ? new URL(
          returnedUrl.startsWith('/') ? returnedUrl : `/file=${returnedUrl}`,
          'https://black-forest-labs-flux-1-schnell.hf.space'
        ).href
        : '';
    if (!imageUrl) throw new Error('The image service returned no image.');

    generatedImage.src = imageUrl;
    generatedImage.alt = `AI-generated food image of ${dish}`;
    generatedImage.hidden = false;
    imageEmpty.hidden = true;
    imageDownload.href = imageUrl;
    imageDownload.hidden = false;
    imageMessage.textContent = '';
  } catch (error) {
    imageResult.classList.add('has-error');
    console.error('Image generation error:', error);
    const detail = String(error?.message || error);
    if (/dynamically imported module|origin null|cors/i.test(detail)) {
      imageMessage.textContent = 'The browser could not load the image service. Open this page from a local web server (http://localhost) or an HTTPS site, then try again.';
    } else if (/quota|zero.?gpu|gpu limit|runs limit|credits exceeded|429/i.test(detail)) {
      imageMessage.textContent = 'Hugging Face ZeroGPU quota is exhausted or busy. Please wait and try again later.';
    } else if (/token|unauthorized|forbidden|401|403|access/i.test(detail)) {
      imageMessage.textContent = 'Hugging Face could not provide access to the image service. Please try again later.';
    } else {
      imageMessage.textContent = `Image generation failed: ${detail}`;
    }
    imageRetryButton.hidden = false;
  }
}

// Create HTML elements safely using textContent.
function addText(parent, tag, text, className = '') {
  const element = document.createElement(tag);

  if (className) {
    element.className = className;
  }

  element.textContent = text;
  parent.append(element);

  return element;
}

// Display the generated recipe.
function showRecipe(data) {
  const food = data.food;

  if (!food) {
    throw new Error(data.message || data.error || 'No recipe was returned.');
  }

  recipeContent.replaceChildren();

  addText(recipeContent, 'h3', food.name || 'Your Recipe');

  // Recipe details.
  const details = [
    food.cuisine,
    food.category,
    food.prep_time && `Prep: ${food.prep_time}`,
    food.cook_time && `Cook: ${food.cook_time}`,
    food.servings && `Serves: ${food.servings}`,
    food.difficulty && `Difficulty: ${food.difficulty}`
  ].filter(Boolean);

  if (details.length) {
    const meta = document.createElement('p');
    meta.className = 'recipe-meta';
    details.forEach((detail) => {
      addText(meta, 'span', detail, 'recipe-meta-item');
    });
    recipeContent.append(meta);
  }

  // Ingredient checklist.
  if (Array.isArray(food.ingredients) && food.ingredients.length) {
    addText(recipeContent, 'h4', 'Ingredients');

    const checklist = document.createElement('ul');
    checklist.className = 'preview-list recipe-ingredients';

    const progress = addText(
      recipeContent,
      'p',
      `0 of ${food.ingredients.length} ingredients checked`,
      'checklist-progress'
    );

    const updateProgress = () => {
      const checked = checklist.querySelectorAll('input:checked').length;

      progress.textContent =
        `${checked} of ${food.ingredients.length} ingredients checked`;
    };

    food.ingredients.forEach((ingredient) => {
      const item = document.createElement('li');
      const label = document.createElement('label');
      const checkbox = document.createElement('input');
      const text = document.createElement('span');

      checkbox.type = 'checkbox';

      const quantity = ingredient.quantity
        ? `${ingredient.quantity} `
        : '';

      text.textContent =
        `${quantity}${ingredient.name || ''}`.trim();

      checkbox.addEventListener('change', () => {
        item.classList.toggle('is-checked', checkbox.checked);
        updateProgress();
      });

      label.append(checkbox, text);
      item.append(label);
      checklist.append(item);
    });

    recipeContent.append(checklist);
  }

  // Cooking instructions.
  if (Array.isArray(food.steps) && food.steps.length) {
    addText(recipeContent, 'h4', 'Steps');

    const steps = document.createElement('ol');
    steps.className = 'recipe-steps';

    food.steps.forEach((step) => {
      const item = document.createElement('li');
      item.textContent = step;
      steps.append(item);
    });

    recipeContent.append(steps);
  }

  // YouTube cooking video.
  if (data.youtube?.url) {
    try {
      const videoURL = new URL(data.youtube.url);

      if (['https:', 'http:'].includes(videoURL.protocol)) {
        addText(recipeContent, 'h4', 'Watch a Cooking Video');

        const link = document.createElement('a');

        link.href = videoURL.href;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';

        link.textContent = data.youtube.title
          ? `Watch: ${data.youtube.title} ↗`
          : 'Watch Cooking Video ↗';

        link.className = 'text-link';

        recipeContent.append(link);
      }
    } catch {
      // Ignore invalid video URLs.
    }
  }

  // Related food recommendations.
  if (Array.isArray(data.related_foods) && data.related_foods.length) {
    const related = data.related_foods
      .map((item) => typeof item === 'string' ? item : item.name)
      .filter(Boolean);

    if (related.length) {
      addText(
        recipeContent,
        'h4',
        'You Might Also Like'
      );

      addText(
        recipeContent,
        'p',
        related.join(' · '),
        'recipe-meta'
      );
    }
  }
}

// Display readable errors.
function getErrorMessage(error) {
  const message = String(error?.message || error);

  if (/failed to fetch|network|fetch|connect|offline|cors/i.test(message)) {
    return 'Could not connect to the recipe service. Please check your internet connection and try again.';
  }

  return `Recipe generation failed: ${message}`;
}

// Generate recipe.
recipeForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  const request = dishInput.value.trim();

  if (!request) return;

  // Start image generation from the same text while the recipe is being prepared.
  generateDishImage(request);

  generateButton.disabled = true;
  generateButton.textContent = 'Cooking...';

  recipeMessage.classList.remove('error');
  recipeMessage.textContent = 'Looking for your recipe...';

  setRecipeState('loading');

  try {
    const response = await fetch(API_URL, {
      method: 'POST',

      headers: {
        'Content-Type': 'application/json'
      },

      body: JSON.stringify({
        food: request
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.message ||
        data.error ||
        `Request failed (${response.status})`
      );
    }

    if (!data.success) {
      throw new Error(
        data.message ||
        data.error ||
        'No matching recipe found.'
      );
    }

    showRecipe(data);

    setRecipeState('ready');
    recipeMessage.textContent = 'Your recipe is ready!';

    // Keep the image panel informative while image generation is pending or unavailable.
    if (generatedImage.hidden) {
      const emptyLabel = imageEmpty.querySelector('p');
      if (emptyLabel) {
        emptyLabel.textContent = imageResult.classList.contains('has-error')
          ? 'Image unavailable'
          : 'Preparing your dish image...';
      }
      imageEmpty.hidden = false;
    }

    resultBox.scrollIntoView({ behavior: 'smooth', block: 'start' });

  } catch (error) {
    recipeMessage.classList.add('error');
    recipeMessage.textContent = getErrorMessage(error);
    setRecipeState('error', getErrorMessage(error));

  } finally {
    generateButton.disabled = false;
    generateButton.innerHTML =
      'Generate recipe <span aria-hidden="true">→</span>';
  }
});

// Suggested dishes.
document.querySelectorAll('[data-suggestion]').forEach((button) => {
  button.addEventListener('click', () => {
    dishInput.value = button.dataset.suggestion;
    dishInput.focus();
    recipeMessage.textContent = '';
  });
});

// Mobile navigation.
document.querySelectorAll('.menu-toggle').forEach((button) => {
  button.addEventListener('click', () => {
    const nav = document.querySelector('#site-nav');
    const open = nav.classList.toggle('open');

    button.setAttribute('aria-expanded', String(open));
  });
});
