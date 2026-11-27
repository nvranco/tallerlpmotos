import { Document, Image, Link, Page, Path, Svg, Text, View } from "@react-pdf/renderer";
import { LOGO_PATH, LOGO_RATIO, LOGO_VIEWBOX } from "@/components/brand/logo-path";
import { formatDate } from "@/lib/dates";
import { summaryBlocks } from "@/lib/report";
import { SHOP } from "@/lib/shop";
import { ink, styles as s } from "./styles";

export interface PdfImage {
  data: Buffer;
  format: "jpg" | "png";
}

export interface HistoryData {
  title: string;
  model: string;
  details: string;
  make: PdfImage;
  cover: PdfImage | null;
  entries: {
    key: string;
    date: string;
    title: string;
    summary: string | null;
    notes: string[];
    photos: PdfImage[];
  }[];
  codes: { label: string; href: string; image: string }[];
  issuedAt: string;
}

function Header() {
  return (
    <View style={s.head}>
      <View style={s.shop}>
        <Svg viewBox={LOGO_VIEWBOX} style={{ width: 68, height: 68 / LOGO_RATIO }}>
          <Path d={LOGO_PATH} fill={ink} fillRule="evenodd" />
        </Svg>
        <View>
          <Text style={s.name}>{SHOP.name}</Text>
          <Text style={s.tag}>SERVICIO Y REPARACIÓN</Text>
        </View>
      </View>
      <View style={s.contact}>
        <Text>{`${SHOP.address.street}, ${SHOP.address.locality}, San Martín`}</Text>
        <Text>{SHOP.hours}</Text>
        <Link src={`https://wa.me/${SHOP.whatsapp}`} style={s.link}>
          {`WhatsApp ${SHOP.phoneDisplay}`}
        </Link>
        <Link src={SHOP.instagram} style={s.link}>
          Instagram @tallerlpmotos
        </Link>
      </View>
    </View>
  );
}

function Entry({ entry }: { entry: HistoryData["entries"][number] }) {
  return (
    <View style={s.job}>
      <View style={s.dot} />
      <View style={s.jobBody}>
        {/* La fecha y el título no quedan solos al pie de una hoja. */}
        <View wrap={false} minPresenceAhead={60}>
          <Text style={s.jobDate}>{formatDate(entry.date)}</Text>
          <Text style={s.jobTitle}>{entry.title}</Text>
        </View>
        {summaryBlocks(entry.summary ?? "").map((block, i) =>
          block.tasks ? (
            <View key={i} style={s.tasks}>
              {block.lines.map((line, n) => (
                <Text key={n} style={s.task}>
                  {line}
                </Text>
              ))}
            </View>
          ) : (
            <Text key={i} style={s.summary}>
              {block.lines.join("\n")}
            </Text>
          ),
        )}
        {entry.notes.map((note, i) => (
          <View key={i} style={s.note} wrap={false}>
            <Text style={s.noteText}>{note}</Text>
            <Text style={s.noteBy}>{SHOP.owner}</Text>
          </View>
        ))}
        {entry.photos.length > 0 && (
          <View style={s.photos} wrap={false}>
            {entry.photos.map((photo, i) => (
              <Image key={i} src={photo} style={s.photo} />
            ))}
          </View>
        )}
      </View>
    </View>
  );
}

/** El historial de una moto para guardar o imprimir. No lleva datos personales del dueño. */
export function HistoryDocument({ data }: { data: HistoryData }) {
  return (
    <Document title={data.title} author={SHOP.name} language="es-AR">
      <Page size="A4" style={s.page}>
        <Header />
        <View style={s.bike}>
          <View>
            <Text style={s.model}>{data.model.toUpperCase()}</Text>
            <Text style={s.details}>{data.details}</Text>
          </View>
          <Image src={data.make} style={s.make} />
        </View>
        {data.cover && <Image src={data.cover} style={s.cover} />}
        <View style={s.jobs}>
          {data.entries.map((entry) => (
            <Entry key={entry.key} entry={entry} />
          ))}
        </View>
        <View style={s.codes} wrap={false}>
          {data.codes.map((code) => (
            <Link key={code.label} src={code.href} style={s.link}>
              <View style={s.code}>
                <Image src={code.image} style={s.qr} />
                <Text style={s.codeLabel}>{code.label}</Text>
              </View>
            </Link>
          ))}
        </View>
        <Text
          fixed
          style={s.foot}
          render={({ pageNumber, totalPages }) =>
            `Emitido el ${formatDate(data.issuedAt)}${totalPages > 1 ? `  ·  ${pageNumber}/${totalPages}` : ""}`
          }
        />
      </Page>
    </Document>
  );
}
