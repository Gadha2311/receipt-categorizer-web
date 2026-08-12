import Dexie from "dexie";

export const db = new Dexie("ReceiptCategorizerDB");

db.version(1).stores({
  receipts: "++id, vendor, date, category, total, createdAt",
  items: "++id, receiptId, name, price, quantity",
});

export async function saveReceipt(parsedReceipt, imageDataUrl) {
  const receiptId = await db.receipts.add({
    vendor: parsedReceipt.vendor || "Unknown",
    date: parsedReceipt.date || new Date().toISOString().split("T")[0],
    total: Number(parsedReceipt.total) || 0,
    category: parsedReceipt.category || "Other",
    imageDataUrl: imageDataUrl || null,
    rawJson: JSON.stringify(parsedReceipt),
    createdAt: new Date().toISOString(),
  });

  if (Array.isArray(parsedReceipt.items)) {
    for (const item of parsedReceipt.items) {
      await db.items.add({
        receiptId,
        name: item.name || "Item",
        price: Number(item.price) || 0,
        quantity: Number(item.quantity) || 1,
      });
    }
  }

  return receiptId;
}

export async function getAllReceipts() {
  const receipts = await db.receipts.orderBy("date").reverse().toArray();
  return receipts;
}

export async function getReceiptById(id) {
  const receipt = await db.receipts.get(Number(id));
  const items = await db.items.where("receiptId").equals(Number(id)).toArray();
  return { ...receipt, items };
}

export async function updateReceipt(id, updates) {
  await db.receipts.update(Number(id), updates);
}

export async function deleteReceipt(id) {
  await db.items.where("receiptId").equals(Number(id)).delete();
  await db.receipts.delete(Number(id));
}

export async function getSpendingByCategory() {
  const receipts = await db.receipts.toArray();
  const map = {};
  for (const r of receipts) {
    if (!map[r.category]) map[r.category] = { category: r.category, total: 0, count: 0 };
    map[r.category].total += r.total;
    map[r.category].count += 1;
  }
  return Object.values(map).sort((a, b) => b.total - a.total);
}

export async function getSpendingByMonth() {
  const receipts = await db.receipts.toArray();
  const map = {};
  for (const r of receipts) {
    const month = (r.date || "").slice(0, 7);
    if (!month) continue;
    map[month] = (map[month] || 0) + r.total;
  }
  return Object.entries(map)
    .map(([month, total]) => ({ month, total }))
    .sort((a, b) => (a.month > b.month ? 1 : -1));
}
