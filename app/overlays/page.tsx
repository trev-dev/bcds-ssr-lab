"use client";

import { useState } from "react";
import {
  AlertDialog,
  Button,
  Dialog,
  DialogTrigger,
  Heading,
  Menu,
  MenuItem,
  MenuTrigger,
  Modal,
  Select,
  SvgChevronDownIcon,
  Text,
  TextField,
  Tooltip,
  TooltipTrigger,
} from "@ds";

export default function OverlaysPage() {
  const [lastAction, setLastAction] = useState("none");

  return (
    <>
      <Heading level={1}>Overlays</Heading>
      <Text>
        Overlays render into portals after hydration. Check that each one opens styled, can be
        closed with Escape, and returns focus to its trigger.
      </Text>

      <section className="lab-section">
        <Heading level={2}>Dialogs</Heading>
        <div className="lab-row">
          {(["info", "warning", "error"] as const).map((variant) => (
            <DialogTrigger key={variant}>
              <Button variant="secondary" data-testid={`open-${variant}`}>
                Open {variant} alert dialog
              </Button>
              <Modal>
                <AlertDialog
                  variant={variant}
                  title={`This is a ${variant} dialog`}
                  buttons={[
                    <Button key="cancel" variant="tertiary" size="small" slot="close">
                      Cancel
                    </Button>,
                    <Button
                      key="ok"
                      variant="primary"
                      size="small"
                      slot="close"
                      onPress={() => setLastAction(`${variant} confirmed`)}
                    >
                      Continue
                    </Button>,
                  ]}
                >
                  Pressing Continue updates the status below.
                </AlertDialog>
              </Modal>
            </DialogTrigger>
          ))}
          <DialogTrigger>
            <Button variant="primary" data-testid="open-form-dialog">
              Open dialog with a form
            </Button>
            <Modal>
              <Dialog aria-label="Form dialog">
                {({ close }) => (
                  <div style={{ padding: "var(--layout-padding-large)", display: "grid", gap: 16 }}>
                    <Heading level={2}>Edit your details</Heading>
                    <TextField label="Display name" autoFocus />
                    <Select
                      label="Region"
                      items={[
                        { id: "north", label: "North" },
                        { id: "south", label: "South" },
                        { id: "island", label: "Vancouver Island" },
                      ]}
                    />
                    <Button
                      variant="primary"
                      onPress={() => {
                        setLastAction("form dialog saved");
                        close();
                      }}
                    >
                      Save
                    </Button>
                  </div>
                )}
              </Dialog>
            </Modal>
          </DialogTrigger>
        </div>
        <Text data-testid="last-action">Last action: {lastAction}</Text>
      </section>

      <section className="lab-section">
        <Heading level={2}>Menu</Heading>
        <MenuTrigger>
          <Button variant="secondary" data-testid="open-menu">
            Actions <SvgChevronDownIcon />
          </Button>
          <Menu onAction={(key) => setLastAction(`menu: ${String(key)}`)}>
            <MenuItem id="edit" label="Edit" description="Change this item" />
            <MenuItem id="duplicate" label="Duplicate" />
            <MenuItem id="archive" label="Archive" isDisabled />
            <MenuItem id="delete" label="Delete" />
          </Menu>
        </MenuTrigger>
      </section>

      <section className="lab-section">
        <Heading level={2}>Select popovers</Heading>
        <div className="lab-row">
          <Select
            label="Single select"
            data-testid="select-single"
            items={[
              { id: "a", label: "Apple" },
              { id: "b", label: "Banana", description: "Yellow" },
              { id: "c", label: "Cherry", isDestructive: true },
            ]}
          />
          <Select
            label="Multiple select"
            selectionMode="multiple"
            items={[
              { id: "1", label: "One" },
              { id: "2", label: "Two" },
              { id: "3", label: "Three" },
            ]}
          />
        </div>
      </section>

      <section className="lab-section">
        <Heading level={2}>Tooltips</Heading>
        <div className="lab-row">
          {(["top", "right", "bottom", "left"] as const).map((placement) => (
            <TooltipTrigger key={placement} delay={0}>
              <Button variant="tertiary" data-testid={`tooltip-${placement}`}>
                Tooltip {placement}
              </Button>
              <Tooltip placement={placement}>Tooltip placed {placement}</Tooltip>
            </TooltipTrigger>
          ))}
        </div>
      </section>
    </>
  );
}
