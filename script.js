// Configurações
const API_KEY = '3fd2be6f0c70a2a598f084ddfb75487c';
const BASE_URL = 'https://api.themoviedb.org/3';
const IMG_BASE_URL = 'https://image.tmdb.org/t/p/w1280';
const DEFAULT_LANGUAGE = 'pt-BR';
const DEFAULT_PAGE = 1;

// Elementos DOM
const main = document.getElementById('main');
const form = document.getElementById('form');
const searchInput = document.getElementById('search');
const loadingIndicator = document.getElementById('loading');

// Estado da aplicação
let currentPage = DEFAULT_PAGE;
let isLoading = false;
let currentSearchTerm = '';

// Inicialização
document.addEventListener('DOMContentLoaded', () => {
  loadPopularMovies();
  setupIntersectionObserver();
});

// Formulário de busca
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  currentSearchTerm = searchInput.value.trim();
  currentPage = 1;
  
  if (currentSearchTerm) {
    await searchMovies(currentSearchTerm);
  } else {
    await loadPopularMovies();
  }
  
  searchInput.value = '';
});

// Carrega filmes populares
async function loadPopularMovies() {
  try {
    showLoading();
    const url = `${BASE_URL}/discover/movie?sort_by=popularity.desc&api_key=${API_KEY}&language=${DEFAULT_LANGUAGE}&page=${currentPage}`;
    const data = await fetchData(url);
    displayMovies(data.results);
  } catch (error) {
    showError('Erro ao carregar filmes populares');
  } finally {
    hideLoading();
  }
}

// Busca filmes
async function searchMovies(query) {
  try {
    showLoading();
    const url = `${BASE_URL}/search/movie?api_key=${API_KEY}&language=${DEFAULT_LANGUAGE}&query=${encodeURIComponent(query)}&page=${currentPage}`;
    const data = await fetchData(url);
    
    if (data.results.length === 0) {
      showNoResultsMessage(query);
    } else {
      displayMovies(data.results);
    }
  } catch (error) {
    showError('Erro ao buscar filmes');
  } finally {
    hideLoading();
  }
}

// Fetch com tratamento de erros
async function fetchData(url) {
  const response = await fetch(url);
  
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  
  return await response.json();
}

// Exibe os filmes na tela
function displayMovies(movies) {
  if (currentPage === 1) {
    main.innerHTML = '';
  }
  
  if (movies.length === 0) {
    main.innerHTML = '<div class="col-span-full text-center py-10"><p>Nenhum filme encontrado</p></div>';
    return;
  }
  
  movies.forEach(movie => {
    const movieElement = createMovieElement(movie);
    main.appendChild(movieElement);
  });
}

// Cria elemento HTML para um filme
function createMovieElement(movie) {
  const { title, poster_path, vote_average, overview, release_date } = movie;

  const col = document.createElement('div');
  col.className = 'col-12 col-sm-6 col-md-4 col-lg-3';

  const releaseYear = release_date ? new Date(release_date).getFullYear() : '';

  col.innerHTML = `
    <div class="card movie-card position-relative text-white h-100">

      <img 
        src="${poster_path ? IMG_BASE_URL + poster_path : 'https://via.placeholder.com/300x450'}"
        class="card-img-top movie-poster"
        alt="${title}"
      >

      <div class="card-body d-flex justify-content-between align-items-center">
        <h6 class="mb-0">${title} ${releaseYear ? `(${releaseYear})` : ''}</h6>
        <span class="fw-bold rating ${getRatingClass(vote_average)}">
          ${vote_average.toFixed(1)}
        </span>
      </div>

      <div class="overview">
        <h5>${title}</h5>
        <p>${overview || 'Sinopse não disponível.'}</p>
      </div>

    </div>
  `;

  return col;
}

// Determina a classe CSS baseada na avaliação
function getRatingClass(vote) {
  if (vote >= 8) return 'green';
  if (vote >= 5) return 'orange';
  return 'red';
}

// Scroll infinito com Intersection Observer
function setupIntersectionObserver() {
  const observer = new IntersectionObserver(
    (entries) => {
      if (entries[0].isIntersecting && !isLoading) {
        currentPage++;
        if (currentSearchTerm) {
          searchMovies(currentSearchTerm);
        } else {
          loadPopularMovies();
        }
      }
    },
    { threshold: 0.1 }
  );
  
  const sentinel = document.createElement('div');
  sentinel.id = 'sentinel';
  main.appendChild(sentinel);
  observer.observe(sentinel);
}

// Mostra mensagem quando não há resultados
function showNoResultsMessage(query) {
  main.innerHTML = `
    <div class="col-span-full text-center py-10">
      <p>Nenhum resultado encontrado para "${query}"</p>
      <button 
        onclick="loadPopularMovies()" 
        class="mt-4 bg-teal-500 hover:bg-teal-600 text-white px-4 py-2 rounded transition-colors"
      >
        Voltar para filmes populares
      </button>
    </div>
  `;
}

// Mostra erro
function showError(message) {
  const toast = document.createElement('div');
  toast.className = 'toast show';
  toast.textContent = message;
  document.body.appendChild(toast);
  
  setTimeout(() => {
    toast.remove();
  }, 3000);
}

// Controle de loading
function showLoading() {
  isLoading = true;
  loadingIndicator.classList.remove('hidden');
}

function hideLoading() {
  isLoading = false;
  loadingIndicator.classList.add('hidden');
}

// Exporta funções para uso global
window.loadPopularMovies = loadPopularMovies;
window.searchMovies = searchMovies;