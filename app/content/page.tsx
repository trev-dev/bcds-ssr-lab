// Server Component that renders mostly client components (Heading, Text, Link,
// icons and Calendar use React Aria).
import {
  Calendar,
  Heading,
  Link,
  Separator,
  SvgBcOutlineIcon,
  SvgCheckCircleIcon,
  SvgExclamationIcon,
  SvgInfoIcon,
  SvgPlusIcon,
  SvgUpRightFromSquareIcon,
  Text,
} from "@ds";

export default function ContentPage() {
  return (
    <>
      <Heading level={1}>Content</Heading>

      <section className="lab-section">
        <Heading level={2}>Headings</Heading>
        {([1, 2, 3, 4, 5, 6] as const).map((level) => (
          <Heading key={level} level={level}>
            Heading level {level}
          </Heading>
        ))}
        <Heading level={3} color="secondary">
          Secondary colour heading
        </Heading>
      </section>

      <section className="lab-section">
        <Heading level={2}>Text</Heading>
        {(["small", "medium", "large"] as const).map((size) => (
          <Text key={size} size={size}>
            {size} text with <b>bold</b> and <i>italic</i> runs.
          </Text>
        ))}
        <Text color="danger">Danger text</Text>
        <div style={{ background: "var(--surface-color-primary-default)", padding: 16 }}>
          <Text color="primaryInvert">Inverted text on a dark background</Text>
        </div>
      </section>

      <section className="lab-section">
        <Heading level={2}>Links</Heading>
        <div className="lab-row">
          <Link href="/forms">Internal link</Link>
          <Link href="https://gov.bc.ca" target="_blank" iconRight={<SvgUpRightFromSquareIcon />}>
            External link
          </Link>
          <Link href="/overlays" size="small">
            Small link
          </Link>
          <Link href="/feedback" size="large" danger>
            Large danger link
          </Link>
          <Link href="/server" isButton buttonVariant="primary" iconLeft={<SvgPlusIcon />}>
            Link styled as a button
          </Link>
        </div>
      </section>

      <section className="lab-section">
        <Heading level={2}>Icons and Separator</Heading>
        <div className="lab-row" style={{ color: "var(--icons-color-primary)" }}>
          <SvgInfoIcon />
          <SvgCheckCircleIcon />
          <SvgExclamationIcon />
          <SvgBcOutlineIcon />
          <SvgPlusIcon title="Add" />
        </div>
        <Separator />
        <Separator orientation="vertical" />
      </section>

      <section className="lab-section">
        <Heading level={2}>Calendar</Heading>
        <Calendar aria-label="Pick a date" />
      </section>
    </>
  );
}
