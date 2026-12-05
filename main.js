// Логика приложения
const serverUrlInput = document.getElementById('serverUrl');
const saveUrlBtn = document.getElementById('saveUrlBtn');
const statusText = document.getElementById('status');
const teamInput = document.getElementById('teamInput');
const addTeamBtn = document.getElementById('addTeamBtn');
const teamsList = document.getElementById('teamsList');
const generateBtn = document.getElementById('generateBtn');
const resultsDiv = document.getElementById('results');
const roundsContainer = document.getElementById('roundsContainer');

let teams = [];

// Загрузка сохраненного URL
const savedUrl = localStorage.getItem('serverUrl');
if (savedUrl) {
  serverUrlInput.value = savedUrl;
  updateStatus('Сохранено', 'var(--accent)');
}

// Сохранение URL
saveUrlBtn.addEventListener('click', () => {
  const url = serverUrlInput.value.trim();
  if (url) {
    localStorage.setItem('serverUrl', url);
    updateStatus('Сохранено', 'var(--accent)');
  }
});

function updateStatus(text, color) {
  statusText.textContent = `Статус: ${text}`;
  statusText.style.color = color;
}

// Добавление команды
addTeamBtn.addEventListener('click', addTeam);
teamInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') addTeam();
});

function addTeam() {
  const name = teamInput.value.trim();
  if (name && !teams.includes(name)) {
    teams.push(name);
    teamInput.value = '';
    renderTeams();
  }
}

function renderTeams() {
  teamsList.innerHTML = '';
  teams.forEach((team, index) => {
    const tag = document.createElement('div');
    tag.className = 'team-tag';
    tag.innerHTML = `${team} <span data-index="${index}">×</span>`;
    teamsList.appendChild(tag);
  });

  // Удаление по клику на крестик
  document.querySelectorAll('.team-tag span').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const idx = e.target.getAttribute('data-index');
      teams.splice(idx, 1);
      renderTeams();
    });
  });
}

// Генерация жеребьёвки
generateBtn.addEventListener('click', async () => {
  const serverUrl = serverUrlInput.value.trim();
  if (!serverUrl) {
    alert('Сначала укажите адрес сервера!');
    return;
  }
  if (teams.length < 2) {
    alert('Нужно минимум 2 команды!');
    return;
  }

  updateStatus('Загрузка...', 'var(--primary)');
  
  try {
    const response = await fetch(`${serverUrl}/pairings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ participants: teams })
    });

    if (!response.ok) throw new Error('Ошибка сервера');
    
    const data = await response.json();
    renderResults(data);
    updateStatus('Успешно', 'var(--accent)');
  } catch {
    updateStatus('Ошибка подключения', '#ef4444');
    alert('Не удалось подключиться к серверу. Проверьте адрес и запущен ли сервер.');
  }
});

function renderResults(data) {
  roundsContainer.innerHTML = '';
  resultsDiv.classList.remove('hidden');

  data.rounds.forEach(round => {
    const roundDiv = document.createElement('div');
    roundDiv.className = 'round';
    roundDiv.innerHTML = `<h3>Тур ${round.round_number}</h3>`;

    round.pairs.forEach(pair => {
      const matchDiv = document.createElement('div');
      matchDiv.className = 'match';
      
      if (pair.player1 === null || pair.player2 === null) {
        const playingTeam = pair.player1 || pair.player2;
        matchDiv.innerHTML = `<span class="team-name">${playingTeam}</span> <span class="bye">— Пропускает тур</span>`;
      } else {
        matchDiv.innerHTML = `
          <span class="team-name">${pair.player1}</span>
          <span class="vs">VS</span>
          <span class="team-name">${pair.player2}</span>
        `;
      }
      roundDiv.appendChild(matchDiv);
    });
    roundsContainer.appendChild(roundDiv);
  });
}