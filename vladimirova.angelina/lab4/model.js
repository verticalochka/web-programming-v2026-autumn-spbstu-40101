/**
 * Класс заказа.
 */
export class Order {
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

    this.items.push({name, price});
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

/**
 * Группирует заказы по статусу.
 * @param {Order[]} orders
 * @returns {Record<string, Order[]>}
 */
export function groupOrdersByStatus(orders) {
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
export function getUniqueItems(orders) {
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
 * Группирует заказы по точной общей сумме.
 * @param {Order[]} orders
 * @returns {Record<string, Order[]>}
 */
export function groupOrdersByTotal(orders) {
  return orders.reduce((grouped, order) => {
    const total =
      typeof order.getTotal === 'function'
        ? order.getTotal()
        : order.items.reduce((sum, item) => sum + Number(item.price), 0);
    if (!grouped[total]) {
      grouped[total] = [];
    }
    grouped[total].push(order);
    return grouped;
  }, {});
}

/**
 * Возвращает заказы, содержащие товар с указанным названием.
 * @param {Order[]} orders
 * @param {string} itemName
 * @returns {Order[]}
 */
export function findOrdersByItem(orders, itemName) {
  const target = String(itemName ?? '')
    .trim()
    .toLowerCase();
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
export function findOrdersByStatus(orders, status) {
  return orders.filter((order) => order.status === status);
}

if (typeof window !== 'undefined') {
  Object.assign(window, {
    Order,
    groupOrdersByStatus,
    getUniqueItems,
    groupOrdersByTotal,
    findOrdersByItem,
    findOrdersByStatus,
  });
}
