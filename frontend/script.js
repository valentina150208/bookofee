let events = [];

//backup
async function loadEvents() {
  try {
    const res = await fetch("/api/events");
    events = await res.json();
    renderEvents();
  } catch (err) {
    console.error("Erro ao carregar eventos", err);
  }
}

window.onload = loadEvents;



// Formatação de datas

function fmt(dtStr) {
  const d = new Date(dtStr);
  if (isNaN(d)) return dtStr;
  return d.toLocaleString("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}



// Renderização de eventos

function renderEvents() {
  const grid = document.getElementById("eventsGrid");
  const q = document.getElementById("q").value.toLowerCase();
  const filter = document.getElementById("filterDate").value;
  const now = new Date();

  const filtered = events.filter(ev => {
    if (q) {
      const hay = (ev.title + " " + (ev.description || "") + " " + (ev.location || "")).toLowerCase();
      if (!hay.includes(q)) return false;
    }
    if (filter === "upcoming") return new Date(ev.date) >= now;
    if (filter === "past") return new Date(ev.date) < now;
    return true;
  });

  document.getElementById("count").textContent = filtered.length;

  grid.innerHTML = filtered
    .map(ev => `
      <article class="event" data-id="${ev.id}">
        <div>
          <div style="display:flex;justify-content:space-between;align-items:center">
            <h3>${ev.title}</h3>
            <div class="pill">${fmt(ev.date)}</div>
          </div>
          <div class="small" style="margin-top:6px">${ev.location} · Vagas: ${ev.capacity}</div>
          <p class="small" style="margin-top:8px">${ev.description}</p>
        </div>

        <div style="display:flex;gap:8px;justify-content:flex-end;align-items:center;margin-top:8px">
          <button class="btn" onclick="openDetails('${ev.id}')">Detalhes</button>
          <button class="btn" style="background:linear-gradient(90deg,#3c8b5a,#4fbf7b)" onclick="openRegister('${ev.id}')">Inscrever-se</button>
          <button class="btn" style="background:#b3261e" onclick="deleteEvent('${ev.id}')">Excluir</button>
        </div>
      </article>
    `)
    .join("");

  renderSide();
}

function renderSide() {
  const side = document.getElementById("sideList");
  const upcoming = events
    .slice()
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .slice(0, 3);

  side.innerHTML = upcoming
    .map(ev => `
      <div style="display:flex;gap:10px;align-items:center">
        <div style="flex:1">
          <div style="font-weight:600">${ev.title}</div>
          <div class="small">${fmt(ev.date)}</div>
        </div>
        <button class="btn" onclick="openDetails('${ev.id}')">Ver</button>
      </div>
    `)
    .join("");
}



//post para criar evento

function openCreate() {
  const modal = document.createElement("div");
  modal.className = "modal-backdrop";

  modal.innerHTML = `
    <div class="modal">
      <div style="display:flex;justify-content:space-between;align-items:center">
        <h3>Criar evento</h3>
        <button class="btn" style="background:#ccc;color:#222"
          onclick="document.body.removeChild(this.closest('.modal-backdrop'))">
          Fechar
        </button>
      </div>

      <form id="createForm">
        <div class="row">
          <label class="small">Título</label>
          <input name="title" required>
        </div>

        <div class="row">
          <label class="small">Descrição</label>
          <textarea name="description"></textarea>
        </div>

        <div class="form-grid">
          <div>
            <label class="small">Data</label>
            <input name="date" type="datetime-local" required>
          </div>
          <div>
            <label class="small">Local</label>
            <input name="location" required>
          </div>
        </div>

        <div class="row">
          <label class="small">Capacidade</label>
          <input name="capacity" type="number" required>
        </div>

        <div style="text-align:right;margin-top:12px">
          <button class="btn" type="submit">Criar</button>
        </div>
      </form>
    </div>
  `;

  document.body.appendChild(modal);

  document.getElementById("createForm").onsubmit = async function (e) {
    e.preventDefault();

    const fd = new FormData(e.target);

    const payload = {
      title: fd.get("title").trim(),
      description: fd.get("description") || "",
      date: fd.get("date"),
      location: fd.get("location").trim(),
      capacity: Number(fd.get("capacity")),
    };

    if (!payload.title || !payload.date || !payload.location) {
      alert("Preencha todos os campos obrigatórios.");
      return;
    }

    if (isNaN(payload.capacity) || payload.capacity < 1) {
      alert("Capacidade inválida.");
      return;
    }

    const res = await fetch("/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const result = await res.json();

    if (!res.ok) {
      alert("Erro ao criar evento: " + result.error);
      return;
    }

    alert("Evento criado!");
    document.body.removeChild(modal);
    loadEvents();
  };
}



// post pra se inscrever

function openRegister(id) {
  const ev = events.find((e) => e.id === id);
  if (!ev) return;

  const modal = document.createElement("div");
  modal.className = "modal-backdrop";

  modal.innerHTML = `
    <div class="modal">
      <h3>Inscrever-se: ${ev.title}</h3>

      <form id="regForm">
        <div class="row">
          <label class="small">Nome</label>
          <input name="name" required>
        </div>

        <div class="form-grid">
          <div>
            <label class="small">Email</label>
            <input name="email" type="email" required>
          </div>
          <div>
            <label class="small">Telefone</label>
            <input name="phone">
          </div>
        </div>

        <div style="text-align:right;margin-top:12px">
          <button class="btn" type="submit">Confirmar</button>
        </div>
      </form>
    </div>
  `;

  document.body.appendChild(modal);

  document.getElementById("regForm").onsubmit = async function (e) {
    e.preventDefault();

    const fd = new FormData(e.target);

    const payload = {
      event_id: id,
      name: fd.get("name"),
      email: fd.get("email"),
      phone: fd.get("phone"),
    };

    const res = await fetch("/api/registrations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const result = await res.json();

    if (!res.ok) {
      alert("Erro ao registrar inscrição: " + result.error);
      return;
    }

    alert("Inscrição realizada!");
    document.body.removeChild(modal);
  };
}


function openDetails(id) {
  const ev = events.find((e) => e.id === id);
  alert(
    `Evento: ${ev.title}\n\n${fmt(ev.date)}\n${ev.location}\n\n${ev.description}`
  );
}
async function deleteEvent(id) {
  if (!confirm("Tem certeza que deseja excluir este evento?")) return;

  const res = await fetch(`/api/events/${id}`, {
    method: "DELETE",
  });

  if (!res.ok) {
    alert("Erro ao excluir evento.");
    return;
  }

  alert("Evento excluído.");
  await loadEvents();
}

