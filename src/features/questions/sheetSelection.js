/** Selects a normal (non-archived) company sheet without consulting old dates. */
export function selectFeaturedSheet(sheets) {
  const available = sheets.filter((sheet) => sheet.status !== "archived");
  const candidates = available.length > 0 ? available : sheets;
  return (
    [...candidates].sort((left, right) => {
      const companyOrder = left.company.localeCompare(right.company, "en", {
        sensitivity: "base",
      });
      if (companyOrder !== 0) return companyOrder;
      const titleOrder = left.title.localeCompare(right.title, "en", { sensitivity: "base" });
      return titleOrder || left.id.localeCompare(right.id);
    })[0] ?? null
  );
}
