export function formatMoney(amount: number, currency = "UGX") {
  const value = Math.round(Number(amount) || 0).toLocaleString("en-UG");
  return `${currency} ${value}`;
}

export function deliveryLabel(status: string) {
  if (status === "delivered") return "Delivered";
  if (status === "not_delivered") return "Not delivered";
  return "Pending delivery";
}

export function paymentLabel(method?: string) {
  return method === "pesapal" ? "Paid with mobile money" : "Cash on delivery";
}
