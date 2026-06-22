let tarefas = [];
let timeLeft = 0;
let endTime = null;
let timerInterval = null;
let cronometroAtivo = false;
let cronometroPausado = false;

// Variáveis adicionais para controle de ciclos Pomodoro
let modoProdutividade = true; // true = Produtividade, false = Descanso
let totalProdutividade = 0;
let totalDescanso = 0;

// LOGICA REAL DE AUDIO DO PLAYER DE MUSICA (FONTES HTTPS ESTÁVEIS)
let tocandoMusica = false;
let playlistAtualIndex = 0;
let volumeMusica = 0.5; 
let audioPlayer = new Audio(); 

// Força o navegador a aceitar o streaming de áudio contínuo sem travar
audioPlayer.preload = "auto";

const playlistsNomes = [
    "Lofi Focus", "Jazz Café", "Ambient Nature", 
    "Piano Clássico", "Synthwave Focus", "Deep Focus"
];

// Links de streams HTTPS alternativos e públicos testados contra bloqueios
const playlistsUrls = [
    "https://stream.zeno.fm/037848682v8uv", // Lofi Alternativo
    "https://stream.zeno.fm/f3wvuxv7a0hvv", // Jazz
    "https://stream.zeno.fm/92928682v8uv", // Natureza / Chill
    "https://stream.zeno.fm/4qa63v0370hvv", // Piano
    "https://stream.zeno.fm/87g6c66370hvv", // Synthwave / Retro
    "https://stream.zeno.fm/084yc72at0hvv"  // Deep Focus 
];

// Gerenciamento de Tarefas
function adicionarTarefa() {
    const inputTarefa = document.getElementById("inputTarefa");
    let tarefa = inputTarefa.value.trim();
    const mensaje = document.getElementById("mensagem");

    if (tarefa == "") {
        mensaje.textContent = "Digite uma tarefa";
    } else {
        mensaje.textContent = "Tarefa adicionada com sucesso!";
        tarefas.push(tarefa);
        renderizarTarefas();
    }
    inputTarefa.value = "";
}

function renderizarTarefas() {
    const listaTarefas = document.getElementById("listaTarefas");
    listaTarefas.innerHTML = "";

    for (let i = 0; i < tarefas.length; i++) {
        let novaTarefa = document.createElement("li");
        novaTarefa.textContent = tarefas[i];

        let containerBotoes = document.createElement("div");

        let botaoEditar = document.createElement("button");
        botaoEditar.className = "btn-lista btn-editar";
        botaoEditar.textContent = "Editar";
        botaoEditar.onclick = () => editarTarefa(i);

        let botaoRemover = document.createElement("button");
        botaoRemover.className = "btn-lista btn-remover";
        botaoRemover.textContent = "Remover";
        botaoRemover.onclick = () => removerTarefa(i);

        containerBotoes.appendChild(botaoEditar);
        containerBotoes.appendChild(botaoRemover);
        novaTarefa.appendChild(containerBotoes);
        listaTarefas.appendChild(novaTarefa);
    }

    const btnLimpar = document.getElementById("btnLimpar");
    if (tarefas.length > 0) {
        btnLimpar.style.display = "block";
    } else {
        btnLimpar.style.display = "none";
    }
}

function removerTarefa(i) {
    tarefas.splice(i, 1);
    renderizarTarefas();
}

function editarTarefa(i) {
    let tarefaEditada = prompt("Edite a Tarefa:", tarefas[i]);
    if (tarefaEditada && tarefaEditada.trim() !== "") {
        tarefas[i] = tarefaEditada.trim();
        renderizarTarefas();
    }
}

function limparLista() {
    tarefas.length = 0;
    renderizarTarefas();
    const mensaje = document.getElementById("mensagem");
    mensaje.textContent = "Lista de Tarefas Limpa";
}

function toggleTheme() {
    const body = document.documentElement;
    const themeBtn = document.getElementById('themeBtn');
    if (body.getAttribute('data-theme') === 'light') {
        body.removeAttribute('data-theme');
        themeBtn.innerText = '🌙';
    } else {
        body.setAttribute('data-theme', 'light');
        themeBtn.innerText = '☀️';
    }
}

// Lógica Pomodoro & Cronômetro
function toggleCronometro() {
    const btn = document.getElementById('btn-cronometro');
    const status = document.getElementById('status-tempo');
    const seletor = document.getElementById('intervalo');

    if (!cronometroAtivo) {
        const minutosSelecionados = parseInt(seletor.value);
        endTime = Date.now() + (minutosSelecionados * 60 * 1000);
        cronometroAtivo = true;
        cronometroPausado = false;

        btn.innerText = "Parar Cronômetro";
        btn.classList.add('ativo');
        status.innerText = `Monitorando (${modoProdutividade ? 'Produtividade' : 'Descanso'}) a cada ${minutosSelecionados} min.`;
        startTimer();
    } else {
        pararEAnularCronometroCompleto();
    }
}

function startTimer() {
    clearInterval(timerInterval);

    timerInterval = setInterval(() => {
        timeLeft = Math.max(0, Math.floor((endTime - Date.now()) / 1000));
        updateTimerDisplay();

        if (timeLeft <= 0) {
            clearInterval(timerInterval);
            processarFimDeCiclo();
        }
    }, 1000);
}

function togglePausarCronometro() {
    const btnPausar = document.getElementById('btn-pausarcronometro');
    const status = document.getElementById('status-tempo');

    if (cronometroAtivo && !cronometroPausado) {
        clearInterval(timerInterval);
        cronometroAtivo = false;
        cronometroPausado = true;
        
        if (btnPausar) btnPausar.innerText = "Continuar";
        if (status) status.innerText = 'Cronômetro pausado';
    } else if (cronometroPausado) {
        endTime = Date.now() + (timeLeft * 1000);
        cronometroAtivo = true;
        cronometroPausado = false;
        
        const seletor = document.getElementById('intervalo');
        if (btnPausar) btnPausar.innerText = "Pausar Cronômetro";
        if (status) status.innerText = `Monitorando a cada ${seletor.value} min.`;
        
        startTimer();
    }
}

function pararEAnularCronometroCompleto() {
    clearInterval(timerInterval);
    timeLeft = 0;
    endTime = null;
    cronometroAtivo = false;
    cronometroPausado = false;

    totalProdutividade = 0;
    totalDescanso = 0;
    document.getElementById("count-produtividade").innerText = "0";
    document.getElementById("count-descanso").innerText = "0";
    
    modoProdutividade = true;
    document.getElementById("pomodoro-modo-titulo").innerText = "Sessão: Produtividade";

    tarefas = [];
    renderizarTarefas();
    const mensaje = document.getElementById("mensagem");
    if(mensaje) mensaje.textContent = "";

    const btnPausar = document.getElementById('btn-pausarcronometro');
    if (btnPausar) btnPausar.innerText = "Pausar Cronômetro";
    
    updateTimerDisplay();
    resetaInterfaceBotao(false);
}

function resetaInterfaceBotao(tempoEsgotado = false) {
    cronometroAtivo = false;
    cronometroPausado = false;
    const btn = document.getElementById('btn-cronometro');
    const status = document.getElementById('status-tempo');

    if (btn) {
        btn.innerText = "Iniciar Cronômetro";
        btn.classList.remove('ativo');
    }

    if (status) {
        status.innerText = tempoEsgotado ? "Tempo Esgotado!" : "Cronômetro parado.";
    }
}

function updateTimerDisplay() {
    let minutes = Math.floor(timeLeft / 60);
    let seconds = timeLeft % 60;
    const timeString = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    
    const timerElement = document.getElementById('timer');
    if (timerElement) {
        timerElement.innerText = timeString;
    }

    if (cronometroAtivo || cronometroPausado) {
        document.title = `(${timeString}) Pomodoro`;
    } else {
        document.title = "Pomodoro & Lista de Tarefas";
    }
}

function processarFimDeCiclo() {
    if (modoProdutividade) {
        totalProdutividade++;
        document.getElementById("count-produtividade").innerText = totalProdutividade;
        alert("Excelente! Tempo de produtividade concluído. Iniciando descanso.");
        modoProdutividade = false;
        document.getElementById("pomodoro-modo-titulo").innerText = "Sessão: Descanso";
    } else {
        totalDescanso++;
        document.getElementById("count-descanso").innerText = totalDescanso;
        alert("Descanso finalizado! Hora de voltar ao foco.");
        modoProdutividade = true;
        document.getElementById("pomodoro-modo-titulo").innerText = "Sessão: Produtividade";
    }

    const minutosSelecionados = parseInt(document.getElementById('intervalo').value);
    endTime = Date.now() + (minutosSelecionados * 60 * 1000);
    cronometroAtivo = true;
    startTimer();
}

function addTimer(minutes) {
    timeLeft += minutes * 60;
    if (endTime) {
        endTime += minutes * 60 * 1000;
    }
    updateTimerDisplay();
}

// Lógica de Controle do Card de Música
function toggleCardMusica() {
    const checkBox = document.getElementById("musicaToggleCheck");
    const cardMusica = document.getElementById("cardMusicaContainer");

    if (checkBox.checked) {
        cardMusica.style.display = "block";
    } else {
        cardMusica.style.display = "none";
        if (tocandoMusica) {
            togglePlayMusica();
        }
    }
}

function selecionarPlaylist(index) {
    playlistAtualIndex = index;
    
    const cards = document.querySelectorAll(".card-spotify");
    cards.forEach((card, idx) => {
        if (idx === index) {
            card.classList.add("active-playlist");
        } else {
            card.classList.remove("active-playlist");
        }
    });

    document.getElementById("current-track-title").innerText = playlistsNomes[playlistAtualIndex];
    
    // Altera a fonte de áudio limpando instâncias anteriores para evitar travamentos
    audioPlayer.pause();
    audioPlayer.src = playlistsUrls[playlistAtualIndex];
    audioPlayer.load(); 
    audioPlayer.volume = volumeMusica;

    if (tocandoMusica) {
        audioPlayer.play().catch(err => console.log("Erro de reprodução: ", err));
    } else {
        togglePlayMusica();
    }
}

function togglePlayMusica() {
    const btnPlay = document.getElementById("btn-play-musica");
    
    if (!tocandoMusica) {
        if (!audioPlayer.src || audioPlayer.src === "" || audioPlayer.src !== playlistsUrls[playlistAtualIndex]) {
            audioPlayer.src = playlistsUrls[playlistAtualIndex];
            audioPlayer.load();
        }
        
        audioPlayer.volume = volumeMusica;
        
        audioPlayer.play()
            .then(() => {
                tocandoMusica = true;
                btnPlay.innerText = "⏸";
            })
            .catch(err => {
                console.log("O navegador exigiu uma ação física prévia do usuário.", err);
                // Força nova tentativa de carregamento limpo
                audioPlayer.load();
                audioPlayer.play().then(() => {
                    tocandoMusica = true;
                    btnPlay.innerText = "⏸";
                });
            });
    } else {
        audioPlayer.pause();
        tocandoMusica = false;
        btnPlay.innerText = "▶";
    }
}

function proximaPlaylist() {
    let novoIndex = (playlistAtualIndex + 1) % playlistsNomes.length;
    selecionarPlaylist(novoIndex);
}

function playlistAnterior() {
    let novoIndex = (playlistAtualIndex - 1 + playlistsNomes.length) % playlistsNomes.length;
    selecionarPlaylist(novoIndex);
}

function ajustarVolume(valor) {
    volumeMusica = valor / 100;
    audioPlayer.volume = volumeMusica;
}

document.addEventListener('DOMContentLoaded', () => {
    updateTimerDisplay();
});



