// Server Component with no client code of its own. With DS_ENTRY=ssr, only the
// client components rendered inside (Button, icons) hydrate.
import { Button, ButtonGroup, Callout, Heading, Separator, Text } from "@ds";

export const dynamic = "force-dynamic";

const variants = ["lightGrey", "lightBlue", "lightGold", "Blue", "Grey", "Black"] as const;

export default async function ServerOnly() {
  const renderedAt = new Date().toISOString();
  return (
    <>
      <Heading level={1}>Server-only page</Heading>
      <Text data-testid="rendered-at">Rendered on the server at {renderedAt}.</Text>

      <section className="lab-section">
        <Heading level={2}>Callout variants</Heading>
        <div className="lab-grid">
          {variants.map((variant) => (
            <Callout
              key={variant}
              variant={variant}
              title={`Callout: ${variant}`}
              description="Rendered as a Server Component."
              buttons={
                <ButtonGroup ariaLabel={`${variant} actions`}>
                  <Button size="small" variant="primary">
                    Primary
                  </Button>
                  <Button size="small" variant="secondary">
                    Secondary
                  </Button>
                </ButtonGroup>
              }
            />
          ))}
        </div>
      </section>

      <section className="lab-section">
        <Heading level={2}>ButtonGroup alignment</Heading>
        {(["start", "center", "end"] as const).map((alignment) => (
          <ButtonGroup key={alignment} alignment={alignment} ariaLabel={`Aligned ${alignment}`}>
            <Button variant="tertiary">Tertiary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="primary">Primary ({alignment})</Button>
          </ButtonGroup>
        ))}
        <ButtonGroup orientation="vertical" ariaLabel="Vertical group">
          <Button variant="primary">Vertical 1</Button>
          <Button variant="secondary">Vertical 2</Button>
          <Button variant="primary" danger>
            Danger
          </Button>
        </ButtonGroup>
        <Separator />
        <Text size="small" color="secondary">
          Buttons here have no handlers, because functions can&apos;t be passed from Server
          Components.
        </Text>
      </section>
    </>
  );
}
