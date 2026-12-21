export function companyCount(count: number, adjective = "") {
  return [count.toLocaleString("en-US"), adjective, count === 1 ? "company" : "companies"]
    .filter(Boolean)
    .join(" ");
}
