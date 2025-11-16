const app = document.getElementById('app');

function renderBase(content = '') {
  app.innerHTML = `
    <div class="search-box">
      <input id="poke-search" type="text" placeholder="Digite o nome do pokémon para buscar..." />
      <button id="btn-search">Buscar</button>
      <button id="btn-list">Listar 20</button>
    </div>
    <div id="content">${content}</div>
    <p class="data-source">Dados da <strong>Poke API</strong> (pokeapi.co)</p>
  `;

  bindBaseEvents();
  bindDetailButtons();
}

function bindBaseEvents() {
  const searchBtn = document.getElementById('btn-search');
  const listBtn = document.getElementById('btn-list');
  const searchInput = document.getElementById('poke-search');

  if (searchBtn) {
    searchBtn.addEventListener('click', () => handleSearch(searchInput));
  }

  if (listBtn) {
    listBtn.addEventListener('click', loadPokemonList);
  }

  if (searchInput) {
    searchInput.addEventListener('keyup', (event) => {
      if (event.key === 'Enter') {
        handleSearch(searchInput);
      }
    });
  }
}

function handleSearch(input) {
  if (!input) return;
  const term = input.value.toLowerCase().trim();
  if (term) {
    loadPokemonByName(term);
  }
}

function bindDetailButtons() {
  document.querySelectorAll('.btn-detail').forEach((btn) => {
    btn.addEventListener('click', (event) => {
      const { name } = event.currentTarget.dataset;
      if (name) {
        loadPokemonByName(name);
      }
    });
  });
}

async function loadPokemonList() {
  renderBase('<p>Carregando lista...</p>');
  try {
    const res = await fetch('https://pokeapi.co/api/v2/pokemon?limit=20');
    if (!res.ok) throw new Error('Erro na API');
    const data = await res.json();

    const listHtml = `
      <h2>Lista de Pokémons</h2>
      <div class="poke-list">
        ${data.results
          .map(
            (pokemon, index) => `
              <div class="poke-card">
                <span>${index + 1}. ${pokemon.name}</span>
                <button data-name="${pokemon.name}" class="btn-detail">Detalhes</button>
              </div>
            `
          )
          .join('')}
      </div>
    `;

    renderBase(listHtml);
  } catch (err) {
    console.error(err);
    renderBase(`
      <h2>Erro ao carregar a lista de pokémons.</h2>
      <p>Tente novamente mais tarde.</p>
    `);
  }
}

async function loadPokemonByName(name) {
  renderBase('<p>Buscando pokémon...</p>');
  try {
    const res = await fetch(`https://pokeapi.co/api/v2/pokemon/${name}`);
    if (!res.ok) throw new Error('Pokémon não encontrado');
    const pokemon = await res.json();

    const types = pokemon.types.map((t) => t.type.name).join(', ');

    const html = `
      <h2>${pokemon.name} (#${pokemon.id})</h2>
      <div class="poke-detail">
        <img src="${pokemon.sprites.front_default}" alt="${pokemon.name}" />
        <div>
          <p><strong>Altura:</strong> ${pokemon.height}</p>
          <p><strong>Peso:</strong> ${pokemon.weight}</p>
          <p><strong>Tipo(s):</strong> ${types}</p>
          <p><strong>Base XP:</strong> ${pokemon.base_experience}</p>
        </div>
      </div>
    `;

    renderBase(html);
  } catch (err) {
    console.error(err);
    renderBase(`
      <h2>Erro ao carregar o pokémon.</h2>
      <p>Verifique se o nome está correto e tente novamente.</p>
    `);
  }
}

renderBase('<p>Carregando pokémons...</p>');
loadPokemonList();