// Mengambil Elemen HTML
(function () {
  const form = document.getElementById("todoForm");
  const taskInput = document.getElementById("taskInput");
  const dateInput = document.getElementById("dateInput");
  const todoListEl = document.getElementById("todoList");
  const emptyMsg = document.getElementById("emptyMsg");
  const searchInput = document.getElementById("searchInput");
  const statusFilter = document.getElementById("statusFilter");
  const deleteAllBtn = document.getElementById("deleteAll");
  const totalCountEl = document.getElementById("totalCount");
  const doneCountEl = document.getElementById("doneCount");
  const pendingCountEl = document.getElementById("pendingCount");

  const STORAGE_KEY = "todo_app_data_v1";

  let todos = loadTodos();

  // --- events ---
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    addTodo();
  });

  searchInput.addEventListener("input", render);
  statusFilter.addEventListener("change", render);
  deleteAllBtn.addEventListener("click", function () {
    if (!todos.length) return;
    if (confirm("Yakin ingin menghapus semua tugas?")) {
      todos = [];
      saveTodos();
      render();
    }
  });

  // keyboard shortcut focus search (Ctrl+F) handled by browser — optional enhancement:
  document.addEventListener("keydown", function (e) {
    if (e.ctrlKey && e.key.toLowerCase() === "f") {
      e.preventDefault();
      searchInput.focus();
    }
  });

  function createId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }

  //   Menambah Data Baru
  function addTodo() {
    const text = taskInput.value.trim();
    const dateVal = dateInput.value;

    // Validasi input kosong atau tanggal lewat
    const errors = [];
    if (!text) errors.push("Tugas tidak boleh kosong.");
    if (!dateVal) errors.push("Tanggal harus diisi.");

    // Cek jika tanggal sudah lewat
    if (dateVal) {
      const chosen = new Date(dateVal);
      chosen.setHours(0, 0, 0, 0);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (chosen < today) errors.push("Tanggal tidak boleh sebelum hari ini.");
    }

    if (errors.length) {
      alert(errors.join("\n"));
      return;
    }

    // Buat Tugas Baru
    const newTodo = {
      id: createId(),
      text,
      date: dateVal,
      done: false,
      createdAt: new Date().toISOString(),
    };

    todos.push(newTodo);
    saveTodos();
    form.reset();
    taskInput.focus();
    render();
  }

  //   Keterangan sudah atau belum
  function toggleDone(id) {
    const idx = todos.findIndex((t) => t.id === id);
    if (idx === -1) return;
    todos[idx].done = !todos[idx].done;
    saveTodos();
    render();
  }

  //   Hapus Data
  function deleteTodo(id) {
    if (!confirm("Hapus tugas ini?")) return;
    todos = todos.filter((t) => t.id !== id);
    saveTodos();
    render();
  }

  //   Simpan data
  function saveTodos() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  }

  //   Load data
  function loadTodos() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      return JSON.parse(raw);
    } catch (err) {
      console.error("Gagal memuat todos:", err);
      return [];
    }
  }

  //   Format Tanggal
  function formatDate(isoDate) {
    if (!isoDate) return "";
    const d = new Date(isoDate);
    if (isNaN(d)) return isoDate;

    const day = String(d.getDate()).padStart(2, "0");
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const year = d.getFullYear();
    return `${day}/${month}/${year}`;
  }

  //   Filter, Pencarian, dan Tampilkan
  function render() {
    const q = searchInput.value.trim().toLowerCase();
    const status = statusFilter.value;

    // Filter berdasarkan teks dan status
    let filtered = todos.filter((t) => {
      const matchesQ =
        t.text.toLowerCase().includes(q) || formatDate(t.date).includes(q);
      if (!matchesQ) return false;
      if (status === "all") return true;
      if (status === "pending") return !t.done;
      if (status === "done") return t.done;
      return true;
    });

    // Mengurut berdasarkan tanggal
    filtered.sort((a, b) => {
      if (a.date === b.date)
        return new Date(a.createdAt) - new Date(b.createdAt);
      return new Date(a.date) - new Date(b.date);
    });

    // Mengkosongkan isi tabel
    todoListEl.innerHTML = "";

    if (filtered.length === 0) {
      emptyMsg.style.display = "block";
    } else {
      emptyMsg.style.display = "none";
    }

    // Baris-baris tugas
    for (const t of filtered) {
      const tr = document.createElement("tr");

      const tdTask = document.createElement("td");
      tdTask.textContent = t.text;
      if (t.done) {
        tdTask.style.textDecoration = "line-through";
        tdTask.style.opacity = "0.7";
      }

      const tdDate = document.createElement("td");
      tdDate.textContent = formatDate(t.date);

      const tdStatus = document.createElement("td");
      const span = document.createElement("span");
      span.className =
        "status-badge " + (t.done ? "status-done" : "status-pending");
      span.textContent = t.done ? "Selesai" : "Belum";
      tdStatus.appendChild(span);

      const tdAction = document.createElement("td");

      const toggleBtn = document.createElement("button");
      toggleBtn.className = "action-btn";
      toggleBtn.textContent = t.done ? "Batal" : "Selesai";
      toggleBtn.addEventListener("click", function () {
        toggleDone(t.id);
      });

      const deleteBtn = document.createElement("button");
      deleteBtn.className = "action-btn";
      deleteBtn.style.marginLeft = "8px";
      deleteBtn.textContent = "Hapus";
      deleteBtn.addEventListener("click", function () {
        deleteTodo(t.id);
      });

      tdAction.appendChild(toggleBtn);
      tdAction.appendChild(deleteBtn);

      tr.appendChild(tdTask);
      tr.appendChild(tdDate);
      tr.appendChild(tdStatus);
      tr.appendChild(tdAction);

      todoListEl.appendChild(tr);
    }

    // Statistik (Total, Selesai, Belum)
    const total = todos.length;
    const done = todos.filter((t) => t.done).length;
    const pending = total - done;
    totalCountEl.textContent = total;
    doneCountEl.textContent = done;
    pendingCountEl.textContent = pending;
  }

  render();
})();
