// localStorageのキー
const STORAGE_KEY = 'todos';

// 現在のフィルター状態
let currentFilter = 'all';

// localStorageからtodo一覧を取得（なければ空配列）
function loadTodos() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
}

// todo一覧をlocalStorageに保存
function saveTodos(todos) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

// フィルターに応じてtodo一覧を絞り込む
function filterTodos(todos) {
  if (currentFilter === 'active') return todos.filter(t => !t.done);
  if (currentFilter === 'completed') return todos.filter(t => t.done);
  return todos;
}

// リスト全体を再描画
function render() {
  const todos = loadTodos();
  const list = document.getElementById('todo-list');
  const remaining = document.getElementById('remaining');

  list.innerHTML = '';

  filterTodos(todos).forEach(todo => {
    const li = document.createElement('li');
    li.className = 'todo-item' + (todo.done ? ' done' : '');

    // 完了チェックボックス
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = todo.done;
    checkbox.addEventListener('change', () => toggleTodo(todo.id));

    // テキスト
    const span = document.createElement('span');
    span.className = 'todo-text';
    span.textContent = todo.text;

    // 削除ボタン
    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'delete-btn';
    deleteBtn.textContent = '✕';
    deleteBtn.setAttribute('aria-label', '削除');
    deleteBtn.addEventListener('click', () => deleteTodo(todo.id));

    li.appendChild(checkbox);
    li.appendChild(span);
    li.appendChild(deleteBtn);
    list.appendChild(li);
  });

  // 未完了件数を表示
  const activeCount = todos.filter(t => !t.done).length;
  remaining.textContent = activeCount > 0 ? `未完了：${activeCount} 件` : '';
}

// Todoを追加
function addTodo(text) {
  const todos = loadTodos();
  todos.push({ id: Date.now(), text: text.trim(), done: false });
  saveTodos(todos);
  render();
}

// 完了状態をトグル
function toggleTodo(id) {
  const todos = loadTodos();
  const todo = todos.find(t => t.id === id);
  if (todo) todo.done = !todo.done;
  saveTodos(todos);
  render();
}

// Todoを削除
function deleteTodo(id) {
  const todos = loadTodos().filter(t => t.id !== id);
  saveTodos(todos);
  render();
}

// フォーム送信：追加
document.getElementById('todo-form').addEventListener('submit', e => {
  e.preventDefault();
  const input = document.getElementById('todo-input');
  if (input.value.trim()) {
    addTodo(input.value);
    input.value = '';
  }
});

// フィルタータブ切り替え
document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    currentFilter = btn.dataset.filter;
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    render();
  });
});

// 初回描画
render();
