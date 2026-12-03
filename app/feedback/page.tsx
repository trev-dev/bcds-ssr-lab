"use client";

import { useEffect, useState } from "react";
import {
  Accordion,
  AccordionGroup,
  AlertBanner,
  Button,
  Heading,
  InlineAlert,
  ProgressBar,
  ProgressCircle,
  TagGroup,
  TagList,
  ToggleButton,
  ToggleButtonGroup,
} from "@ds";

const bannerVariants = ["info", "success", "warning", "danger", "black"] as const;
const inlineVariants = ["info", "success", "warning", "danger"] as const;

const initialTags = [
  { id: "ssr", textValue: "Server-side rendering", color: "bc-blue" as const },
  { id: "rsc", textValue: "Server Components", color: "bc-gold" as const },
  { id: "css", textValue: "Stylesheets", color: "green" as const },
  { id: "fouc", textValue: "Unstyled content", color: "red" as const },
];

export default function FeedbackPage() {
  const [banners, setBanners] = useState<string[]>([...bannerVariants]);
  const [inline, setInline] = useState<string[]>([...inlineVariants]);
  const [tags, setTags] = useState(initialTags);
  const [progress, setProgress] = useState(10);

  useEffect(() => {
    const id = setInterval(() => setProgress((p) => (p >= 100 ? 0 : p + 10)), 800);
    return () => clearInterval(id);
  }, []);

  return (
    <>
      <Heading level={1}>Feedback and status</Heading>

      <section className="lab-section">
        <Heading level={2}>AlertBanner (closeable)</Heading>
        {banners.map((variant) => (
          <AlertBanner
            key={variant}
            variant={variant as (typeof bannerVariants)[number]}
            isCloseable
            onClose={() => setBanners((b) => b.filter((v) => v !== variant))}
          >
            This is a {variant} banner.
          </AlertBanner>
        ))}
        <Button variant="tertiary" size="small" onPress={() => setBanners([...bannerVariants])}>
          Restore banners ({banners.length}/{bannerVariants.length})
        </Button>
      </section>

      <section className="lab-section">
        <Heading level={2}>InlineAlert</Heading>
        {inline.map((variant) => (
          <InlineAlert
            key={variant}
            variant={variant as (typeof inlineVariants)[number]}
            title={`Inline ${variant}`}
            description="Inline alerts sit within page content."
            isCloseable
            onClose={() => setInline((b) => b.filter((v) => v !== variant))}
          />
        ))}
      </section>

      <section className="lab-section">
        <Heading level={2}>Progress</Heading>
        <ProgressBar aria-label="Determinate" value={progress} />
        <ProgressBar aria-label="Indeterminate" isIndeterminate />
        <div className="lab-row">
          {(["small", "medium", "large"] as const).map((size) => (
            <ProgressCircle key={size} size={size} aria-label={`Loading ${size}`} isIndeterminate />
          ))}
          <ProgressCircle size="large" aria-label="Determinate circle" value={progress} />
        </div>
      </section>

      <section className="lab-section">
        <Heading level={2}>TagGroup</Heading>
        <TagGroup
          label="Removable tags"
          description="Remove tags with the close button or Backspace"
          onRemove={(keys) => setTags((t) => t.filter((tag) => !keys.has(tag.id)))}
        >
          <TagList items={tags} />
        </TagGroup>
        <Button variant="tertiary" size="small" onPress={() => setTags(initialTags)}>
          Restore tags
        </Button>
        <TagGroup label="Selectable tags" selectionMode="multiple">
          <TagList
            items={[
              { id: "a", textValue: "Alpha", tagStyle: "circular" },
              { id: "b", textValue: "Bravo", tagStyle: "circular" },
              { id: "c", textValue: "Charlie", tagStyle: "circular", isDisabled: true },
            ]}
          />
        </TagGroup>
      </section>

      <section className="lab-section">
        <Heading level={2}>ToggleButton</Heading>
        <ToggleButtonGroup label="Text alignment" selectionMode="single" defaultSelectedKeys={["left"]}>
          <ToggleButton id="left">Left</ToggleButton>
          <ToggleButton id="center">Center</ToggleButton>
          <ToggleButton id="right">Right</ToggleButton>
        </ToggleButtonGroup>
        <ToggleButton>Standalone toggle</ToggleButton>
      </section>

      <section className="lab-section">
        <AccordionGroup title="AccordionGroup" titleElement="h2" allowsMultipleExpanded>
          <Accordion id="one" label="First accordion">
            The first panel.
          </Accordion>
          <Accordion id="two" label="Second accordion" defaultExpanded>
            Expanded by default, so it is open in the server HTML.
          </Accordion>
          <Accordion id="three" label="Disabled accordion" isDisabled>
            Can&apos;t open.
          </Accordion>
        </AccordionGroup>
      </section>
    </>
  );
}
