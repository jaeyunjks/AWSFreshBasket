const selectedMap = new Map();
const boxFeeMap = { Small: 12.5, Medium: 15.1, Family: 21.0 };

const selectedItemsEl = document.getElementById('selectedItems');
const emptyTextEl = document.getElementById('emptyText');
const subtotalTextEl = document.getElementById('subtotalText');
const boxFeeTextEl = document.getElementById('boxFeeText');
const totalTextEl = document.getElementById('totalText');
const selectedProduceIdsInput = document.getElementById('selectedProduceIds');
const selectedItemsInput = document.getElementById('selectedItemsInput');
const boxSizeInput = document.getElementById('boxSizeInput');
const estimatedTotalInput = document.getElementById('estimatedTotalInput');
const builderForm = document.getElementById('builderForm');
const addItemButtons = document.querySelectorAll('.add-item');

function formatCurrency(value) {
  return `$${Number(value || 0).toFixed(2)}`;
}

function getCurrentBoxSize() {
  if (!boxSizeInput) {
    return 'Medium';
  }
  return boxSizeInput.value || 'Medium';
}

function recalcTotals() {
  const subtotal = Array.from(selectedMap.values()).reduce((sum, item) => sum + item.price, 0);
  const boxFee = boxFeeMap[getCurrentBoxSize()] || boxFeeMap.Medium;
  const total = subtotal + boxFee;

  if (subtotalTextEl) subtotalTextEl.textContent = formatCurrency(subtotal);
  if (boxFeeTextEl) boxFeeTextEl.textContent = formatCurrency(boxFee);
  if (totalTextEl) totalTextEl.textContent = formatCurrency(total);
  if (estimatedTotalInput) estimatedTotalInput.value = total.toFixed(2);
}

function syncHiddenInput() {
  const joinedIds = Array.from(selectedMap.keys()).join(',');
  if (selectedProduceIdsInput) selectedProduceIdsInput.value = joinedIds;
  if (selectedItemsInput) selectedItemsInput.value = joinedIds;
}

function renderSelectedItems() {
  if (!selectedItemsEl || !emptyTextEl) {
    return;
  }

  selectedItemsEl.innerHTML = '';

  if (!selectedMap.size) {
    emptyTextEl.classList.remove('hidden');
  } else {
    emptyTextEl.classList.add('hidden');
  }

  selectedMap.forEach((item, id) => {
    const row = document.createElement('div');
    row.className = 'flex items-center gap-3 rounded-lg border border-[#D7C4A8] bg-white p-3 shadow-sm';
    row.innerHTML = `
      <img src="${item.image}" alt="${item.name}" class="h-10 w-10 rounded object-cover"/>
      <div class="flex-1">
        <p class="text-sm font-semibold">${item.name}</p>
        <p class="text-xs text-gray-600">${formatCurrency(item.price)}</p>
      </div>
      <button type="button" aria-label="Remove item" class="remove-btn h-7 w-7 rounded-full border border-red-300 text-red-600 text-lg leading-none hover:bg-red-50" data-id="${id}">&times;</button>
    `;
    selectedItemsEl.appendChild(row);
  });

  selectedItemsEl.querySelectorAll('.remove-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedMap.delete(Number(btn.dataset.id));
      syncHiddenInput();
      renderSelectedItems();
      syncProduceButtonStates();
      recalcTotals();
    });
  });
}

function syncProduceButtonStates() {
  addItemButtons.forEach((button) => {
    const id = Number(button.dataset.id);
    const selected = selectedMap.has(id);
    button.dataset.selected = selected ? '1' : '0';
    button.classList.toggle('bg-primary/90', selected);
    button.classList.toggle('text-white', selected);
    button.classList.toggle('bg-primary', !selected);
    button.classList.toggle('text-surface', !selected);
    button.classList.toggle('hover:opacity-95', !selected);
    button.innerHTML = `<span class="material-symbols-outlined text-sm">add</span> ${selected ? 'Selected' : 'Add to Box'}`;
  });
}

function hydrateSelectedItemsFromHiddenInput() {
  const ids = String(selectedProduceIdsInput?.value || '')
    .split(',')
    .map((value) => Number(value.trim()))
    .filter((value) => Number.isInteger(value) && value > 0);

  if (!ids.length) {
    return;
  }

  const buttonById = new Map();
  addItemButtons.forEach((button) => {
    buttonById.set(Number(button.dataset.id), button);
  });

  ids.forEach((id) => {
    const button = buttonById.get(id);
    if (!button) return;
    selectedMap.set(id, {
      name: button.dataset.name,
      price: Number(button.dataset.price || 0),
      image: button.dataset.image
    });
    button.dataset.selected = '1';
  });
}

addItemButtons.forEach((button) => {
  if (button.dataset.selected === '1') {
    const id = Number(button.dataset.id);
    selectedMap.set(id, {
      name: button.dataset.name,
      price: Number(button.dataset.price || 0),
      image: button.dataset.image
    });
  }

  button.addEventListener('click', () => {
    const id = Number(button.dataset.id);
    if (selectedMap.has(id)) {
      return;
    }

    selectedMap.set(id, {
      name: button.dataset.name,
      price: Number(button.dataset.price || 0),
      image: button.dataset.image
    });

    syncHiddenInput();
    renderSelectedItems();
    syncProduceButtonStates();
    recalcTotals();
  });
});

document.querySelectorAll('.size-btn').forEach((button) => {
  button.addEventListener('click', () => {
    const size = button.dataset.size;
    if (boxSizeInput) {
      boxSizeInput.value = size;
    }

    document.querySelectorAll('.size-btn').forEach((b) => {
      b.classList.remove('segmented-control-active');
      b.classList.add('bg-transparent', 'text-text-muted', 'hover:bg-surface');
    });
    button.classList.add('segmented-control-active');
    button.classList.remove('bg-transparent', 'text-text-muted', 'hover:bg-surface');

    recalcTotals();
  });
});

if (builderForm) {
  builderForm.addEventListener('submit', (event) => {
    syncHiddenInput();
    if (!selectedMap.size) {
      event.preventDefault();
      alert('Please select at least one produce item before continuing.');
    }
  });
}

hydrateSelectedItemsFromHiddenInput();
renderSelectedItems();
syncProduceButtonStates();
recalcTotals();
syncHiddenInput();
