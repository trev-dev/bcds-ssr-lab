import { Callout, Heading, Text } from "@ds";

export default function Overview() {
  return (
    <>
      <Heading level={1}>Server-side rendering lab</Heading>
      <Text>
        Each page uses a different group of design system components. Build the app against both
        entries and compare them side by side.
      </Text>
      <Callout
        variant="lightBlue"
        title="How to look for a flash of unstyled content"
        description="In Chrome DevTools, open the Network panel, set throttling to Slow 4G and reload. Or turn off JavaScript (Command Menu → Disable JavaScript) and reload. With the ssr entry, every page should look the same as it does after hydration. With the default entry, the header logo turns into a black box and the skip link is visible until the JavaScript runs."
      />
      <section className="lab-section">
        <Heading level={2}>Manual checklist</Heading>
        <ol>
          <li>Reload each page with JavaScript off. Header, Subheader, Footer and page content are styled.</li>
          <li>Press Tab on a fresh load. The skip link appears, and Enter moves focus to the main content.</li>
          <li>Open the console. There are no hydration warnings.</li>
          <li>Forms: submit empty to see validation, then submit valid data. The server action echoes the values.</li>
          <li>Overlays: every dialog, menu, select and tooltip opens, traps focus where expected, and closes with Escape.</li>
          <li>Feedback: close alerts, remove tags, toggle buttons and expand accordions.</li>
          <li>Streaming: the delayed section streams in already styled.</li>
          <li>Navigate between pages with the Subheader links (client-side navigation). Styles stay correct.</li>
        </ol>
      </section>
    </>
  );
}
