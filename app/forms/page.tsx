import { Heading, Text } from "@ds";
import FormsDemo from "./FormsDemo";

export default function FormsPage() {
  return (
    <>
      <Heading level={1}>Forms</Heading>
      <Text>
        Every field is server-rendered and then hydrated. Submitting the form calls a server action
        through <code>useActionState</code>.
      </Text>
      <FormsDemo />
    </>
  );
}
