import { StyleSheet } from "@react-pdf/renderer";

/** Mismos rojo y tipografía que la web, sobre papel blanco para imprimir sin gastar tinta. */
export const ink = "#111113";
const grey = "#6e6e73";
const body = "#3a3a3d";
const red = "#c4000f";

export const styles = StyleSheet.create({
  page: {
    fontFamily: "Questrial",
    color: ink,
    fontSize: 10,
    paddingTop: 34,
    paddingBottom: 48,
    paddingHorizontal: 46,
  },
  head: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingBottom: 12,
    borderBottom: `1.5pt solid ${red}`,
  },
  shop: { flexDirection: "row", alignItems: "center", gap: 12 },
  name: { fontSize: 20, letterSpacing: 1 },
  tag: { fontSize: 7, letterSpacing: 2, color: grey, marginTop: 2 },
  contact: { alignItems: "flex-end", fontSize: 8, color: grey, gap: 2.5 },
  bike: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 20,
  },
  model: { fontSize: 26, lineHeight: 1.15 },
  details: { fontSize: 10.5, color: grey, marginTop: 3 },
  make: { width: 78, height: 52, objectFit: "contain" },
  cover: { width: "100%", height: 220, objectFit: "cover", borderRadius: 6, marginTop: 14 },
  jobs: { marginTop: 20 },
  job: { flexDirection: "row", gap: 12, marginBottom: 14 },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: red, marginTop: 2 },
  jobBody: { flex: 1 },
  jobDate: { fontSize: 8, letterSpacing: 1.2, color: grey },
  jobTitle: { fontSize: 14, marginTop: 3 },
  summary: { fontSize: 9, color: body, marginTop: 4, lineHeight: 1.35 },
  tasks: { flexDirection: "row", flexWrap: "wrap", marginTop: 3 },
  task: { width: "50%", fontSize: 8.5, color: body, lineHeight: 1.35, paddingRight: 8 },
  note: { marginTop: 6, paddingLeft: 9, borderLeft: `2pt solid ${red}` },
  noteText: { fontSize: 9.5, lineHeight: 1.4 },
  noteBy: { fontSize: 7.5, color: grey, marginTop: 2 },
  photos: { flexDirection: "row", flexWrap: "wrap", gap: 5, marginTop: 8 },
  photo: { width: 90, height: 66, objectFit: "cover", borderRadius: 3 },
  codes: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 36,
    marginTop: 6,
    paddingTop: 14,
    borderTop: "1pt solid #e4e4e7",
  },
  code: { alignItems: "center", width: 70 },
  qr: { width: 48, height: 48 },
  codeLabel: { fontSize: 7, color: grey, marginTop: 4 },
  foot: {
    position: "absolute",
    left: 46,
    right: 46,
    bottom: 20,
    textAlign: "right",
    fontSize: 7,
    color: grey,
  },
  link: { color: grey, textDecoration: "none" },
});
