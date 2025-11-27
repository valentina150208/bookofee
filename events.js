// -----------------------------------------
// CONFIGURAÇÃO DO SUPABASE
// -----------------------------------------
const SUPABASE_URL = "https://jfwxmsprmeahumlegfwj.supabase.co";
const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Impmd3htc3BybWVhaHVtbGVnZndqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjI0Mzc1NDgsImV4cCI6MjA3ODAxMzU0OH0.CQdOFAL2h27FP9uEyqcKbBCr3Yd6r4JFpM1_cIGOxYU";

const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

// Elementos da tela
const eventsContainer = document.querySelector("#eventsContainer");
const createEventBtn = document.querySelector("#createEventBtn");
const createEventModal = document.querySelector("#createEventModal");
const closeEventModal = document.querySelector("#closeEventModal");

const registerModal = document.querySelector("#registerModal");
const closeRegisterModal = document.querySelector("#closeRegisterModal");

let selectedEventId = null;
let allEvents = [];

// ----------------------------------------------------
// UTIL: Abrir e fechar modal
// ----------------------------------------------------
function openModal(modal) {
    modal.style.display = "flex";
}

function closeModal(modal) {
    modal.style.display = "none";
}

// ----------------------------------------------------
// BOTÕES DE MODAL
// ----------------------------------------------------
createEventBtn.addEventListener("click", () => openModal(createEventModal));
closeEventModal.addEventListener("click", () => closeModal(createEventModal));
closeRegisterModal.addEventListener("click", () => closeModal(registerModal));

// ----------------------------------------------------
// DELETAR EVENTO
// ----------------------------------------------------
async function deleteEvent(eventId) {
    const confirmDelete = confirm("Tem certeza que deseja excluir este evento?");
    if (!confirmDelete) return;

    try {
        const { error } = await supabaseClient
            .from('events')
            .delete()
            .eq('id', eventId);

        if (error) {
            alert("Erro ao excluir: " + error.message);
            return;
        }

        alert("Evento excluído com sucesso!");
        loadEvents();

    } catch (err) {
        alert("Erro desconhecido: " + err.message);
    }
}

// ----------------------------------------------------
// BUSCAR EVENTOS
// ----------------------------------------------------
function searchEvents() {
    const term = document.getElementById("searchInput").value.toLowerCase();

    const filtered = allEvents.filter(event =>
        event.title.toLowerCase().includes(term) ||
        event.location.toLowerCase().includes(term) ||
        event.description.toLowerCase().includes(term)
    );

    displayEvents(filtered);
}

// ----------------------------------------------------
// LISTAR EVENTOS
// ----------------------------------------------------
function displayEvents(events) {
    eventsContainer.innerHTML = "";

    events.forEach(evt => {
        const div = document.createElement("div");
        div.className = "event";

        div.innerHTML = `
            <h3>${evt.title}</h3>
            <p>${evt.description}</p>

            <p class="small"><strong>Data:</strong> 
                ${new Date(evt.date).toLocaleDateString()}
            </p>

            <p class="small"><strong>Local:</strong> ${evt.location}</p>
            <p class="small"><strong>Vagas:</strong> ${evt.capacity}</p>

            <div class="btn-row">
                <button class="btn" onclick="openRegistration('${evt.id}')">
                    Inscrever-se
                </button>

                <button class="btn btn-excluir" onclick="deleteEvent('${evt.id}')">
                    Excluir
                </button>
            </div>
        `;

        eventsContainer.appendChild(div);
    });
}

// ----------------------------------------------------
// CARREGAR EVENTOS DO BANCO
// ----------------------------------------------------
async function loadEvents() {
    eventsContainer.innerHTML = `<p class="small">Carregando eventos...</p>`;

    const { data: events, error } = await supabaseClient
        .from("events")
        .select("*")
        .order("date", { ascending: true });

    if (error) {
        console.error(error);
        eventsContainer.innerHTML = "<p>Erro ao carregar eventos.</p>";
        return;
    }

    if (!events || events.length === 0) {
        eventsContainer.innerHTML = "<p>Nenhum evento disponível.</p>";
        return;
    }

    allEvents = events; // agora a busca funciona!
    displayEvents(events);
}

// ----------------------------------------------------
// CRIAR NOVO EVENTO
// ----------------------------------------------------
document.querySelector("#createEventForm").addEventListener("submit", async (e) => {
    e.preventDefault();

    const title = document.querySelector("#eventTitle").value.trim();
    const description = document.querySelector("#eventDescription").value.trim();
    const date = document.querySelector("#eventDate").value;
    const location = document.querySelector("#eventLocation").value.trim();
    const capacity = Number(document.querySelector("#eventCapacity").value);

    if (!title || !description || !date || !location || !capacity) {
        alert("Preencha todos os campos!");
        return;
    }

    const { error } = await supabaseClient
        .from("events")
        .insert([{ title, description, date, location, capacity }]);

    if (error) {
        alert("Erro ao criar evento!");
        console.error(error);
        return;
    }

    alert("Evento criado com sucesso!");
    closeModal(createEventModal);
    loadEvents();
});

// ----------------------------------------------------
// ABRIR MODAL DE INSCRIÇÃO
// ----------------------------------------------------
function openRegistration(eventId) {
    selectedEventId = eventId;
    openModal(registerModal);
}

// ----------------------------------------------------
// REALIZAR INSCRIÇÃO
// ----------------------------------------------------
document.querySelector("#registerForm").addEventListener("submit", async (e) => {
    e.preventDefault();

    const name = document.querySelector("#regName").value.trim();
    const email = document.querySelector("#regEmail").value.trim();
    const phone = document.querySelector("#regPhone").value.trim();

    if (!name || !email || !phone) {
        alert("Preencha todos os campos!");
        return;
    }

    const { error } = await supabaseClient
        .from("event_registrations")
        .insert([{ event_id: selectedEventId, name, email, phone }]);

    if (error) {
        alert("Erro ao fazer inscrição!");
        console.error(error);
        return;
    }

    alert("Inscrição realizada com sucesso!");
    closeModal(registerModal);
});

// ----------------------------------------------------
// INICIAR
// ----------------------------------------------------
loadEvents();
