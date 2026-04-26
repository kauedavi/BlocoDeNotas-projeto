document.getElementById("addButton").addEventListener("click", () => {
  const noteContainer = document.getElementById("craftTask");

  if (noteContainer.style.display === "block") {
    noteContainer.style.display = "none";
  } else {
    noteContainer.style.display = "block";
  }
});

const settingsBtn = document.getElementById("settings");
const blockOp = document.getElementById("blockOp");

settingsBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    blockOp.classList.toggle("active");
});

document.addEventListener("click", () => {
    blockOp.classList.remove("active");
});


document.getElementById("craftTask").addEventListener("submit", async (e) => {
  e.preventDefault();

  try {
    const dados = await dadosRequest();
    console.log("Dados sendo enviados...");
    const task = await craftNote(dados);
    const pull = await pullTask(task);
    const view = await viewNotes();
    const form = document.getElementById("craftTask");
    form.reset();
    const noteContainer = document.getElementById("craftTask");
    noteContainer.style.display = "none";
  } catch (error) {
    console.log(error);
  }
});

async function dadosRequest() {
  const title = document.getElementById("title").value;
  const desc = document.getElementById("desc").value;
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (title && desc) {
        resolve({ title, desc });
      } else {
        reject(new Error("Não foi possível receber os dados."));
      }
    }, 500);
  });
}

document.getElementById("deleteAll").addEventListener("click", function() {
    if (!confirm("Tem certeza que deseja apagar TODAS as notas?\nEsta ação não pode ser desfeita!")) {
        return;
    }

    localStorage.removeItem("tasks");
    viewNotes();                    
    blockOp.classList.remove("active"); 
});

function craftNote(dados) {
  const task = {
    id: Date.now(),
    title: dados.title,
    desc: dados.desc,
    concluida: false,
    data: new Date().toLocaleDateString("pt-BR"),
  };

  return new Promise((resolve, reject) => {
    if (dados.title && dados.desc) {
      console.log(`tarefa criada:`, task);
      resolve(task);
    } else {
      reject(new Error("Erro ao receber dados ou criar tarefa."));
    }
  });
}

async function pullTask(task) {
  try {
    console.log("Task recebida:", task);

    const taskPush = JSON.parse(localStorage.getItem("tasks")) || [];
    taskPush.push(task);

    localStorage.setItem("tasks", JSON.stringify(taskPush));
    console.log("Task registrada no localStorage!");
  } catch (error) {
    console.error(error);
  }
}

function deleteTaskById(id) {
  if (!confirm("Excluir esta tarefa?")) return;

  let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
  tasks = tasks.filter(task => task.id !== id);

  localStorage.setItem("tasks", JSON.stringify(tasks));
  viewNotes();
}

function completeTask(id, isChecked) {
  let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
  const task = tasks.find(t => t.id === id);
  
  if (task) {
    task.concluida = isChecked;
    localStorage.setItem("tasks", JSON.stringify(tasks));
    viewNotes();
  }
}

function editTask(id) {
  const tasks = JSON.parse(localStorage.getItem("tasks")) || [];
  const taskToEdit = tasks.find(t => t.id === id);
  
  if (!taskToEdit) return;
  document.getElementById("editTitle").value = taskToEdit.title;
  document.getElementById("editDesc").value = taskToEdit.desc;
  document.getElementById("editModal").classList.add("show");

  document.getElementById("editForm").dataset.editId = id;
}

function saveEditedTask(e) {
  e.preventDefault();

  const editId = Number(document.getElementById("editForm").dataset.editId);
  const newTitle = document.getElementById("editTitle").value.trim();
  const newDesc = document.getElementById("editDesc").value.trim();

  if (!newTitle || !newDesc) {
    alert("Título e descrição são obrigatórios!");
    return;
  }

  let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
  const taskIndex = tasks.findIndex(t => t.id === editId);

  if (taskIndex !== -1) {
    tasks[taskIndex].title = newTitle;
    tasks[taskIndex].desc = newDesc;
    localStorage.setItem("tasks", JSON.stringify(tasks));
  }


  document.getElementById("editModal").classList.remove("show");
  viewNotes();
}


document.getElementById("editForm").addEventListener("submit", saveEditedTask);

document.getElementById("closeEditModal").addEventListener("click", () => {
  document.getElementById("editModal").classList.remove("show");
});

document.getElementById("cancelEdit").addEventListener("click", () => {
  document.getElementById("editModal").classList.remove("show");
});


function viewNotes() {
  const taskZone = document.getElementById("taskZone");
  if (!taskZone) return;

  const tasks = JSON.parse(localStorage.getItem("tasks")) || [];
  
  taskZone.innerHTML = "";

  tasks.forEach((task) => {
    const noteBlock = createNoteElement(task);
    taskZone.appendChild(noteBlock);
  });
}

function createNoteElement(task) {
  const noteBlock = document.createElement("div");
  noteBlock.classList.add("note-block");
  noteBlock.dataset.id = task.id;

  noteBlock.innerHTML = `
    <div class="noteSave">
      <div class="note-header">
        <h3 class="noteSave-title">${task.title}</h3>
        
        <div class="note-menu">
          <button class="note-menu-btn material-symbols-outlined" data-id="${task.id}">
            more_vert
          </button>
          
          <div class="note-menu-dropdown">
            <button class="menu-item edit-btn" data-id="${task.id}">
              <span class="material-symbols-outlined">edit</span>
              Editar
            </button>
            <button class="menu-item delete-btn" data-id="${task.id}">
              <span class="material-symbols-outlined">delete</span>
              Excluir
            </button>
          </div>
        </div>
      </div>
      
      <p class="noteSave-content">${task.desc}</p>
      <small class="note-date">${task.data}</small>
      
      <input type="checkbox" 
             class="note-checkbox" 
             data-id="${task.id}" 
             ${task.concluida ? "checked" : ""} 
             title="Marcar como concluída">
    </div>
  `;

  return noteBlock;
}



function setupTaskZoneListeners() {
  const taskZone = document.getElementById("taskZone");

  taskZone.addEventListener('click', (e) => {
    const menuBtn = e.target.closest('.note-menu-btn');
    const editBtn = e.target.closest('.edit-btn');
    const deleteBtn = e.target.closest('.delete-btn');

    if (menuBtn) {
      const dropdown = menuBtn.parentElement.querySelector('.note-menu-dropdown');
      const id = Number(menuBtn.dataset.id);

      document.querySelectorAll('.note-menu-dropdown').forEach(d => {
        if (d !== dropdown) d.classList.remove('show');
      });

      dropdown.classList.toggle('show');
    }

    if (editBtn) {
      const id = Number(editBtn.dataset.id);
      editTask(id);                   
      
      const dropdown = editBtn.closest('.note-menu-dropdown');
      if (dropdown) dropdown.classList.remove('show');
    }

    if (deleteBtn) {
      const id = Number(deleteBtn.dataset.id);
      deleteTaskById(id);
    
      const dropdown = deleteBtn.closest('.note-menu-dropdown');
      if (dropdown) dropdown.classList.remove('show');
    }
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.note-menu')) {
      document.querySelectorAll('.note-menu-dropdown').forEach(d => {
        d.classList.remove('show');
      });
    }
  });

  taskZone.addEventListener('change', (e) => {
    if (e.target.classList.contains("note-checkbox")) {
      const id = Number(e.target.dataset.id);
      completeTask(id, e.target.checked);
    }
  });
}

window.addEventListener("load", () => {
  viewNotes();
  setupTaskZoneListeners();
});

