import type { Customer } from "./types";

const COLUMNS: { key: keyof Customer; label: string }[] = [
  { key: "name", label: "Name" },
  { key: "email", label: "Email" },
  { key: "phone", label: "Phone" },
  { key: "company", label: "Company" },
  { key: "status", label: "Status" },
  { key: "lastContactDate", label: "Last Contact Date" },
  { key: "accountOwner", label: "Account Owner" },
  { key: "dealValue", label: "Deal Value" },
  { key: "notes", label: "Notes" },
];

function escapeCsvCell(value: unknown): string {
  const str = String(value ?? "");
  if (/[",\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function customersToCsv(customers: Customer[]): string {
  const header = COLUMNS.map((c) => escapeCsvCell(c.label)).join(",");
  const rows = customers.map((customer) =>
    COLUMNS.map((c) => escapeCsvCell(customer[c.key])).join(",")
  );
  return [header, ...rows].join("\r\n");
}

/** Triggers a browser download of the given customers as a CSV file. */
export function downloadCustomersCsv(customers: Customer[], filename = "customers.csv") {
  const csv = customersToCsv(customers);
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
