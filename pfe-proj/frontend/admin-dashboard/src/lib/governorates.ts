/** Tunisia's 24 governorates (code + name). Same as backend GET /admin/governorates. */
export const GOVERNORATES: { code: string; name: string }[] = [
  { code: "11", name: "Tunis" },
  { code: "12", name: "Ariana" },
  { code: "13", name: "Ben Arous" },
  { code: "14", name: "La Manouba" },
  { code: "21", name: "Nabeul" },
  { code: "22", name: "Zaghouan" },
  { code: "23", name: "Bizerte" },
  { code: "31", name: "Beja" },
  { code: "32", name: "Jendouba" },
  { code: "33", name: "Le Kef" },
  { code: "34", name: "Siliana" },
  { code: "41", name: "Kairouan" },
  { code: "42", name: "Kasserine" },
  { code: "43", name: "Sidi Bouzid" },
  { code: "51", name: "Sousse" },
  { code: "52", name: "Monastir" },
  { code: "53", name: "Mahdia" },
  { code: "61", name: "Sfax" },
  { code: "71", name: "Gafsa" },
  { code: "72", name: "Tozeur" },
  { code: "73", name: "Kebili" },
  { code: "81", name: "Gabes" },
  { code: "82", name: "Medenine" },
  { code: "83", name: "Tataouine" },
];

export function getGovernorateName(code: string): string {
  return GOVERNORATES.find((g) => g.code === code)?.name ?? code;
}
