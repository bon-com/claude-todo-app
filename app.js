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
  const clearBtn = document.getElementById('clear-completed');

  list.innerHTML = '';

  filterTodos(todos).forEach(todo => {
    const li = document.createElement('li');
    li.className = 'todo-item' + (todo.done ? ' done' : '');

    // 完了チェックボックス
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = todo.done;
    checkbox.addEventListener('change', () => toggleTodo(todo.id));

    // テキスト（ダブルクリックでインライン編集）
    const span = document.createElement('span');
    span.className = 'todo-text';
    span.textContent = todo.text;
    span.title = 'ダブルクリックで編集';
    span.addEventListener('dblclick', () => startEditing(li, span, todo.id));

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

  // 完了済みがあるときだけ一括削除ボタンを表示
  const completedCount = todos.filter(t => t.done).length;
  clearBtn.style.display = completedCount > 0 ? 'block' : 'none';
}

// Todoを追加（重複チェックあり）
function addTodo(text) {
  const trimmed = text.trim();
  const todos = loadTodos();

  // 同じテキストが既に存在する場合は追加しない
  if (todos.some(t => t.text === trimmed)) {
    const input = document.getElementById('todo-input');
    input.classList.add('shake');
    input.placeholder = '同じ内容が既にあります';
    setTimeout(() => {
      input.classList.remove('shake');
      input.placeholder = 'やることを入力...';
    }, 1000);
    return;
  }

  todos.push({ id: Date.now(), text: trimmed, done: false });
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

// 完了済みを一括削除
function clearCompleted() {
  const todos = loadTodos().filter(t => !t.done);
  saveTodos(todos);
  render();
}

// インライン編集を開始
function startEditing(li, span, id) {
  if (li.classList.contains('editing')) return;
  li.classList.add('editing');

  const input = document.createElement('input');
  input.type = 'text';
  input.className = 'edit-input';
  input.value = span.textContent;
  span.replaceWith(input);
  input.focus();
  input.select();

  // 編集を確定して保存
  function commitEdit() {
    const newText = input.value.trim();
    if (newText && newText !== span.textContent) {
      const todos = loadTodos();
      const todo = todos.find(t => t.id === id);
      if (todo) {
        todo.text = newText;
        saveTodos(todos);
      }
    }
    render();
  }

  input.addEventListener('blur', commitEdit);
  input.addEventListener('keydown', e => {
    if (e.key === 'Enter') input.blur();
    // Escapeでキャンセル（元のテキストを保持）
    if (e.key === 'Escape') {
      input.removeEventListener('blur', commitEdit);
      render();
    }
  });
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

// 完了済み一括削除ボタン
document.getElementById('clear-completed').addEventListener('click', clearCompleted);

// 初回描画
render();
