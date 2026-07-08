const API_URL = "/api/notes";

const noteForm = document.getElementById("note-form");
const noteIdInput = document.getElementById("note-id");
const noteTitleInput = document.getElementById("note-title");
const noteContentInput = document.getElementById("note-content");
const submitBtn = document.getElementById("submit-btn");
const cancelBtn = document.getElementById("cancel-btn");
const notesList = document.getElementById("notes-list");
const statusMessage = document.getElementById("status-message");

// ---------- Helpers ----------

function showStatus(message, isError = false) {
  statusMessage.textContent = message;
  statusMessage.style.color = isError ? "#ff9b9b" : "#cfe0ff";
  if (message) {
    setTimeout(() => {
      statusMessage.textContent = "";
    }, 3000);
  }
}

function formatDate(dateString) {
  const date = new Date(dateString);
  return date.toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function resetForm() {
  noteIdInput.value = "";
  noteTitleInput.value = "";
  noteContentInput.value = "";
  submitBtn.textContent = "Add Note";
  cancelBtn.classList.add("hidden");
}

// ---------- API calls ----------

async function fetchNotes() {
  try {
    const res = await fetch(API_URL);
    if (!res.ok) throw new Error("Failed to load notes");
    const notes = await res.json();
    renderNotes(notes);
  } catch (err) {
    showStatus(err.message, true);
    notesList.innerHTML = `<p class="empty-state">Could not load notes. Is the server running?</p>`;
  }
}

async function createNote(title, content) {
  const res = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title, content }),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.message || "Failed to create note");
  }
  return res.json();
}

async function updateNote(id, title, content) {
  const res = await fetch(`${API_URL}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title, content }),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.message || "Failed to update note");
  }
  return res.json();
}

async function deleteNote(id) {
  const res = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.message || "Failed to delete note");
  }
  return res.json();
}

// ---------- Rendering ----------

function renderNotes(notes) {
  if (!notes || notes.length === 0) {
    notesList.innerHTML = `<p class="empty-state">No notes yet. Add your first note above 👆</p>`;
    return;
  }

  notesList.innerHTML = notes
    .map(
      (note) => `
      <div class="note-card" data-id="${note._id}">
        <h3>${escapeHtml(note.title)}</h3>
        <p>${escapeHtml(note.content)}</p>
        <div class="note-meta">Updated: ${formatDate(note.updatedAt)}</div>
        <div class="note-card-actions">
          <button class="edit-btn" data-id="${note._id}">Edit</button>
          <button class="delete-btn" data-id="${note._id}">Delete</button>
        </div>
      </div>
    `
    )
    .join("");
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

// ---------- Event listeners ----------

noteForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const id = noteIdInput.value;
  const title = noteTitleInput.value.trim();
  const content = noteContentInput.value.trim();

  if (!title || !content) return;

  try {
    if (id) {
      await updateNote(id, title, content);
      showStatus("Note updated ✅");
    } else {
      await createNote(title, content);
      showStatus("Note added ✅");
    }
    resetForm();
    fetchNotes();
  } catch (err) {
    showStatus(err.message, true);
  }
});

cancelBtn.addEventListener("click", () => {
  resetForm();
});

notesList.addEventListener("click", async (e) => {
  const id = e.target.dataset.id;
  if (!id) return;

  if (e.target.classList.contains("delete-btn")) {
    if (!confirm("Delete this note?")) return;
    try {
      await deleteNote(id);
      showStatus("Note deleted 🗑️");
      fetchNotes();
    } catch (err) {
      showStatus(err.message, true);
    }
  }

  if (e.target.classList.contains("edit-btn")) {
    const card = e.target.closest(".note-card");
    const title = card.querySelector("h3").textContent;
    const content = card.querySelector("p").textContent;

    noteIdInput.value = id;
    noteTitleInput.value = title;
    noteContentInput.value = content;
    submitBtn.textContent = "Update Note";
    cancelBtn.classList.remove("hidden");
    noteTitleInput.focus();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
});

// ---------- Init ----------

fetchNotes();
