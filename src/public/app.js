'use strict';

(function initSubscriptionTracker() {
  const VALID_CATEGORIES = ['Entertainment', 'Music', 'Shopping', 'Productivity', 'Utilities', 'Other'];

  const form = document.getElementById('add-form');
  const formError = document.getElementById('form-error');
  const subscriptionList = document.getElementById('subscription-list');
  const renewingList = document.getElementById('renewing-list');
  const monthlyTotal = document.getElementById('monthly-total');
  const listEmpty = document.getElementById('list-empty');
  const renewingEmpty = document.getElementById('renewing-empty');
  const categoryFilter = document.getElementById('category-filter');
  const categoryEmpty = document.getElementById('category-empty');
  const categoryTotal = document.getElementById('category-total');

  function formatAmount(value) {
    return `₹${Number(value).toFixed(2)}`;
  }

  async function requestJson(url, options) {
    const response = await fetch(url, options);
    const body = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(body.error || `Request failed (${response.status})`);
    }
    return body;
  }

  function createTextElement(tagName, text, className) {
    const element = document.createElement(tagName);
    element.textContent = text;
    if (className) {
      element.className = className;
    }
    return element;
  }

  function renderSubscriptionItem(item) {
    const row = document.createElement('li');
    row.className = 'item';
    row.append(
      createTextElement('span', item.name, 'item-name'),
      createTextElement('span', formatAmount(item.cost), 'item-cost'),
      createTextElement('span', item.cycle, 'item-cycle'),
      createTextElement('span', item.category || '', 'item-category'),
      createTextElement('span', `Renews ${item.nextRenewalDate}`, 'item-date')
    );
    const deleteButton = createTextElement('button', 'Delete', 'delete-button');
    deleteButton.type = 'button';
    deleteButton.dataset.id = item.id;
    row.append(deleteButton);
    return row;
  }

  function renderRenewingItem(item) {
    const row = document.createElement('li');
    row.className = 'item';
    row.append(
      createTextElement('span', item.name, 'item-name'),
      createTextElement('span', formatAmount(item.cost), 'item-cost'),
      createTextElement('span', `Renews ${item.nextRenewalDate}`, 'item-date')
    );
    return row;
  }

  function buildFilterDropdown(subscriptions) {
    const hasUncategorised = subscriptions.some((item) => item.category === null);
    const previous = categoryFilter.value;

    const allOption = document.createElement('option');
    allOption.value = 'All';
    allOption.textContent = 'All';

    const options = [allOption];
    for (const name of VALID_CATEGORIES) {
      const opt = document.createElement('option');
      opt.value = name;
      opt.textContent = name;
      options.push(opt);
    }
    if (hasUncategorised) {
      const opt = document.createElement('option');
      opt.value = 'Uncategorised';
      opt.textContent = 'Uncategorised';
      options.push(opt);
    }

    categoryFilter.replaceChildren(...options);

    const validValues = options.map((o) => o.value);
    categoryFilter.value = validValues.includes(previous) ? previous : 'All';
  }

  function applyFilter(filterValue, subscriptions) {
    if (filterValue === 'All') {
      return subscriptions;
    }
    if (filterValue === 'Uncategorised') {
      return subscriptions.filter((item) => item.category === null);
    }
    return subscriptions.filter((item) => item.category === filterValue);
  }

  function monthlyContribution(item) {
    return item.cycle === 'yearly' ? item.cost / 12 : item.cost;
  }

  function renderFilteredTotal(filtered) {
    if (filtered.length === 0) {
      categoryEmpty.hidden = false;
      categoryTotal.textContent = `Category total: ${formatAmount(0)}`;
    } else {
      categoryEmpty.hidden = true;
      const total = filtered.reduce((sum, item) => sum + monthlyContribution(item), 0);
      categoryTotal.textContent = `Category total: ${formatAmount(total)}`;
    }
  }

  function renderSubscriptions(items) {
    subscriptionList.replaceChildren(...items.map(renderSubscriptionItem));
    listEmpty.hidden = items.length > 0;
  }

  function renderRenewing(items) {
    renewingList.replaceChildren(...items.map(renderRenewingItem));
    renewingEmpty.hidden = items.length > 0;
  }

  let allSubscriptions = [];

  function renderFiltered() {
    const filtered = applyFilter(categoryFilter.value, allSubscriptions);
    renderSubscriptions(filtered);
    renderFilteredTotal(filtered);
  }

  async function refresh() {
    const [list, summary] = await Promise.all([
      requestJson('/api/subscriptions'),
      requestJson('/api/summary'),
    ]);
    allSubscriptions = list.subscriptions;
    buildFilterDropdown(allSubscriptions);
    renderFiltered();
    renderRenewing(summary.renewingSoon);
    monthlyTotal.textContent = formatAmount(summary.monthlyTotal);
  }

  function readFormPayload() {
    const data = new FormData(form);
    return {
      name: data.get('name'),
      cost: Number(data.get('cost')),
      cycle: data.get('cycle'),
      renewalDate: data.get('renewalDate'),
      category: data.get('category'),
    };
  }

  async function handleAddSubmit(event) {
    event.preventDefault();
    formError.textContent = '';
    try {
      await requestJson('/api/subscriptions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(readFormPayload()),
      });
      form.reset();
      await refresh();
    } catch (error) {
      formError.textContent = error.message;
    }
  }

  async function handleDeleteClick(event) {
    const button = event.target.closest('.delete-button');
    if (!button) {
      return;
    }
    formError.textContent = '';
    try {
      await requestJson(`/api/subscriptions/${encodeURIComponent(button.dataset.id)}`, {
        method: 'DELETE',
      });
      await refresh();
    } catch (error) {
      formError.textContent = error.message;
    }
  }

  form.addEventListener('submit', handleAddSubmit);
  subscriptionList.addEventListener('click', handleDeleteClick);
  categoryFilter.addEventListener('change', renderFiltered);
  refresh().catch((error) => {
    formError.textContent = error.message;
  });
})();
