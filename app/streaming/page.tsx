import { Suspense } from "react";
import { Button, Callout, Heading, InlineAlert, ProgressCircle, Select, Text } from "@ds";

export const dynamic = "force-dynamic";

async function SlowSection({ delay }: { delay: number }) {
  await new Promise((r) => setTimeout(r, delay));
  return (
    <section className="lab-section" data-testid={`streamed-${delay}`}>
      <InlineAlert
        variant="success"
        title={`Streamed after ${delay} ms`}
        description="This section arrived in a later chunk of the same response."
      />
      <Select
        label={`Select streamed after ${delay} ms`}
        items={[
          { id: "1", label: "One" },
          { id: "2", label: "Two" },
        ]}
      />
      <Button variant="primary">Streamed button</Button>
    </section>
  );
}

function Fallback({ label }: { label: string }) {
  return (
    <div className="lab-row">
      <ProgressCircle aria-label={label} isIndeterminate size="small" />
      <Text>{label}</Text>
    </div>
  );
}

export default function StreamingPage() {
  return (
    <>
      <Heading level={1}>Streaming</Heading>
      <Callout
        variant="lightGold"
        title="Suspense streaming"
        description="The shell (header, this callout and the loading indicators) is sent first. Each section below streams in when its server work finishes. Streamed content should arrive already styled."
      />
      <Suspense fallback={<Fallback label="Loading the 1-second section" />}>
        <SlowSection delay={1000} />
      </Suspense>
      <Suspense fallback={<Fallback label="Loading the 2.5-second section" />}>
        <SlowSection delay={2500} />
      </Suspense>
    </>
  );
}
