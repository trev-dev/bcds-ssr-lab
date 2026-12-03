"use client";

import { useActionState, useState } from "react";
import { parseDate, parseTime } from "@internationalized/date";
import {
  Button,
  ButtonGroup,
  Checkbox,
  CheckboxGroup,
  DatePicker,
  Form,
  Heading,
  InlineAlert,
  NumberField,
  ProgressCircle,
  Radio,
  RadioGroup,
  Select,
  Switch,
  TextArea,
  TextField,
  TimeField,
} from "@ds";
import { submitForm, type SubmitState } from "./actions";

const ministries = [
  { id: "citz", label: "Citizens' Services" },
  { id: "fin", label: "Finance" },
  { id: "hlth", label: "Health", description: "Includes health authorities" },
  { id: "educ", label: "Education and Child Care" },
];

export default function FormsDemo() {
  const [state, action, isPending] = useActionState<SubmitState, FormData>(submitForm, null);
  const [notify, setNotify] = useState(true);

  return (
    <>
      <section className="lab-section">
        <Heading level={2}>Validated form (server action)</Heading>
        <Form action={action} validationBehavior="native" data-testid="lab-form">
          <div className="lab-grid">
            <TextField name="name" label="Full name" isRequired description="As it appears on your ID" />
            <TextField name="email" label="Email" type="email" isRequired />
            <NumberField name="age" label="Age" minValue={0} maxValue={130} defaultValue={30} />
            <Select name="ministry" label="Ministry" items={ministries} placeholder="Choose one" isRequired />
            <DatePicker name="start" label="Start date" defaultValue={parseDate("2026-12-01")} />
            <TimeField name="time" label="Preferred time" defaultValue={parseTime("09:30")} />
          </div>
          <TextArea name="comments" label="Comments" maxLength={200} description="Up to 200 characters" />
          <div className="lab-row">
            <CheckboxGroup name="topics" label="Topics" defaultValue={["ssr"]}>
              <Checkbox value="ssr">Server-side rendering</Checkbox>
              <Checkbox value="a11y">Accessibility</Checkbox>
              <Checkbox value="tokens">Design tokens</Checkbox>
              <Checkbox value="disabled" isDisabled>
                Disabled option
              </Checkbox>
            </CheckboxGroup>
            <RadioGroup name="contact" label="Contact method" defaultValue="email">
              <Radio value="email">Email</Radio>
              <Radio value="phone">Phone</Radio>
              <Radio value="none">Don&apos;t contact me</Radio>
            </RadioGroup>
            <Switch name="notify" isSelected={notify} onChange={setNotify} value="yes">
              Send notifications ({notify ? "on" : "off"})
            </Switch>
          </div>
          <ButtonGroup ariaLabel="Form actions">
            <Button type="submit" variant="primary" isDisabled={isPending} data-testid="submit">
              Submit
            </Button>
            <Button type="reset" variant="secondary">
              Reset
            </Button>
            {isPending && <ProgressCircle aria-label="Submitting" isIndeterminate size="small" />}
          </ButtonGroup>
        </Form>
        {state?.ok && (
          <InlineAlert variant="success" title="Server action received" description="Values echoed back from the server:" />
        )}
        {state?.ok && (
          <pre className="lab-result" data-testid="result">
            {JSON.stringify(state.values, null, 2)}
          </pre>
        )}
      </section>

      <section className="lab-section">
        <Heading level={2}>Field states</Heading>
        <div className="lab-grid">
          <TextField label="Small" size="small" />
          <TextField label="Disabled" isDisabled defaultValue="Can't edit" />
          <TextField label="Read only" isReadOnly defaultValue="Read only" />
          <TextField label="Invalid" isInvalid errorMessage="This field has an error" defaultValue="Bad" />
          <Select label="Small select" size="small" items={ministries} />
          <Select label="Disabled select" isDisabled items={ministries} />
          <DatePicker label="Invalid date" isInvalid errorMessage="Pick another date" />
          <NumberField label="Disabled number" isDisabled defaultValue={4} />
        </div>
      </section>
    </>
  );
}
