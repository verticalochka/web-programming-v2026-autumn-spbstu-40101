const STORAGE_KEY = 'orders_lab4';

const ORDER_STATUSES = ['Новый', 'В обработке', 'Выполнен', 'Отменён'];

const TOTAL_RANGES = {
  UNDER_1000: 'до 1000',
  FROM_1001_TO_5000: '1001 - 5000',
  OVER_5000: 'более 5000',
};

/**
 * Класс заказа.
 */
class Order {
  /**
   * @param {number} orderId
   * @param {Array<{ name: string, price: number }>} [items]
   * @param {string} [status]
   */
  constructor(orderId, items = [], status = 'Новый') {
    const id = Number(orderId);
    if (!Number.isFinite(id) || id <= 0) {
      throw new RangeError('orderId должен быть положительным числом');
    }

    this.orderId = id;
    this.items = Array.isArray(items)
      ? items.map((item) => ({
          name: String(item.name ?? '').trim(),
          price: Number(item.price),
        }))
      : [];
    this.status = String(status || 'Новый');
  }

  /**
   * Добавляет товар в заказ.
   * @param {{ name: string, price: number }} item
   */
  addItem(item) {
    if (!item || typeof item !== 'object') {
      throw new TypeError('Товар должен быть объектом { name, price }');
    }

    const name = String(item.name ?? '').trim();
    const price = Number(item.price);

    if (!name) {
      throw new Error('Название товара не может быть пустым');
    }
    if (!Number.isFinite(price) || price < 0) {
      throw new RangeError('Цена товара должна быть неотрицательным числом');
    }

    this.items.push({ name, price });
  }

  /**
   * Удаляет товар из заказа по имени.
   * @param {string} name
   */
  removeItem(name) {
    const target = String(name ?? '').trim();
    this.items = this.items.filter((item) => item.name !== target);
  }

  /**
   * Возвращает общую сумму цен всех товаров в заказе.
   * @returns {number}
   */
  getTotal() {
    return this.items.reduce((sum, item) => sum + Number(item.price), 0);
  }
}

if (typeof window !== 'undefined') {
  window.Order = Order;
}

/**
 * Группирует заказы по статусу.
 * @param {Order[]} orders
 * @returns {Record<string, Order[]>}
 */
function groupOrdersByStatus(orders) {
  return orders.reduce((acc, order) => {
    const status = order.status;
    if (!acc[status]) {
      acc[status] = [];
    }
    acc[status].push(order);
    return acc;
  }, {});
}

/**
 * Возвращает массив уникальных названий товаров среди всех заказов.
 * @param {Order[]} orders
 * @returns {string[]}
 */
function getUniqueItems(orders) {
  const uniqueNames = new Set();
  for (const order of orders) {
    for (const item of order.items) {
      if (item.name) {
        uniqueNames.add(item.name);
      }
    }
  }
  return Array.from(uniqueNames);
}

/**
 * Группирует заказы по диапазонам общей суммы.
 * @param {Order[]} orders
 * @returns {Record<string, Order[]>}
 */
function groupOrdersByTotalRange(orders) {
  const grouped = {
    [TOTAL_RANGES.UNDER_1000]: [],
    [TOTAL_RANGES.FROM_1001_TO_5000]: [],
    [TOTAL_RANGES.OVER_5000]: [],
  };

  for (const order of orders) {
    const total =
      typeof order.getTotal === 'function'
        ? order.getTotal()
        : order.items.reduce((sum, item) => sum + Number(item.price), 0);

    if (total <= 1000) {
      grouped[TOTAL_RANGES.UNDER_1000].push(order);
    } else if (total <= 5000) {
      grouped[TOTAL_RANGES.FROM_1001_TO_5000].push(order);
    } else {
      grouped[TOTAL_RANGES.OVER_5000].push(order);
    }
  }

  return grouped;
}

/**
 * Возвращает заказы, содержащие товар с указанным названием.
 * @param {Order[]} orders
 * @param {string} itemName
 * @returns {Order[]}
 */
function getOrdersByItem(orders, itemName) {
  const target = String(itemName ?? '').trim().toLowerCase();
  if (!target) {
    return [];
  }

  return orders.filter((order) =>
    order.items.some((item) => item.name.toLowerCase() === target),
  );
}

/**
 * Возвращает заказы с указанным статусом.
 * @param {Order[]} orders
 * @param {string} status
 * @returns {Order[]}
 */
function getOrdersByStatus(orders, status) {
  return orders.filter((order) => order.status === status);
}

/**
 * Асинхронная обёртка для отложенного выполнения колбэка.
 * @template T
 * @param {() => T} callback
 * @param {number} [ms=300]
 * @returns {Promise<T>}
 */
function delayAction(callback, ms = 300) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      try {
        const result = typeof callback === 'function' ? callback() : undefined;
        resolve(result);
      } catch (error) {
        reject(error);
      }
    }, ms);
  });
}

/**
 * Создаёт начальный набор заказов по умолчанию.
 * @returns {Order[]}
 */
function getDefaultOrders() {
  return [
    new Order(1, [{ name: 'Мышь беспроводная', price: 850 }], 'Новый'),
    new Order(
      2,
      [
        { name: 'Клавиатура механическая', price: 3200 },
        { name: 'Коврик для мыши', price: 600 },
      ],
      'В обработке',
    ),
    new Order(
      3,
      [
        { name: 'Монитор 27"', price: 18500 },
        { name: 'Мышь беспроводная', price: 850 },
      ],
      'Выполнен',
    ),
  ];
}

/**
 * Сохраняет массив заказов в localStorage.
 * @param {Order[]} orders
 */
function saveOrders(orders) {
  if (typeof localStorage === 'undefined') {
    return;
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
}

/**
 * Загружает заказы из localStorage и восстанавливает экземпляры Order.
 * @returns {Order[]}
 */
function loadOrders() {
  if (typeof localStorage === 'undefined') {
    return getDefaultOrders();
  }

  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    const defaults = getDefaultOrders();
    saveOrders(defaults);
    return defaults;
  }

  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      const defaults = getDefaultOrders();
      saveOrders(defaults);
      return defaults;
    }

    return parsed.map(
      (data) => new Order(data.orderId, data.items, data.status),
    );
  } catch {
    const defaults = getDefaultOrders();
    saveOrders(defaults);
    return defaults;
  }
}

/**
 * Вычисляет следующий доступный идентификатор заказа.
 * @param {Order[]} orders
 * @returns {number}
 */
function getNextOrderId(orders) {
  if (orders.length === 0) {
    return 1;
  }
  return Math.max(...orders.map((order) => order.orderId)) + 1;
}

/**
 * Вспомогательная функция для создания DOM-элементов.
 * @param {string} tag
 * @param {Record<string, unknown>} [props]
 * @param {Array<Node | string>} [children]
 * @returns {HTMLElement}
 */
function createEl(tag, props = {}, children = []) {
  const element = document.createElement(tag);

  for (const [key, value] of Object.entries(props)) {
    if (key === 'className') {
      element.className = String(value);
    } else if (key === 'dataset' && value && typeof value === 'object') {
      for (const [dataKey, dataVal] of Object.entries(value)) {
        element.dataset[dataKey] = String(dataVal);
      }
    } else if (key.startsWith('on') && typeof value === 'function') {
      element.addEventListener(key.slice(2).toLowerCase(), value);
    } else if (key in element) {
      element[key] = value;
    } else {
      element.setAttribute(key, String(value));
    }
  }

  for (const child of children) {
    if (child === null || child === undefined) {
      continue;
    }
    element.append(
      typeof child === 'string' ? document.createTextNode(child) : child,
    );
  }

  return element;
}

/**
 * Инициализирует приложение управления заказами в DOM.
 */
function initApp() {
  const mountTarget = document.getElementById('app') || document.body;
  let root = document.getElementById('orders-app-root');
  if (!root) {
    root = createEl('div', { id: 'orders-app-root', className: 'orders-app' });
    mountTarget.append(root);
  }

  let orders = loadOrders();
  let filterItemQuery = getUniqueItems(orders)[0] || '';
  let filterStatusValue = 'Новый';
  let statusNotice = '';

  const appStateNotice = createEl('div', { className: 'status-bar' });
  const orderIdInput = createEl('input', {
    id: 'order-id-input',
    type: 'number',
    readOnly: true,
    disabled: true,
  });
  const orderStatusInput = createEl('input', {
    id: 'order-status-input',
    type: 'text',
    value: 'Новый',
    readOnly: true,
    disabled: true,
  });

  const orderForm = createEl(
    'form',
    {
      id: 'order-form',
      className: 'form-row',
      onsubmit: async (event) => {
        event.preventDefault();
        setNotice('Создание заказа...');
        await delayAction(() => {
          const nextId = getNextOrderId(orders);
          const newOrder = new Order(nextId, [], 'Новый');
          orders.push(newOrder);
          saveOrders(orders);
        });
        setNotice('');
        render();
      },
    },
    [
      createEl('div', { className: 'field' }, [
        createEl('label', { htmlFor: 'order-id-input' }, ['ID заказа']),
        orderIdInput,
      ]),
      createEl('div', { className: 'field' }, [
        createEl('label', { htmlFor: 'order-status-input' }, ['Статус']),
        orderStatusInput,
      ]),
      createEl('button', { type: 'submit' }, ['Добавить заказ']),
    ],
  );

  const formSection = createEl('section', { className: 'panel' }, [
    createEl('h1', {}, ['Управление заказами (Вариант 29)']),
    orderForm,
    appStateNotice,
  ]);

  const ordersContainer = createEl('section', {
    id: 'orders-list',
    className: 'orders-grid',
  });

  const analyticsContainer = createEl('section', {
    id: 'analytics-block',
    className: 'panel',
  });

  root.replaceChildren(formSection, ordersContainer, analyticsContainer);

  function setNotice(text) {
    statusNotice = text;
    appStateNotice.textContent = statusNotice;
  }

  function renderOrderCard(order) {
    const statusSelect = createEl(
      'select',
      {
        className: 'status-select',
        'aria-label': `Статус заказа ${order.orderId}`,
        onchange: async (event) => {
          const nextStatus = event.target.value;
          setNotice(`Обновление статуса заказа #${order.orderId}...`);
          await delayAction(() => {
            order.status = nextStatus;
            saveOrders(orders);
          });
          setNotice('');
          render();
        },
      },
      ORDER_STATUSES.map((status) =>
        createEl(
          'option',
          { value: status, selected: status === order.status },
          [status],
        ),
      ),
    );

    const itemsList =
      order.items.length > 0
        ? createEl(
            'ul',
            { className: 'items-list' },
            order.items.map((item) =>
              createEl('li', { className: 'item-row' }, [
                createEl('span', {}, [`${item.name} — ${item.price} ₽`]),
                createEl(
                  'button',
                  {
                    type: 'button',
                    className: 'btn-danger btn-small',
                    onclick: async () => {
                      setNotice(`Удаление товара "${item.name}"...`);
                      await delayAction(() => {
                        order.removeItem(item.name);
                        saveOrders(orders);
                      });
                      setNotice('');
                      render();
                    },
                  },
                  ['Удалить'],
                ),
              ]),
            ),
          )
        : createEl('p', { style: 'margin: 0; color: #6b7280; font-size: 14px;' }, [
            'Товары не добавлены',
          ]);

    const nameInput = createEl('input', {
      type: 'text',
      name: 'name',
      placeholder: 'Название товара',
      required: true,
    });
    const priceInput = createEl('input', {
      type: 'number',
      name: 'price',
      placeholder: 'Цена',
      min: '0',
      step: '0.01',
      required: true,
    });

    const addItemForm = createEl(
      'form',
      {
        className: 'add-item-form form-row',
        onsubmit: async (event) => {
          event.preventDefault();
          const name = nameInput.value.trim();
          const price = Number(priceInput.value);
          if (!name || !Number.isFinite(price) || price < 0) {
            return;
          }

          setNotice(`Добавление товара в заказ #${order.orderId}...`);
          await delayAction(() => {
            order.addItem({ name, price });
            saveOrders(orders);
          });
          setNotice('');
          render();
        },
      },
      [nameInput, priceInput, createEl('button', { type: 'submit' }, ['Добавить товар'])],
    );

    const deleteOrderBtn = createEl(
      'button',
      {
        type: 'button',
        className: 'btn-danger',
        onclick: async () => {
          setNotice(`Удаление заказа #${order.orderId}...`);
          await delayAction(() => {
            orders = orders.filter((item) => item.orderId !== order.orderId);
            saveOrders(orders);
          });
          setNotice('');
          render();
        },
      },
      ['Удалить заказ'],
    );

    return createEl('article', { className: 'order-card' }, [
      createEl('div', { className: 'order-header' }, [
        createEl('strong', {}, [`Заказ #${order.orderId}`]),
        createEl('span', { className: 'order-status-badge' }, [order.status]),
      ]),
      createEl('div', { className: 'field' }, [
        createEl('label', {}, ['Сменить статус:']),
        statusSelect,
      ]),
      createEl('div', {}, [
        createEl('div', { style: 'font-weight: 600; margin-bottom: 6px;' }, [
          'Товары:',
        ]),
        itemsList,
      ]),
      createEl('div', { className: 'order-total' }, [
        `Общая сумма: ${order.getTotal()} ₽`,
      ]),
      addItemForm,
      deleteOrderBtn,
    ]);
  }

  function formatGroupedOrders(grouped) {
    const summary = {};
    for (const [key, list] of Object.entries(grouped)) {
      summary[key] = list.map((order) => ({
        orderId: order.orderId,
        status: order.status,
        total: order.getTotal(),
      }));
    }
    return JSON.stringify(summary, null, 2);
  }

  function renderAnalytics() {
    const byStatus = groupOrdersByStatus(orders);
    const uniqueItems = getUniqueItems(orders);
    const byTotalRange = groupOrdersByTotalRange(orders);
    const byItem = getOrdersByItem(orders, filterItemQuery);
    const filteredByStatus = getOrdersByStatus(orders, filterStatusValue);

    console.log('=== Аналитика заказов (Вариант 29) ===');
    console.log('1. groupOrdersByStatus:', byStatus);
    console.log('2. getUniqueItems:', uniqueItems);
    console.log('3. groupOrdersByTotalRange:', byTotalRange);
    console.log(`4. getOrdersByItem("${filterItemQuery}"):`, byItem);
    console.log(`5. getOrdersByStatus("${filterStatusValue}"):`, filteredByStatus);

    const itemFilterInput = createEl('input', {
      type: 'text',
      value: filterItemQuery,
      placeholder: 'Введите название товара',
      oninput: (event) => {
        filterItemQuery = event.target.value;
        const result = getOrdersByItem(orders, filterItemQuery);
        itemResultPre.textContent = JSON.stringify(
          result.map((order) => ({
            orderId: order.orderId,
            status: order.status,
            total: order.getTotal(),
          })),
          null,
          2,
        );
        console.log(`4. getOrdersByItem("${filterItemQuery}"):`, result);
      },
    });

    const itemResultPre = createEl('pre', {}, [
      JSON.stringify(
        byItem.map((order) => ({
          orderId: order.orderId,
          status: order.status,
          total: order.getTotal(),
        })),
        null,
        2,
      ),
    ]);

    const statusFilterSelect = createEl(
      'select',
      {
        onchange: (event) => {
          filterStatusValue = event.target.value;
          const result = getOrdersByStatus(orders, filterStatusValue);
          statusResultPre.textContent = JSON.stringify(
            result.map((order) => ({
              orderId: order.orderId,
              status: order.status,
              total: order.getTotal(),
            })),
            null,
            2,
          );
          console.log(
            `5. getOrdersByStatus("${filterStatusValue}"):`,
            result,
          );
        },
      },
      ORDER_STATUSES.map((status) =>
        createEl(
          'option',
          { value: status, selected: status === filterStatusValue },
          [status],
        ),
      ),
    );

    const statusResultPre = createEl('pre', {}, [
      JSON.stringify(
        filteredByStatus.map((order) => ({
          orderId: order.orderId,
          status: order.status,
          total: order.getTotal(),
        })),
        null,
        2,
      ),
    ]);

    const grid = createEl('div', { className: 'analytics-grid' }, [
      createEl('div', { className: 'analytics-card' }, [
        createEl('h3', {}, ['1. Группировка по статусу (groupOrdersByStatus)']),
        createEl('pre', {}, [formatGroupedOrders(byStatus)]),
      ]),
      createEl('div', { className: 'analytics-card' }, [
        createEl('h3', {}, ['2. Уникальные товары (getUniqueItems)']),
        createEl('pre', {}, [JSON.stringify(uniqueItems, null, 2)]),
      ]),
      createEl('div', { className: 'analytics-card' }, [
        createEl('h3', {}, ['3. Группировка по сумме (groupOrdersByTotalRange)']),
        createEl('pre', {}, [formatGroupedOrders(byTotalRange)]),
      ]),
      createEl('div', { className: 'analytics-card' }, [
        createEl('h3', {}, ['4. Заказы по товару (getOrdersByItem)']),
        itemFilterInput,
        itemResultPre,
      ]),
      createEl('div', { className: 'analytics-card' }, [
        createEl('h3', {}, ['5. Заказы по статусу (getOrdersByStatus)']),
        statusFilterSelect,
        statusResultPre,
      ]),
    ]);

    analyticsContainer.replaceChildren(
      createEl('h2', {}, ['Аналитика заказов']),
      grid,
    );
  }

  function render() {
    orderIdInput.value = String(getNextOrderId(orders));
    orderStatusInput.value = 'Новый';

    if (orders.length > 0) {
      ordersContainer.replaceChildren(...orders.map(renderOrderCard));
    } else {
      ordersContainer.replaceChildren(
        createEl('p', { className: 'panel' }, ['Список заказов пуст']),
      );
    }

    renderAnalytics();
  }

  render();
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
  } else {
    initApp();
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    Order,
    groupOrdersByStatus,
    getUniqueItems,
    groupOrdersByTotalRange,
    getOrdersByItem,
    getOrdersByStatus,
    delayAction,
    STORAGE_KEY,
    ORDER_STATUSES,
    getDefaultOrders,
    loadOrders,
    saveOrders,
  };
}
