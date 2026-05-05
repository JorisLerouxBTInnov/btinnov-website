export interface Testimonial {
  id: string;
  nom: string;
  poste: string;
  entreprise: string;
  citation: string;
  photoUrl: string | null;
  logoUrl: string | null;
  urlEntreprise: string | null;
}

export async function fetchTestimonials(): Promise<Testimonial[]> {
  const apiKey = import.meta.env.AIRTABLE_API_KEY;
  const baseId = import.meta.env.AIRTABLE_BASE_ID;
  const tableName = import.meta.env.AIRTABLE_TABLE_NAME ?? "Témoignages";

  if (!apiKey || !baseId) {
    console.warn("[airtable] AIRTABLE_API_KEY ou AIRTABLE_BASE_ID manquant — témoignages ignorés.");
    return [];
  }

  const url = `https://api.airtable.com/v0/${baseId}/${encodeURIComponent(tableName)}?filterByFormula={Actif}=1`;

  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${apiKey}` },
  });

  if (!res.ok) {
    console.error(`[airtable] Erreur ${res.status} : ${await res.text()}`);
    return [];
  }

  const json = await res.json();

  return (json.records ?? []).map((r: any): Testimonial => ({
    id: r.id,
    nom: r.fields["Nom"] ?? "",
    poste: r.fields["Poste"] ?? "",
    entreprise: r.fields["Entreprise"] ?? "",
    citation: r.fields["Citation"] ?? "",
    photoUrl: r.fields["Photo"]?.[0]?.url ?? null,
    logoUrl: r.fields["Logo"]?.[0]?.url ?? null,
    urlEntreprise: r.fields["URL entreprise"] ?? null,
  }));
}
