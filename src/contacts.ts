import { accessStatements } from "./access.ts";
import {
  runAppleScript,
  SLOW_QUERY_TIMEOUT_MS,
  type RunScript,
} from "./osascript.ts";
import type { CreateContactInput } from "./contacts.inputs.ts";

const CONTACT_STORE = `ObjC.import("Contacts");
const store = $.CNContactStore.alloc.init;
${accessStatements({
  status: "$.CNContactStore.authorizationStatusForEntityType(0)",
  request: "store.requestAccessForEntityTypeCompletionHandler(0, () => {})",
  denied:
    "osascript has no Contacts access. Allow it under " +
    "System Settings > Privacy & Security > Contacts.",
})}`;

function contactCreateScript({
  firstName,
  lastName = "",
  phones = [],
  emails = [],
  address,
}: CreateContactInput): string {
  return `${CONTACT_STORE}

const labeled = (value) =>
  $.CNLabeledValue.labeledValueWithLabelValue($(), value);
const phones = ${JSON.stringify(phones)};
const emails = ${JSON.stringify(emails)};
const address = ${JSON.stringify(address ?? null)};
const contact = $.CNMutableContact.alloc.init;
contact.givenName = ${JSON.stringify(firstName)};
contact.familyName = ${JSON.stringify(lastName)};

contact.phoneNumbers = $(
  phones.map((phone) =>
    labeled($.CNPhoneNumber.phoneNumberWithStringValue(phone)),
  ),
);

contact.emailAddresses = $(emails.map((email) => labeled($(email))));

if (address !== null) {
  const postalAddress = $.CNMutablePostalAddress.alloc.init;

  for (const [field, value] of Object.entries(address))
    postalAddress[field] = value;

  contact.postalAddresses = $([labeled(postalAddress)]);
}

const request = $.CNSaveRequest.alloc.init;
request.addContactToContainerWithIdentifier(contact, $());
const error = Ref();

if (!store.executeSaveRequestError(request, error))
  throw new Error(ObjC.unwrap(error[0].localizedDescription));

ObjC.unwrap(contact.identifier);`;
}

export type Contacts = {
  create(input: CreateContactInput): Promise<{ id: string }>;
};

export function createContacts(run: RunScript = runAppleScript): Contacts {
  return {
    async create(input) {
      const id = await run(contactCreateScript(input), {
        timeoutMs: SLOW_QUERY_TIMEOUT_MS,
        language: "JavaScript",
      });

      return { id };
    },
  };
}
